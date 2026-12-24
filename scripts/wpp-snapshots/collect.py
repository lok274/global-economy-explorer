"""Validate and publish the WPP 2024 public population snapshot."""
import argparse
import csv
import gzip
import hashlib
from http.client import HTTPException
import io
import json
from pathlib import Path
import re
import shutil
import stat
import subprocess
import tempfile
import time
from urllib.error import HTTPError, URLError
from urllib.request import HTTPRedirectHandler, Request, build_opener
import zipfile

ROOT = Path(__file__).resolve().parents[2]
ORIGIN = 'https://population.un.org/wpp/'
FOLDER = 'assets/Excel%20Files/1_Indicator%20(Standard)/'
PATCH_MEMBER = 'WPP2024_PopulationByAge5GroupSex_Medium_Update.csv'
SOURCES = {
    'base': {'url': ORIGIN + FOLDER + 'CSV_FILES/WPP2024_PopulationByAge5GroupSex_Medium.csv.gz',
             'sha256': 'a04d7d1486a5eb2832cc812d599448f0a71e8ac9e1e7e6fa4066673d6a2487cd'},
    'togo': {'url': ORIGIN + FOLDER + 'WPP2024_CSV_files_update.zip',
             'sha256': 'eb7846bf5d937ee15060198e1130e770b885e58c24035b314966681ed929ca9f'},
}
YEARS = tuple(range(1950, 2101))
AGES = tuple((str(x)+'-'+str(x+4), str(x), '5') for x in range(0, 100, 5)) + (('100+', '100', '-1'),)
AGE_INDEX = {age[0]: index for index, age in enumerate(AGES)}
MAX_SHARD = 96 * 1024
MAX_SOURCE = {'base': 40 * 1024 * 1024, 'togo': 4 * 1024 * 1024}
META = {'schema': 1, 'edition': 'WPP 2024', 'togoUpdate': '2026-01-19',
        'first': YEARS[0], 'lastEstimate': 2023, 'last': YEARS[-1], 'ageGroups': [age[0] for age in AGES]}


def require(ok, message):
    if not ok:
        raise ValueError(message)


def encode(value):
    return (json.dumps(value, sort_keys=True, separators=(',', ':')) + '\n').encode()


def digest(data):
    return hashlib.sha256(data).hexdigest()


def file_digest(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def token(value):
    return isinstance(value, str) and re.fullmatch(r'[a-f0-9]{64}', value)


def economy_codes():
    source = "import {ECONOMIES} from './review/simple-query.js';console.log(JSON.stringify(Object.keys(ECONOMIES).sort()));"
    codes = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', source], cwd=ROOT))
    require(len(codes) == len(set(codes)) == 170 and {'EUU', 'TGO'} <= set(codes), 'Unexpected economy catalog')
    return codes


def local_json(path, limit=MAX_SHARD):
    require(path.is_file() and not path.is_symlink() and path.stat().st_size <= limit, f'Invalid file {path.name}')
    payload = path.read_bytes()
    data = json.loads(payload)
    require(payload == encode(data), f'Noncanonical {path.name}')
    return payload, data


def verify(cache, codes):
    require(cache.is_dir() and not cache.is_symlink(), 'Invalid population cache')
    _, latest = local_json(cache / 'latest.json', 4096)
    version = latest.get('version')
    versions = set(p.name for p in cache.iterdir()) - {'latest.json', 'http.json'}
    require(token(version) and version in versions and 1 <= len(versions) <= 2 and all(map(token, versions)),
            'Invalid population version retention')
    _, headers = local_json(cache / 'http.json', 4096)
    require(isinstance(headers, dict) and set(headers) <= set(SOURCES), 'Invalid source validators')
    for header in headers.values():
        require(isinstance(header, dict) and set(header) <= {'ETag', 'Last-Modified'} and
                all(isinstance(value, str) and len(value) <= 200 and '\r' not in value and '\n' not in value
                    for value in header.values()), 'Invalid source validator')
    for identity in versions:
        folder = cache / identity
        require(folder.is_dir() and not folder.is_symlink() and
                set(p.name for p in folder.iterdir()) == {'manifest.json', *(code+'.json' for code in codes)},
                'Incomplete population release')
        payload, manifest = local_json(folder / 'manifest.json')
        require(digest(payload) == identity, 'Population manifest digest mismatch')
        sources = manifest.get('sources', {})
        require(set(sources) == set(SOURCES) and all(
            set(item) == {'url', 'sha256'} and item['url'] == SOURCES[key]['url'] and token(item['sha256'])
            for key, item in sources.items()), 'Invalid population sources')
        files = manifest.get('files', {})
        metadata = {**META, 'economies': len(codes), 'sources': sources}
        require(manifest == {**metadata, 'files': files} and set(files) == set(codes), 'Invalid population manifest')
        if identity == version:
            require(latest == {**metadata, 'version': identity}, 'Population pointer mismatch')
        for code in codes:
            body, shard = local_json(folder / (code+'.json'))
            values = shard.get('years')
            require(digest(body) == files[code] and shard == {'economy': code, 'years': values, 'schema': 1}
                    and isinstance(values, list) and len(values) == len(YEARS)
                    and all(isinstance(row, list) and len(row) == 2*len(AGES)
                            and all(type(v) is int and 0 <= v <= 20_000_000_000 for v in row) for row in values),
                    f'Invalid population shard {code}')
    return latest, headers


class BoundedStream(io.RawIOBase):
    def __init__(self, source, limit):
        self.source, self.remaining = source, limit

    def readable(self):
        return True

    def readinto(self, buffer):
        chunk = self.source.read(min(len(buffer), self.remaining + 1))
        self.remaining -= len(chunk)
        require(self.remaining >= 0, 'Expanded population source exceeds its limit')
        buffer[:len(chunk)] = chunk
        return len(chunk)


def people(value):
    require(re.fullmatch(r'\d{1,8}(?:\.\d{1,3})?', value), 'Invalid WPP population value')
    whole, _, fraction = value.partition('.')
    number = int(whole)*1000 + int(fraction.ljust(3, '0'))
    require(number <= 20_000_000_000, 'WPP population value exceeds range')
    return number


def read_rows(stream, codes, correction=False):
    result = {code: {} for code in codes}
    reader = csv.DictReader(io.TextIOWrapper(io.BufferedReader(BoundedStream(stream, 240*1024*1024)),
                                           encoding='utf-8-sig', newline=''))
    require({'ISO3_code', 'LocID', 'Location', 'LocTypeName', 'VarID', 'Variant', 'Time', 'MidPeriod',
             'AgeGrp', 'AgeGrpStart', 'AgeGrpSpan', 'PopMale', 'PopFemale', 'PopTotal'} <= set(reader.fieldnames or []),
            'Unexpected WPP columns')
    for row in reader:
        code = row['ISO3_code']
        if row['LocID'] == '1551':
            require(not code and row['Location'] == 'European Union (EU: 27)', 'Unexpected EU-27 identity')
            code = 'EUU'
        if correction:
            require(code == 'TGO' and row['LocID'] == '768', 'Unexpected Togo correction identity')
        if code not in result:
            continue
        age, year = row['AgeGrp'], int(row['Time'])
        require(age in AGE_INDEX and year in YEARS and (row['AgeGrp'], row['AgeGrpStart'], row['AgeGrpSpan']) == AGES[AGE_INDEX[age]]
                and (code == 'EUU' or row['LocTypeName'] == 'Country/Area') and row['VarID'] == '2'
                and row['Variant'] == 'Medium' and row['MidPeriod'] == str(year)+'.5', f'Unexpected WPP dimensions {code}/{year}')
        male, female, total = (people(row[field]) for field in ('PopMale', 'PopFemale', 'PopTotal'))
        require(abs(male + female - total) <= 1, f'Invalid WPP total {code}/{year}/{age}')
        ages = result[code].setdefault(year, {})
        require(age not in ages, f'Duplicate WPP row {code}/{year}/{age}')
        ages[age] = [male, female]
    complete = set(AGE_INDEX)
    require(all(set(data) == set(YEARS) and all(set(ages) == complete for ages in data.values())
                for data in result.values()), 'Incomplete population source coverage')
    return result


def build(cache, raw, codes, previous, old, headers):
    for name, file in raw.items():
        require(file.stat().st_size <= MAX_SOURCE[name] and file_digest(file) == SOURCES[name]['sha256'],
                f'Unexpected {name} source digest')
    with gzip.open(raw['base'], 'rb') as stream:
        records = read_rows(stream, codes)
    with zipfile.ZipFile(raw['togo']) as archive:
        entries = [item for item in archive.infolist() if item.filename == PATCH_MEMBER]
        require(len(entries) == 1 and entries[0].file_size <= 512 * 1024, 'Invalid Togo correction archive')
        with archive.open(entries[0]) as stream:
            records.update(read_rows(stream, ['TGO'], correction=True))
    staging = cache / 'staging'
    staging.mkdir()
    files = {}
    for code in codes:
        values = [sum((records[code][year][age[0]] for age in AGES), []) for year in YEARS]
        blob = encode({'schema': 1, 'economy': code, 'years': values})
        (staging / (code+'.json')).write_bytes(blob)
        files[code] = digest(blob)
    metadata = {**META, 'economies': len(codes), 'sources': SOURCES}
    manifest = encode({**metadata, 'files': files})
    version = digest(manifest)
    (staging / 'manifest.json').write_bytes(manifest)
    staging.rename(cache / version)
    if old and old['version'] != version:
        shutil.copytree(previous / old['version'], cache / old['version'])
    (cache / 'latest.json').write_bytes(encode({**metadata, 'version': version}))
    (cache / 'http.json').write_bytes(encode(headers))


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def download(url, target, size_limit, headers=None):
    opener = build_opener(NoRedirect())
    request = Request(url, headers={'If-'+{'ETag': 'None-Match', 'Last-Modified': 'Modified-Since'}[key]: value
                                    for key, value in (headers or {}).items()})
    for attempt in range(2):
        try:
            with opener.open(request, timeout=15) as source, target.open('wb') as output:
                # The socket timeout bounds a stalled read; also bound the wall time of a slow stream.
                deadline = time.monotonic() + 120
                remaining = size_limit
                while chunk := source.read1(128 * 1024):
                    remaining -= len(chunk)
                    require(remaining >= 0 and time.monotonic() <= deadline, 'Population download exceeds bounds')
                    output.write(chunk)
                return {key: source.headers[key] for key in ('ETag', 'Last-Modified') if key in source.headers}
        except HTTPError as error:
            if error.code == 304 and headers:
                return headers
            if attempt or error.code not in (429, 502, 503, 504):
                raise
        except (URLError, TimeoutError, HTTPException):
            if attempt:
                raise
        time.sleep(2)


def remote_sources(folder, old, validators, fetch):
    catalog = folder / 'downloads.json'
    fetch(ORIGIN+'assets/downloads.json', catalog, 1024*1024)
    links = {ORIGIN + item['Path'].replace(' ', '%20')
             for group in json.loads(catalog.read_bytes())['Folders'] for major in group['MajorGroup']
             for sub in major['SubGroup'] for entry in sub['Item'] for item in entry['File']}
    require(all(source['url'] in links for source in SOURCES.values()), 'Approved WPP sources missing from official catalog')
    unchanged = bool(old and old['sources'] == SOURCES)
    raw = {name: folder / name for name in SOURCES}
    headers = {}
    for name, source in SOURCES.items():
        headers[name] = fetch(source['url'], raw[name], MAX_SOURCE[name], validators.get(name) if unchanged else None)
        if raw[name].exists():
            require(file_digest(raw[name]) == source['sha256'], f'WPP {name} revision needs verification')
        else:
            require(unchanged, 'Unverifiable WPP conditional response')
    return (None if unchanged else raw), headers


def refresh(out, previous, codes, local=None, fetch=download):
    require(not out.exists() and not out.is_symlink(), 'Population output already exists')
    old, validators = verify(previous, codes) if previous else (None, {})
    with tempfile.TemporaryDirectory(prefix='.wpp-', dir=out.parent) as temporary:
        work = Path(temporary)
        cache = work / 'cache'
        try:
            raw, headers = (local, {}) if local else remote_sources(work, old, validators, fetch)
            if raw is None:
                shutil.copytree(previous, cache)
                (cache / 'http.json').write_bytes(encode(headers))
                status = 'unchanged'
            else:
                cache.mkdir()
                build(cache, raw, codes, previous, old, headers)
                status = 'updated'
            pointer, _ = verify(cache, codes)
        except (ValueError, OSError, KeyError, TypeError, csv.Error, zipfile.BadZipFile, EOFError, HTTPException) as error:
            if not previous or local:
                raise
            print(f'::warning::WPP refresh deferred ({error}); retaining verified {old["version"]}', flush=True)
            pointer, status = old, 'fallback'
            if cache.exists():
                shutil.rmtree(cache)
            shutil.copytree(previous, cache)
        cache.rename(out)
    return {'status': status, 'version': pointer['version'], 'economies': len(codes)}


def publish(cache, site, codes):
    latest, _ = verify(cache, codes)
    destination = site / 'population-snapshots'
    destination.mkdir()
    for folder in cache.iterdir():
        if folder.is_dir():
            shutil.copytree(folder, destination / folder.name)
    (site / 'population-source.json').write_bytes(encode(latest))
    return sum(file.stat().st_size for file in destination.glob('*/*')) + (site / 'population-source.json').stat().st_size


def install_seed(out, archive, version, checksum, codes):
    require(not out.exists() and not out.is_symlink(), 'Population output already exists')
    require(token(version) and token(checksum) and archive.is_file() and not archive.is_symlink()
            and archive.stat().st_size <= 16*1024*1024 and file_digest(archive) == checksum,
            'Invalid population seed archive digest')
    expected = {'latest.json', 'http.json', version+'/manifest.json', *(version+'/'+code+'.json' for code in codes)}
    with tempfile.TemporaryDirectory(prefix='.wpp-seed-', dir=out.parent) as temporary:
        stage = Path(temporary) / 'cache'
        (stage / version).mkdir(parents=True)
        with zipfile.ZipFile(archive) as bundle:
            entries = bundle.infolist()
            require(len(entries) == len(expected) and {item.filename for item in entries} == expected,
                    'Invalid population seed members')
            for item in entries:
                require(stat.S_IFMT(item.external_attr >> 16) == stat.S_IFREG and
                        item.file_size <= (4096 if '/' not in item.filename else MAX_SHARD),
                        'Unsafe population seed member')
                (stage / item.filename).write_bytes(bundle.read(item))
        metadata, _ = verify(stage, codes)
        require(metadata['version'] == version and metadata['sources'] == SOURCES, 'Unapproved population seed version')
        stage.rename(out)
    return {'status': 'seeded', 'version': version, 'economies': len(codes)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest='command', required=True)
    check = commands.add_parser('verify')
    check.add_argument('cache', type=Path)
    update = commands.add_parser('refresh')
    update.add_argument('out', type=Path)
    update.add_argument('--previous', type=Path)
    seed = commands.add_parser('import')
    for field in ('out', 'base', 'togo'):
        seed.add_argument(field, type=Path)
    install = commands.add_parser('install-seed')
    install.add_argument('out', type=Path)
    install.add_argument('archive', type=Path)
    install.add_argument('version')
    install.add_argument('checksum')
    stage = commands.add_parser('publish')
    stage.add_argument('cache', type=Path)
    stage.add_argument('site', type=Path)
    args, codes = parser.parse_args(), economy_codes()
    if args.command == 'verify':
        result, _ = verify(args.cache, codes)
    elif args.command == 'refresh':
        result = refresh(args.out, args.previous, codes)
    elif args.command == 'import':
        result = refresh(args.out, None, codes, local={'base': args.base, 'togo': args.togo})
    elif args.command == 'install-seed':
        result = install_seed(args.out, args.archive, args.version, args.checksum, codes)
    else:
        result = {'bytes': publish(args.cache, args.site, codes)}
    print(json.dumps(result))


if __name__ == '__main__':
    main()

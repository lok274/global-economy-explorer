"""Exercise the real snapshot importer with bounded local WPP fixtures."""
import csv
import gzip
from pathlib import Path
import shutil
import stat
import sys
import tempfile
import unittest
import zipfile

sys.dont_write_bytecode = True
import collect

CODES = ['EUU', 'TGO']
FIELDS = ('ISO3_code', 'LocID', 'Location', 'LocTypeName', 'VarID', 'Variant', 'Time', 'MidPeriod',
          'AgeGrp', 'AgeGrpStart', 'AgeGrpSpan', 'PopMale', 'PopFemale', 'PopTotal')


def payload(base_people, correction=False, incomplete=False):
    import io
    stream = io.StringIO(newline='')
    writer = csv.writer(stream)
    writer.writerow(FIELDS)
    for code in (['TGO'] if correction else CODES):
        country = ('TGO', '768', 'Togo', 'Country/Area') if code == 'TGO' else ('', '1551', 'European Union (EU: 27)', '')
        for year in collect.YEARS:
            for age in collect.AGES:
                if incomplete and year == 2023 and age[0] == '100+':
                    continue
                writer.writerow([*country, 2, 'Medium', year, str(year)+'.5', *age, base_people, '2.001',
                                 f'{float(base_people) + 2.001:.3f}'])
    return stream.getvalue().encode()


class PopulationSnapshotTest(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory(prefix='wpp-test-')
        self.addCleanup(temporary.cleanup)
        self.work = Path(temporary.name)
        originals = collect.SOURCES.copy()
        self.addCleanup(setattr, collect, 'SOURCES', originals)
        self.base = self.work / 'base.gz'
        self.patch = self.work / 'togo.zip'
        with zipfile.ZipFile(self.patch, 'w', compression=zipfile.ZIP_DEFLATED) as bundle:
            bundle.writestr(collect.PATCH_MEMBER, payload('0', correction=True))
        self.set_base('1.123')
        self.first = self.work / 'first'
        self.initial = collect.refresh(self.first, None, CODES, fetch=self.fetch())

    def set_base(self, value, incomplete=False):
        self.base.write_bytes(gzip.compress(payload(value, incomplete=incomplete), mtime=0))
        collect.SOURCES = {key: {**source, 'sha256': collect.file_digest(self.base if key == 'base' else self.patch)}
                           for key, source in collect.SOURCES.items()}

    def fetch(self, failure=None, conditional=False):
        loc = {source['url']: self.base if key == 'base' else self.patch for key, source in collect.SOURCES.items()}

        def serve(url, target, limit, headers=None):
            if url.endswith('downloads.json'):
                links = [{'Path': source['url'][len(collect.ORIGIN):].replace('%20', ' ')} for source in collect.SOURCES.values()]
                target.write_bytes(collect.encode({'Folders': [{'MajorGroup': [{'SubGroup': [{'Item': [{'File': links}]}]}]}]}))
                return {}
            if url == failure:
                if target.name == 'base':
                    raise TimeoutError('simulated source timeout')
                raise FileNotFoundError('simulated missing Togo correction')
            if conditional:
                self.assertEqual(headers, {'ETag': '"wpp-fixture"'})
                return headers
            shutil.copyfile(loc[url], target)
            return {'ETag': '"wpp-fixture"'}

        return serve

    def test_coverage_and_publish(self):
        _, latest = collect.local_json(self.first/'latest.json')
        self.assertEqual(latest['lastEstimate'], 2023)
        self.assertEqual(latest['ageGroups'][-1], '100+')
        for code, expected in [('EUU', 1123), ('TGO', 0)]:
            _, shard = collect.local_json(self.first/latest['version']/(code+'.json'))
            self.assertEqual(len(shard['years']), 151)
            self.assertEqual(shard['years'][2023-1950][:2], [expected, 2001])
        site = self.work/'site'
        site.mkdir()
        self.assertGreater(collect.publish(self.first, site, CODES), 0)
        self.assertFalse((site/'population-snapshots'/'http.json').exists())
        _, verified = collect.local_json(site/'population-source.json')
        self.assertEqual(verified, latest)

    def test_conditional_requests_reuse_current_version(self):
        out = self.work/'unchanged'
        result = collect.refresh(out, self.first, CODES, fetch=self.fetch(conditional=True))
        self.assertEqual(result['status'], 'unchanged')
        self.assertEqual(result['version'], self.initial['version'])

    def test_previous_snapshot_survives_upstream_failures(self):
        def fallback(name, fetch):
            out = self.work/name
            result = collect.refresh(out, self.first, CODES, fetch=fetch)
            self.assertEqual(result['status'], 'fallback')
            pointer, _ = collect.verify(out, CODES)
            self.assertEqual(pointer['version'], self.initial['version'])
            self.assertEqual((out/'latest.json').read_bytes(), (self.first/'latest.json').read_bytes())
        fallback('timeout', self.fetch(failure=collect.SOURCES['base']['url']))
        fallback('missing-patch', self.fetch(failure=collect.SOURCES['togo']['url']))
        self.set_base('3.297', incomplete=True)
        fallback('partial-coverage', self.fetch())

    def test_promotes_only_complete_version_and_retains_one_previous(self):
        self.set_base('2.938')
        second = self.work/'second'
        newer = collect.refresh(second, self.first, CODES, fetch=self.fetch())
        self.assertNotEqual(newer['version'], self.initial['version'])
        self.assertTrue((second/self.initial['version']).is_dir())
        self.set_base('4.218')
        third = self.work/'third'
        latest = collect.refresh(third, second, CODES, fetch=self.fetch())
        self.assertTrue((third/newer['version']).is_dir())
        self.assertFalse((third/self.initial['version']).exists())
        (third/latest['version']/'TGO.json').write_text('{}\n')
        with self.assertRaisesRegex(ValueError, 'Invalid population shard'):
            collect.verify(third, CODES)

    def test_checks_pinned_source_and_leaves_no_partial_first_release(self):
        self.base.write_bytes(b'changed')
        out = self.work/'bad'
        with self.assertRaisesRegex(ValueError, 'source digest'):
            collect.refresh(out, None, CODES, local={'base': self.base, 'togo': self.patch})
        self.assertFalse(out.exists())

    def test_installs_only_the_verified_seed(self):
        archive = self.work/'seed.zip'
        version = self.initial['version']
        with zipfile.ZipFile(archive,'w') as bundle:
            for source in self.first.rglob('*.json'):
                item = zipfile.ZipInfo(source.relative_to(self.first).as_posix())
                item.external_attr = (stat.S_IFREG | 0o644) << 16
                bundle.writestr(item, source.read_bytes())
        out = self.work/'seeded'
        result = collect.install_seed(out, archive, version, collect.file_digest(archive), CODES)
        self.assertEqual(result, {'status': 'seeded', 'version': version, 'economies': len(CODES)})
        self.assertEqual((out/'latest.json').read_bytes(), (self.first/'latest.json').read_bytes())
        bad = self.work/'bad-seed'
        with self.assertRaisesRegex(ValueError, 'archive digest'):
            collect.install_seed(bad, archive, version, '0'*64, CODES)
        with zipfile.ZipFile(archive,'a') as bundle:
            bundle.writestr('../extra.json', '{}')
        with self.assertRaisesRegex(ValueError, 'seed members'):
            collect.install_seed(bad, archive, version, collect.file_digest(archive), CODES)
        self.assertFalse(bad.exists())


if __name__ == '__main__':
    unittest.main()

// Frozen C&SD extracts. Publication replay never calls the network.
const fs = require('node:fs');
const path = require('node:path');
const { sha256, requireOk: ok } = require('../review/packet');

const KEY = 'hk-csd-gdp-2024-2026-11-13';
const SERIES_KEY = 'hk-csd-gdp-2015-2025-2026-11-13';
const POLICY = 'hk-csd-gdp-1';
const CATALOG_ID = 'HK-CSD-GDP';
const INDICATOR_ID = 'gdp_nominal_hkd';
const TABLE_URL = 'https://www.censtatd.gov.hk/tc/web_table.html?id=310-31001';
const SERIES_CODE = '310-31001/CUR/Raw_M_hkd_d';
const SOURCE_REF = 'src-' + KEY;
const UNIT = '百萬港元';
const EXTRACTS = {
  [KEY]: { file: 'hk-gdp-2024.json', firstYear: 2024, lastYear: 2024,
    sha256: '8e1617f4046205c7db736cd6911b8435b06d0ef8b138ff54b27fafdb0bf97cf1' },
  [SERIES_KEY]: { file: 'hk-gdp-2015-2025.json', firstYear: 2015, lastYear: 2025,
    sha256: 'd99a52d5ee33716fb87569fd0376f3f5e1e76e066a74a4f2c2657ea43f869677' }
};

function readEvidence(key) {
  ok(Object.hasOwn(EXTRACTS, key), 'Unregistered formal source extract');
  const extract = EXTRACTS[key];
  const bytes = fs.readFileSync(path.join(__dirname, 'sources', extract.file));
  ok(sha256(bytes) === extract.sha256, 'C&SD source extract checksum mismatch');
  const proof = JSON.parse(bytes);
  ok(proof.tableId === '310-31001' && proof.releaseDate === '2026-11-13' &&
    proof.header.tablenote.includes('r Revised figure') &&
    proof.dataSet.length === extract.lastYear - extract.firstYear + 1,
  'C&SD extract does not match the registered table, vintage, notes or annual range');
  for (const [index,row] of proof.dataSet.entries()) {
    const year = extract.firstYear + index;
    ok(row.freq === 'Y' && row.period === String(year) && row.sv === 'CUR' &&
      row.svDesc === 'HK$ million' && Number.isSafeInteger(row.figure) && row.figure > 0,
    'C&SD row does not match calendar year, current-market-price measure or HKD unit');
    // This vintage marks only 2024 and 2025 with r within the selected historical series.
    ok(row.sd_value === (year >= 2024 ? 'r' : ''), 'Unexpected C&SD revision marker for ' + year);
  }
  return { proof, evidenceSha256: extract.sha256 };
}

function buildSource(proof, editorial) {
  return {
    ...editorial, id: SOURCE_REF, catalogId: CATALOG_ID,
    publisher: '香港特別行政區政府統計處', title: proof.header.title, kind: 'dataset',
    url: TABLE_URL, version: proof.tableId + '-' + proof.releaseDate,
    releaseDate: proof.releaseDate, releaseDateReason: null, retrievedAt: editorial.editedAt,
    scope: '香港特別行政區 GDP', language: 'en', seriesCodes: [SERIES_CODE],
    rights: {
      status: 'permitted', termsUrl: proof.termsUrl,
      note: '來源為香港政府統計處網站。香港特別行政區政府擁有知識產權。只摘錄相關數列及欄位，數值及尺度照錄。'
    }
  };
}

function buildAnnualRecords(proof, observationRow, editorial) {
  const year = observationRow.period, revised = observationRow.sd_value === 'r';
  const suffix = 'hk-csd-gdp-' + year + '-' + proof.releaseDate;
  const observationId = 'obs-' + suffix, citationId = 'cite-' + suffix;
  const period = { periodStart: year + '-01-01', periodEnd: year + '-12-31' };
  const citation = {
    ...editorial, id: citationId, sourceRef: SOURCE_REF, target: { kind: 'observation', id: observationId },
    role: 'supports',
    locator: {
      kind: 'table', reference: '表 310-31001，按當時市價計算的本地生產總值，' + year + ' 年，百萬港元',
      url: proof.url, seriesCode: SERIES_CODE, economyId: 'HKG', sourceEconomyCode: 'Hong Kong', ...period
    },
    evidenceNote: revised ? '政府統計處原表標記 r，代表修訂數字。' : '政府統計處原表的修訂標記欄留白。',
    limitation: '日後或會按政府統計處更新再修訂。'
  };
  const observation = {
    ...editorial, id: observationId, economyId: 'HKG', indicatorId: INDICATOR_ID, definitionId: INDICATOR_ID,
    status: 'reported', year: Number(year), ...period, periodBasis: 'calendar', periodNote: '1 月至 12 月',
    frequency: '年度', unit: UNIT, scale: UNIT, priceBasis: '當時市價', currency: 'HKD', baseYear: null,
    seasonalAdjustment: 'not_applicable', annualized: null, scopeKey: 'hkg-domestic-economy',
    geographyScope: '香港特別行政區', populationScope: '全港境內經濟活動', sectorScope: '所有經濟行業',
    methodologyId: 'hk-csd-gdp-expenditure-current-hkd', membershipSetId: null,
    rawValue: observationRow.figure, rawUnit: UNIT, rawScale: UNIT, value: observationRow.figure,
    transformation: { kind: 'identity', factor: 1, note: '照錄 HK$ million 原值。' },
    missingReason: null, qualityNotes: [revised ? '修訂數字（原表標記 r）' : '原表未加修訂標記'],
    uncertainty: '政府統計處日後或會再修訂。',
    sourceRef: SOURCE_REF, seriesCode: SERIES_CODE, citationIds: [citationId], primaryCitationId: citationId
  };
  return { citation, observation };
}

function importBatch(key, publicationDate, previous) {
  const { proof, evidenceSha256 } = readEvidence(key);
  const retrievedAt = proof.retrievedAt.slice(0, 10);
  ok(publicationDate >= retrievedAt, 'Publication date precedes source retrieval');
  const editorial = {
    schemaVersion: '1.0.0', publicationStatus: 'published', supersedesId: null,
    editor: '香港政府統計處資料匯入程序', editedAt: retrievedAt,
    review: {
      reviewer: '機器核驗規則 ' + POLICY, reviewedAt: publicationDate,
      evidenceNote: '離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。'
    },
    publishedAt: publicationDate
  };

  const extension = key === SERIES_KEY;
  if (extension) {
    const { proof: pilot } = readEvidence(KEY);
    const pilotRow = proof.dataSet.find(row => row.period === '2024');
    ok(proof.responseSha256 === pilot.responseSha256 && proof.retrievedAt === pilot.retrievedAt &&
      proof.url === pilot.url && JSON.stringify(pilotRow) === JSON.stringify(pilot.dataSet[0]),
    'The annual series must come from the exact pilot response');
    const activePilot = previous.observations.reported.find(row => row.id === 'obs-' + KEY);
    ok(activePilot?.sourceRef === SOURCE_REF && activePilot.value === pilotRow.figure &&
      previous.sources.some(source => source.id === SOURCE_REF &&
        source.version === proof.tableId + '-' + proof.releaseDate),
    'The unchanged 2024 pilot must be active before extending the series');
  }

  const annualRecords = proof.dataSet.filter(row => !extension || row.period !== '2024')
    .map(row => buildAnnualRecords(proof, row, editorial));
  return {
    sources: extension ? [] : [buildSource(proof, editorial)],
    citations: annualRecords.map(row => row.citation),
    observations: annualRecords.map(row => row.observation),
    evidenceSha256
  };
}

module.exports = { KEY, SERIES_KEY, POLICY, CATALOG_ID, importBatch };

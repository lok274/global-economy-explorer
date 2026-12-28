// Frozen C&SD extract for the first formal observation. Replay never calls the network.
const fs = require('node:fs');
const path = require('node:path');
const { sha256, requireOk: ok } = require('../review/packet');

const KEY = 'hk-csd-gdp-2024-2026-11-13';
const EVIDENCE_SHA256 = '8e1617f4046205c7db736cd6911b8435b06d0ef8b138ff54b27fafdb0bf97cf1';
const POLICY = 'hk-csd-gdp-1';
const CATALOG_ID = 'HK-CSD-GDP';
const INDICATOR_ID = 'gdp_nominal_hkd';
const TABLE_URL = 'https://www.censtatd.gov.hk/tc/web_table.html?id=310-31001';
const SERIES_CODE = '310-31001/CUR/Raw_M_hkd_d';
const PERIOD = { periodStart: '2024-01-01', periodEnd: '2024-12-31' };
const UNIT = '百萬港元';

function readEvidence(key) {
  ok(key === KEY, 'Unregistered formal source extract');
  const bytes = fs.readFileSync(path.join(__dirname, 'sources/hk-gdp-2024.json'));
  ok(sha256(bytes) === EVIDENCE_SHA256, 'C&SD source extract checksum mismatch');
  const proof = JSON.parse(bytes);
  const [row] = proof.dataSet;
  ok(proof.tableId === '310-31001' && proof.dataSet.length === 1 &&
    row.freq === 'Y' && row.period === '2024' && row.sv === 'CUR' &&
    row.svDesc === 'HK$ million' && Number.isSafeInteger(row.figure) && row.figure > 0,
  'C&SD row does not match calendar year, current-market-price measure or HKD unit');
  // C&SD defines r as a revised figure, following its advance estimate.
  ok(row.sd_value === 'r' && proof.header.tablenote.includes('r Revised figure'),
    'C&SD row must be explicitly marked as a revised figure');
  return { proof, row };
}

function importObservation(key, publicationDate) {
  const { proof, row } = readEvidence(key);
  const retrievedAt = proof.retrievedAt.slice(0, 10);
  ok(publicationDate >= retrievedAt, 'Publication date precedes source retrieval');
  const sourceRef = 'src-' + key;
  const observationId = 'obs-' + key;
  const citationId = 'cite-' + key;
  const editorial = {
    schemaVersion: '1.0.0', publicationStatus: 'published', supersedesId: null,
    editor: '香港政府統計處資料匯入程序', editedAt: retrievedAt,
    review: {
      reviewer: '機器核驗規則 ' + POLICY, reviewedAt: publicationDate,
      evidenceNote: '離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。'
    },
    publishedAt: publicationDate
  };
  const source = {
    ...editorial, id: sourceRef, catalogId: CATALOG_ID,
    publisher: '香港特別行政區政府統計處', title: proof.header.title, kind: 'dataset',
    url: TABLE_URL, version: proof.tableId + '-' + proof.releaseDate,
    releaseDate: proof.releaseDate, releaseDateReason: null, retrievedAt,
    scope: '香港特別行政區 GDP', language: 'en', seriesCodes: [SERIES_CODE],
    rights: {
      status: 'permitted', termsUrl: proof.termsUrl,
      note: '來源為香港政府統計處網站。香港特別行政區政府擁有知識產權。只摘錄相關數列及欄位，數值及尺度照錄。'
    }
  };
  const citation = {
    ...editorial, id: citationId, sourceRef, target: { kind: 'observation', id: observationId },
    role: 'supports',
    locator: {
      kind: 'table', reference: '表 310-31001，按當時市價計算的本地生產總值，2024 年，百萬港元',
      url: proof.url, seriesCode: SERIES_CODE, economyId: 'HKG', sourceEconomyCode: 'Hong Kong', ...PERIOD
    },
    evidenceNote: '政府統計處原表標記 r，代表修訂數字。', limitation: '日後或會按政府統計處更新再修訂。'
  };
  const observation = {
    ...editorial, id: observationId, economyId: 'HKG', indicatorId: INDICATOR_ID, definitionId: INDICATOR_ID,
    status: 'reported', year: Number(row.period), ...PERIOD, periodBasis: 'calendar', periodNote: '1 月至 12 月',
    frequency: '年度', unit: UNIT, scale: UNIT, priceBasis: '當時市價', currency: 'HKD', baseYear: null,
    seasonalAdjustment: 'not_applicable', annualized: null, scopeKey: 'hkg-domestic-economy',
    geographyScope: '香港特別行政區', populationScope: '全港境內經濟活動', sectorScope: '所有經濟行業',
    methodologyId: 'hk-csd-gdp-expenditure-current-hkd', membershipSetId: null,
    rawValue: row.figure, rawUnit: UNIT, rawScale: UNIT, value: row.figure,
    transformation: { kind: 'identity', factor: 1, note: '照錄 HK$ million 原值。' },
    missingReason: null, qualityNotes: ['修訂數字（原表標記 r）'], uncertainty: '政府統計處日後或會再修訂。',
    sourceRef, seriesCode: SERIES_CODE, citationIds: [citationId], primaryCitationId: citationId
  };
  return { source, citation, observation, evidenceSha256: EVIDENCE_SHA256 };
}

module.exports = { KEY, POLICY, CATALOG_ID, importObservation };

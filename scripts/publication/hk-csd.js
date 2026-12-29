// Frozen C&SD extracts. Publication replay never calls the network.
const fs = require('node:fs');
const path = require('node:path');
const { sha256, requireOk: ok } = require('../review/packet');

const KEY = 'hk-csd-gdp-2024-2026-11-13';
const SERIES_KEY = 'hk-csd-gdp-2015-2025-2026-11-13';
const HISTORY_KEY = 'hk-csd-gdp-1961-2025-2026-11-13';
const GROWTH_KEY = 'hk-csd-real-growth-1962-2025-2026-11-13';
const PER_CAPITA_KEY = 'hk-csd-gdp-pc-1961-2025-2026-11-13';
const PC_GROWTH_KEY = 'hk-csd-gdp-pc-real-growth-1962-2025-2026-11-13';
const REAL_KEY = 'hk-csd-real-gdp-1961-2025-2026-11-13';
const PC_REAL_KEY = 'hk-csd-real-gdp-pc-1961-2025-2026-11-13';
const DEFLATOR_KEY = 'hk-csd-gdp-deflator-1961-2025-2026-11-13';
const DEFLATOR_YOY_KEY = 'hk-csd-gdp-deflator-yoy-1962-2025-2026-11-13';
const QOQ_KEY = 'hk-csd-real-gdp-qoq-1990q1-2026q3-2026-11-13';
const QUARTERLY_KEY = 'hk-csd-gdp-quarterly-1973q1-2026q3-2026-11-13';
const QUARTERLY_REAL_KEY = 'hk-csd-real-gdp-quarterly-1973q1-2026q3-2026-11-13';
const QUARTERLY_YOY_KEY = 'hk-csd-real-gdp-yoy-1974q1-2026q3-2026-11-13';
const POLICY = 'hk-csd-gdp-1';
const CATALOG_ID = 'HK-CSD-GDP';
const INDICATOR_ID = 'gdp_nominal_hkd';
const TABLE_URL = 'https://www.censtatd.gov.hk/tc/web_table.html?id=310-31001';
const SERIES_CODE = '310-31001/CUR/Raw_M_hkd_d';
const SOURCE_REF = 'src-' + KEY;
const UNIT = '百萬港元';
const AMOUNT = {
  indicatorId: INDICATOR_ID, seriesCode: SERIES_CODE, sourceRef: SOURCE_REF,
  prefix: 'hk-csd-gdp-', name: '按當時市價計算的本地生產總值', unit: UNIT,
  priceBasis: '當時市價', currency: 'HKD', baseYear: null,
  method: 'hk-csd-gdp-expenditure-current-hkd', rawLabel: 'HK$ million'
};
const REAL = {
  ...AMOUNT, indicatorId: 'gdp_real_hkd', seriesCode: '310-31001/CON/Raw_M_hkd_d',
  sourceRef: 'src-' + REAL_KEY, prefix: 'hk-csd-real-gdp-',
  name: '以2024年環比物量計算的本地生產總值',
  priceBasis: '環比物量（2024 年參照）', baseYear: 2024,
  method: 'hk-csd-gdp-chain-volume-hkd'
};
const GROWTH = {
  indicatorId: 'gdp_growth', seriesCode: '310-31001/CON/YoY_1dp_%_s', sourceRef: 'src-' + GROWTH_KEY,
  prefix: 'hk-csd-real-growth-', name: '實質本地生產總值按年變動率', unit: '%',
  priceBasis: '不變價格・按年實質變動', currency: null, baseYear: 2024,
  method: 'hk-csd-gdp-chain-volume-yoy', rawLabel: 'Year-on-year % change'
};
const PER_CAPITA = {
  perCapita: true,
  indicatorId: 'gdp_pc_nominal_hkd', seriesCode: '310-31001/CURPGDP/Raw_hkd_d',
  sourceRef: 'src-' + PER_CAPITA_KEY, prefix: 'hk-csd-gdp-pc-',
  name: '按當時市價及人口平均計算的本地生產總值', unit: '港元',
  priceBasis: '當時市價', currency: 'HKD', baseYear: null,
  method: 'hk-csd-gdp-per-capita-current-hkd', rawLabel: 'HK$'
};
const PC_REAL = {
  ...PER_CAPITA, indicatorId: 'gdp_pc_real_hkd', seriesCode: '310-31001/CONPGDP/Raw_hkd_d',
  sourceRef: 'src-' + PC_REAL_KEY, prefix: 'hk-csd-real-gdp-pc-',
  name: '按人口平均計算的本地生產總值（以2024年環比物量計算）',
  priceBasis: REAL.priceBasis, baseYear: REAL.baseYear,
  method: 'hk-csd-gdp-per-capita-chain-volume-hkd'
};
const PC_GROWTH = {
  ...GROWTH, perCapita: true, indicatorId: 'gdp_pc_growth',
  seriesCode: '310-31001/CONPGDP/YoY_1dp_%_s', sourceRef: 'src-' + PC_GROWTH_KEY,
  prefix: 'hk-csd-gdp-pc-real-growth-', name: '人均實質本地生產總值按年變動率',
  method: 'hk-csd-gdp-per-capita-chain-volume-yoy'
};
const DEFLATOR = {
  indicatorId: 'gdp_deflator', seriesCode: '310-31001/DEF/Index_2024_100',
  sourceRef: 'src-' + DEFLATOR_KEY, prefix: 'hk-csd-gdp-deflator-',
  name: '本地生產總值的內含平減物價指數', unit: '指數（2024 年＝100）',
  priceBasis: '本地生產總值內含價格', currency: null, baseYear: 2024,
  method: 'hk-csd-gdp-implicit-price-deflator', rawLabel: 'Index (Year 2024=100)'
};
const DEFLATOR_YOY = {
  ...DEFLATOR, indicatorId: 'gdp_deflator_yoy', seriesCode: '310-31001/DEF/YoY_1dp_%_s',
  sourceRef: 'src-' + DEFLATOR_YOY_KEY, prefix: 'hk-csd-gdp-deflator-yoy-',
  name: '本地生產總值內含平減物價指數按年變動率', unit: '%',
  priceBasis: '本地生產總值內含價格・按年變動', rawLabel: 'Year-on-year % change',
  method: 'hk-csd-gdp-implicit-price-deflator-yoy'
};
const QUARTERLY_AMOUNT = {
  ...AMOUNT, indicatorId: 'gdp_nominal_hkd_q', seriesCode: SERIES_CODE + '/Q',
  sourceRef: 'src-' + QUARTERLY_KEY, prefix: 'hk-csd-gdp-quarterly-',
  quarterly: true, seasonalAdjustment: 'unadjusted',
  name: '按當時市價計算的季度本地生產總值',
  method: 'hk-csd-gdp-expenditure-current-hkd-quarterly'
};
const QUARTERLY_REAL = {
  ...REAL, indicatorId: 'gdp_real_hkd_q', seriesCode: REAL.seriesCode + '/Q',
  sourceRef: 'src-' + QUARTERLY_REAL_KEY, prefix: 'hk-csd-real-gdp-quarterly-',
  quarterly: true, seasonalAdjustment: 'unadjusted',
  name: '以2024年環比物量計算的季度本地生產總值',
  method: 'hk-csd-gdp-chain-volume-hkd-quarterly'
};
const QUARTERLY_YOY = {
  ...GROWTH, indicatorId: 'gdp_growth_q', seriesCode: GROWTH.seriesCode + '/Q',
  sourceRef: 'src-' + QUARTERLY_YOY_KEY, prefix: 'hk-csd-real-gdp-yoy-',
  quarterly: true, seasonalAdjustment: 'unadjusted',
  name: '季度實質本地生產總值按年增長率',
  priceBasis: '環比物量（2024 年參照）・按年變動',
  method: 'hk-csd-gdp-chain-volume-yoy-quarterly'
};
const QOQ = {
  seasonalAdjustment: 'adjusted',
  indicatorId: 'gdp_sa_qoq', seriesCode: '310-31001/SA1/QoQ_1dp_%_s',
  sourceRef: 'src-' + QOQ_KEY, prefix: 'hk-csd-gdp-sa-qoq-', quarterly: true,
  name: '經季節性調整的實質本地生產總值按季變動率', unit: '%',
  priceBasis: '環比物量（2024 年參照）・按季變動', currency: null, baseYear: 2024,
  method: 'hk-csd-real-gdp-sa-qoq', rawLabel: 'Quarter-to-quarter % change'
};
const EXTRACTS = {
  [QUARTERLY_YOY_KEY]: { file: 'hk-real-gdp-yoy-1974q1-2026q3.json', series: QUARTERLY_YOY, firstYear: 1974, lastYear: 2026, lastQuarter: 3,
    sha256: 'b95105334b6943dc00897a12a5db35370c4c1c949bbcf798418c42f1e5b4b632' },
  [QUARTERLY_REAL_KEY]: { file: 'hk-real-gdp-1973q1-2026q3.json', series: QUARTERLY_REAL, firstYear: 1973, lastYear: 2026, lastQuarter: 3,
    sha256: 'bca54f0b0e8855e2fc5ca8fbe1e0149d4fd56e136b56bfab42aa72d4b20f145a' },
  [QUARTERLY_KEY]: { file: 'hk-nominal-gdp-1973q1-2026q3.json', series: QUARTERLY_AMOUNT, firstYear: 1973, lastYear: 2026, lastQuarter: 3,
    sha256: '3dd5f165b661ab01ff71b3fc190d717ef86d6b4225331e7abc00ff9cb4741141' },
  [QOQ_KEY]: { file: 'hk-real-gdp-qoq-1990q1-2026q3.json', series: QOQ, firstYear: 1990, lastYear: 2026, lastQuarter: 3,
    sha256: '450bdc40240950f5ecdeebaf49fe3e2ec2c57daa4c12e383ab9d083cba6ce8cf' },
  [DEFLATOR_YOY_KEY]: { file: 'hk-gdp-deflator-yoy-1962-2025.json', series: DEFLATOR_YOY, firstYear: 1962, lastYear: 2025,
    sha256: '07ac89d6691c2d5450b5da21880a9f9fb6688ba9a526fc139296a2d93e08a79f' },
  [DEFLATOR_KEY]: { file: 'hk-gdp-deflator-1961-2025.json', series: DEFLATOR, firstYear: 1961, lastYear: 2025,
    sha256: '15282d77002f1b832580c7ffa0b8b1db8a0b8a25e0e326b0a0b2420fce959b7f' },
  [PC_REAL_KEY]: { file: 'hk-real-gdp-per-capita-1961-2025.json', series: PC_REAL, firstYear: 1961, lastYear: 2025,
    sha256: '4c871a8c66a7dbbc04dbf74e3ffafdda36cb30466b07e992f96d17b188043dd8' },
  [REAL_KEY]: { file: 'hk-real-gdp-1961-2025.json', series: REAL, firstYear: 1961, lastYear: 2025,
    sha256: '1ad3f0b4286e6117a944ec67686737ddbaa0e5640c7a1c665960f3e72e9365ee' },
  [PC_GROWTH_KEY]: { file: 'hk-gdp-pc-real-growth-1962-2025.json', series: PC_GROWTH, firstYear: 1962, lastYear: 2025,
    sha256: 'd6d10f9351b7da72c1ca78368565fca400343696367acbf7765ca6125c5d68fd' },
  [PER_CAPITA_KEY]: { file: 'hk-gdp-per-capita-1961-2025.json', series: PER_CAPITA, firstYear: 1961, lastYear: 2025,
    sha256: '7da49ce6782a6d3d1ffc3e6e2416314a7d602fdbe381b504b66f83f25c4f998e' },
  [GROWTH_KEY]: { file: 'hk-real-growth-1962-2025.json', series: GROWTH, firstYear: 1962, lastYear: 2025,
    sha256: 'a9baae10f8d82b37ce37511fb2dcf6231a91a913e0fffc73e87df67876cadad3' },
  [KEY]: { file: 'hk-gdp-2024.json', firstYear: 2024, lastYear: 2024,
    sha256: '8e1617f4046205c7db736cd6911b8435b06d0ef8b138ff54b27fafdb0bf97cf1' },
  [SERIES_KEY]: { file: 'hk-gdp-2015-2025.json', firstYear: 2015, lastYear: 2025, extends: KEY,
    sha256: 'd99a52d5ee33716fb87569fd0376f3f5e1e76e066a74a4f2c2657ea43f869677' },
  [HISTORY_KEY]: { file: 'hk-gdp-1961-2025.json', firstYear: 1961, lastYear: 2025, extends: SERIES_KEY,
    sha256: 'f676a37295c48e862459628603f9966847e60ac07d5fbb9850d8ceeb3e79a3bf' }
};

function readEvidence(key) {
  ok(Object.hasOwn(EXTRACTS, key), 'Unregistered formal source extract');
  const extract = EXTRACTS[key];
  const bytes = fs.readFileSync(path.join(__dirname, 'sources', extract.file));
  ok(sha256(bytes) === extract.sha256, 'C&SD source extract checksum mismatch');
  const proof = JSON.parse(bytes);
  const series = extract.series || AMOUNT;
  const span = extract.lastYear - extract.firstYear;
  const count = series.quarterly ? span * 4 + extract.lastQuarter : span + 1;
  ok(proof.tableId === '310-31001' && proof.releaseDate === '2026-11-13' &&
    proof.header.tablenote.includes('r Revised figure') &&
    proof.dataSet.length === count,
  'C&SD extract does not match the registered table, vintage, notes or period range');
  for (const [index,row] of proof.dataSet.entries()) {
    const year = extract.firstYear + (series.quarterly ? Math.floor(index / 4) : index);
    const period = String(year) + (series.quarterly ? ['03','06','09','12'][index % 4] : '');
    ok(row.freq === (series.quarterly ? 'Q' : 'Y') && row.period === period,
      'Missing or duplicate C&SD period ' + period);
    ok(row.sv === series.seriesCode.split('/')[1] && row.svDesc === series.rawLabel,
      'Unexpected GDP measure or unit in ' + year);
    if (series === DEFLATOR) {
      ok(Number.isFinite(row.figure) && row.figure > 0 && Number.isSafeInteger(row.figure * 10),
        'Expected a positive annual GDP deflator to one decimal place');
      if (year === series.baseYear) ok(row.figure === 100, 'Expected GDP deflator reference year to equal 100');
    } else if (series.unit === '%') {
      ok(Number.isFinite(row.figure) && Number.isSafeInteger(row.figure * 10), 'Expected a percentage change to one decimal place');
    } else ok(Number.isSafeInteger(row.figure) && row.figure > 0, 'Expected a positive GDP amount');
    // This vintage marks all available periods from 2024 onwards with r.
    ok(row.sd_value === (year >= 2024 ? 'r' : ''), 'Unexpected C&SD revision marker for ' + period);
  }
  return { proof, series, evidenceSha256: extract.sha256 };
}

function buildSource(proof, editorial, series) {
  // Preserve published source versions. A second series from the same
  // measure and retrieval needs its unit to distinguish levels and rates.
  const vintage = proof.tableId + '-' + proof.releaseDate;
  const [,measure,unit,frequency] = series.seriesCode.split('/');
  const qualifier = series === PC_REAL || series === DEFLATOR_YOY ? unit : frequency;
  const variant = series === QUARTERLY_YOY ? [measure, unit, frequency].join('/') :
    qualifier ? measure + '/' + qualifier : measure;
  const version = series === AMOUNT ? vintage : vintage + '/' + variant + '/' + proof.retrievedAt;
  return {
    ...editorial, id: series.sourceRef, catalogId: CATALOG_ID,
    publisher: '香港特別行政區政府統計處', title: proof.header.title, kind: 'dataset',
    url: TABLE_URL, version,
    releaseDate: proof.releaseDate, releaseDateReason: null, retrievedAt: editorial.editedAt,
    scope: '香港特別行政區 GDP', language: 'en', seriesCodes: [series.seriesCode],
    rights: {
      status: 'permitted', termsUrl: proof.termsUrl,
      note: '來源為香港政府統計處網站。香港特別行政區政府擁有知識產權。只摘錄相關數列及欄位，數值及尺度照錄。'
    }
  };
}

function buildRecords(proof, observationRow, editorial, series) {
  const { unit, sourceRef, seriesCode, indicatorId, priceBasis, currency, baseYear } = series;
  const year = observationRow.period.slice(0,4), revised = observationRow.sd_value === 'r';
  const quarter = series.quarterly ? Number(observationRow.period.slice(4)) / 3 : null;
  const label = series.quarterly ? year + 'Q' + quarter : year;
  const suffix = series.prefix + label + '-' + proof.releaseDate;
  const observationId = 'obs-' + suffix, citationId = 'cite-' + suffix;
  const period = series.quarterly ? {
    periodStart: year + ['-01-01','-04-01','-07-01','-10-01'][quarter-1],
    periodEnd: year + ['-03-31','-06-30','-09-30','-12-31'][quarter-1]
  } : { periodStart: year + '-01-01', periodEnd: year + '-12-31' };
  const citation = {
    ...editorial, id: citationId, sourceRef, target: { kind: 'observation', id: observationId },
    role: 'supports',
    locator: {
      kind: 'table', reference: '表 310-31001，' + series.name + '，' + (series.quarterly ? label : year + ' 年') + '，' + unit,
      url: proof.url, seriesCode, economyId: 'HKG', sourceEconomyCode: 'Hong Kong', ...period
    },
    evidenceNote: revised ? '政府統計處原表標記 r，代表修訂數字。' : '政府統計處原表的修訂標記欄留白。',
    limitation: series === QUARTERLY_REAL && Number(year) < 1987
      ? '1973–1986 年的四季合計與年度原值有差異，全年數值請查閱年度系列。'
      : '日後或會按政府統計處更新再修訂。'
  };
  const observation = {
    ...editorial, id: observationId, economyId: 'HKG', indicatorId, definitionId: indicatorId,
    status: 'reported', year: Number(year), ...period, periodBasis: 'calendar', periodNote: series.quarterly ? '第 ' + quarter + ' 季' : '1 月至 12 月',
    frequency: series.quarterly ? '季度' : '年度', unit, scale: unit, priceBasis, currency, baseYear,
    seasonalAdjustment: series.seasonalAdjustment || 'not_applicable', annualized: series.quarterly ? false : null, scopeKey: 'hkg-domestic-economy',
    geographyScope: '香港特別行政區', populationScope: series.perCapita ? '香港人口（按原表人均口徑）' : '全港境內經濟活動', sectorScope: '所有經濟行業',
    methodologyId: series.method, membershipSetId: null,
    rawValue: observationRow.figure, rawUnit: unit, rawScale: unit, value: observationRow.figure,
    transformation: { kind: 'identity', factor: 1, note: '照錄 ' + series.rawLabel + ' 原值。' },
    missingReason: null, qualityNotes: [revised ? '修訂數字（原表標記 r）' : '原表未加修訂標記'],
    uncertainty: '政府統計處日後或會再修訂。',
    sourceRef, seriesCode, citationIds: [citationId], primaryCitationId: citationId
  };
  return { citation, observation };
}

function importBatch(key, publicationDate, previous) {
  const { proof, series, evidenceSha256 } = readEvidence(key);
  const retrievedAt = proof.retrievedAt.slice(0, 10);
  ok(publicationDate >= retrievedAt, 'Publication date precedes source retrieval');
  if (series !== AMOUNT && series !== GROWTH) {
    const { proof: nominal } = readEvidence(HISTORY_KEY);
    ok(proof.responseSha256 === nominal.responseSha256 && proof.retrievedAt === nominal.retrievedAt &&
      proof.url === nominal.url, 'Expected the same C&SD response as nominal GDP');
  }
  let evidenceNote = '離線比對來源摘錄雜湊、表號、年度、數列、港元單位及修訂標記。';
  if (series === QUARTERLY_AMOUNT) evidenceNote = '核對原表摘錄雜湊、季度、當時市價、百萬港元金額及修訂標記。';
  else if (series === QUARTERLY_REAL) evidenceNote = '核對原表摘錄雜湊、季度、2024 年環比物量、百萬港元金額及修訂標記。';
  else if (series === QUARTERLY_YOY) evidenceNote = '核對原表摘錄雜湊、季度、實質 GDP 按年增長率及修訂標記。';
  else if (series === QOQ) evidenceNote = '核對原表摘錄雜湊、季度、經季節性調整的實質 GDP 按季變動率及修訂標記。';
  else if (series === DEFLATOR) evidenceNote = '核對原表摘錄雜湊、年度、GDP 平減指數、基準年及修訂標記。';
  else if (series === DEFLATOR_YOY) evidenceNote = '核對原表摘錄雜湊、年度、GDP 平減指數按年百分比及修訂標記。';
  else if (series.unit === '%') evidenceNote = '核對原表摘錄雜湊、年度、實質按年百分比及修訂標記。';
  const editorial = {
    schemaVersion: '1.0.0', publicationStatus: 'published', supersedesId: null,
    editor: '香港政府統計處資料匯入程序', editedAt: retrievedAt,
    review: {
      reviewer: '機器核驗規則 ' + POLICY, reviewedAt: publicationDate,
      evidenceNote
    },
    publishedAt: publicationDate
  };

  const priorKey = EXTRACTS[key].extends;
  const retained = new Set();
  if (priorKey) {
    const { proof: prior } = readEvidence(priorKey);
    ok(proof.responseSha256 === prior.responseSha256 && proof.retrievedAt === prior.retrievedAt &&
      proof.url === prior.url, 'The annual series must come from the same C&SD response');
    const active = new Map(previous.observations.reported.map(row => [row.id, row]));
    const byPeriod = new Map(proof.dataSet.map(row => [row.period, row]));
    for (const row of prior.dataSet) {
      ok(JSON.stringify(byPeriod.get(row.period)) === JSON.stringify(row), 'Changed overlap in ' + row.period);
      const current = active.get('obs-' + series.prefix + row.period + '-' + proof.releaseDate);
      ok(current?.sourceRef === series.sourceRef && current.seriesCode === series.seriesCode &&
        current.value === row.figure, 'Missing or changed prior GDP observation for ' + row.period);
      retained.add(row.period);
    }
    ok(previous.sources.some(source => source.id === series.sourceRef &&
      source.version === proof.tableId + '-' + proof.releaseDate), 'Missing prior C&SD source version');
  }

  const periodRecords = proof.dataSet.filter(row => !retained.has(row.period))
    .map(row => buildRecords(proof, row, editorial, series));
  return {
    sources: priorKey ? [] : [buildSource(proof, editorial, series)],
    citations: periodRecords.map(row => row.citation),
    observations: periodRecords.map(row => row.observation),
    evidenceSha256
  };
}

module.exports = { KEY, SERIES_KEY, HISTORY_KEY, GROWTH_KEY, PER_CAPITA_KEY, PC_GROWTH_KEY, REAL_KEY, PC_REAL_KEY, DEFLATOR_KEY, DEFLATOR_YOY_KEY, QOQ_KEY, QUARTERLY_KEY, QUARTERLY_REAL_KEY, QUARTERLY_YOY_KEY, POLICY, CATALOG_ID, importBatch };

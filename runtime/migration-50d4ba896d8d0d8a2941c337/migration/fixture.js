// Explicitly synthetic fixture copied from the existing sample; never part of a release.
const BASE = {
  "schemaVersion": "1.0.0",
  "sources": [
    {
      "schemaVersion": "1.0.0",
      "id": "SRC.TEST.2024.v1",
      "publicationStatus": "draft",
      "supersedesId": null,
      "editor": "Synthetic template — not real research",
      "editedAt": "2026-12-14",
      "review": null,
      "publishedAt": null,
      "catalogId": "SYN_DATASET",
      "publisher": "Synthetic publisher (test only)",
      "title": "Synthetic test release",
      "kind": "dataset",
      "url": "https://example.org/synthetic-release",
      "version": "synthetic-v1",
      "releaseDate": "2025-01-15",
      "releaseDateReason": null,
      "retrievedAt": "2026-12-14",
      "scope": "Synthetic sample, not real statistics",
      "language": "en",
      "seriesCodes": [
        "TEST_GROWTH"
      ],
      "rights": {
        "status": "permitted",
        "termsUrl": "https://example.org/test-terms",
        "note": "Synthetic fixture only"
      }
    }
  ],
  "citations": [
    {
      "schemaVersion": "1.0.0",
      "id": "CIT.OBS.TEST.HKG",
      "publicationStatus": "draft",
      "supersedesId": null,
      "editor": "Synthetic template — not real research",
      "editedAt": "2026-12-14",
      "review": null,
      "publishedAt": null,
      "sourceRef": "SRC.TEST.2024.v1",
      "target": {
        "kind": "observation",
        "id": "OBS.TEST.HKG"
      },
      "role": "supports",
      "locator": {
        "kind": "series",
        "reference": "Synthetic table cell",
        "url": "https://example.org/test-cell",
        "seriesCode": "TEST_GROWTH",
        "economyId": "HKG",
        "sourceEconomyCode": "TEST-HKG",
        "periodStart": "2024-01-01",
        "periodEnd": "2024-12-31"
      },
      "evidenceNote": "Synthetic evidence",
      "limitation": "Not real evidence"
    },
    {
      "schemaVersion": "1.0.0",
      "id": "CIT.CLM.TEST",
      "publicationStatus": "draft",
      "supersedesId": null,
      "editor": "Synthetic template — not real research",
      "editedAt": "2026-12-14",
      "review": null,
      "publishedAt": null,
      "sourceRef": "SRC.TEST.2024.v1",
      "target": {
        "kind": "claim",
        "id": "CLM.TEST"
      },
      "role": "supports",
      "locator": {
        "kind": "section",
        "reference": "Synthetic test section",
        "url": null,
        "seriesCode": null,
        "economyId": "HKG",
        "sourceEconomyCode": null,
        "periodStart": null,
        "periodEnd": null
      },
      "evidenceNote": "Synthetic evidence text",
      "limitation": "Not real evidence"
    }
  ],
  "claims": [
    {
      "schemaVersion": "1.0.0",
      "id": "CLM.TEST",
      "publicationStatus": "draft",
      "supersedesId": null,
      "editor": "Synthetic template — not real research",
      "editedAt": "2026-12-14",
      "review": null,
      "publishedAt": null,
      "workspace": "formal",
      "claimType": "documented_fact",
      "text": "Synthetic test claim only, not real-world information",
      "economyIds": [
        "HKG"
      ],
      "moduleId": "D06",
      "angleIds": [
        "D13"
      ],
      "scope": "Synthetic geography",
      "periodStart": "2024-01-01",
      "periodEnd": "2024-12-31",
      "periodNote": "Synthetic year",
      "citationIds": [
        "CIT.CLM.TEST"
      ],
      "observationIds": [
        "OBS.TEST.HKG"
      ],
      "observationMode": "reported",
      "limitations": [
        "Synthetic test, not a real claim"
      ],
      "attributedTo": null,
      "institution": null,
      "survey": null
    }
  ],
  "observations": {
    "reported": [
      {
        "schemaVersion": "1.0.0",
        "id": "OBS.TEST.HKG",
        "publicationStatus": "draft",
        "supersedesId": null,
        "editor": "Synthetic template — not real research",
        "editedAt": "2026-12-14",
        "review": null,
        "publishedAt": null,
        "economyId": "HKG",
        "indicatorId": "gdp_growth",
        "definitionId": "gdp_growth",
        "status": "reported",
        "year": 2024,
        "periodStart": "2024-01-01",
        "periodEnd": "2024-12-31",
        "periodBasis": "calendar",
        "periodNote": "Synthetic calendar year",
        "frequency": "年度",
        "unit": "%",
        "scale": "%",
        "priceBasis": "不變價格・按年實質變動",
        "currency": null,
        "baseYear": null,
        "seasonalAdjustment": "not_applicable",
        "annualized": null,
        "scopeKey": "synthetic_scope",
        "geographyScope": "Synthetic geography",
        "populationScope": "All synthetic people",
        "sectorScope": "Synthetic economy",
        "methodologyId": "synthetic_method",
        "membershipSetId": null,
        "rawValue": 0,
        "rawUnit": "%",
        "rawScale": "%",
        "value": 0,
        "transformation": {
          "kind": "identity",
          "factor": 1,
          "note": "No conversion"
        },
        "missingReason": null,
        "qualityNotes": [
          "Synthetic test only"
        ],
        "uncertainty": null,
        "sourceRef": "SRC.TEST.2024.v1",
        "seriesCode": "TEST_GROWTH",
        "citationIds": [
          "CIT.OBS.TEST.HKG"
        ],
        "primaryCitationId": "CIT.OBS.TEST.HKG"
      }
    ],
    "estimate": [],
    "forecast": []
  }
};
function syntheticBundle(){
 const b=structuredClone(BASE),template=b.observations.reported[0],cit=b.citations.find(c=>c.id===template.primaryCitationId);
 for(const [suffix,mode,economyId,value] of [['MISSING','reported','SGP',null],['NEG','estimate','HKG',-0.5],['FUTURE','forecast','SGP',1.25]]){
  const id='OBS.TEST.'+suffix,cid='CIT.OBS.TEST.'+suffix;
  const o={...structuredClone(template),id,economyId,status:mode,rawValue:value,value,missingReason:value===null?'Synthetic missing value':null,citationIds:[cid],primaryCitationId:cid};
  const c={...structuredClone(cit),id:cid,target:{kind:'observation',id},locator:{...cit.locator,economyId,sourceEconomyCode:'TEST-'+economyId}};
  b.observations[mode].push(o);b.citations.push(c);
 }
 return b;
}
export { syntheticBundle };

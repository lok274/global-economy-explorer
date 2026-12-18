// Generated contract metadata; never approval, migration or data publication.
const CONTRACT_INDEX = {
  "schemaVersion": "1.0.0",
  "policyVersion": "contract-lifecycle-1",
  "scope": "public-contract-metadata-only",
  "registrySha256": "fafcb51f845626eec6341aeec6d13ad0f1f656e85750bbfc2f7fd5a668d3456b",
  "contractId": "evidence-bundle",
  "activeVersion": "1.0.0",
  "versions": [
    {
      "version": "1.0.0",
      "previousVersion": null,
      "schemaPath": "schemas/contracts/evidence-bundle/1.0.0.schema.json",
      "schemaSha256": "ab65ecdee356d1d8c26f0b60d8a0d9be60ed1211d30b1027722795a8a940a02a",
      "validatorSha256": "36ae2f764a0e6e11ac6711362c72d5a55626eebacddded492bc345e251ed332a",
      "change": "Adopt existing canonical evidence v1.0.0 as the initial lifecycle baseline; no evidence data or runtime validator changed.",
      "migration": "Not applicable: adopting existing version without transformation.",
      "rollback": "Retain existing schema and validator; revert only the new governance layer if needed.",
      "consumerPlan": "Existing Source, Citation, Claim and Observation validation, registered WDI staging, publication replay, comparison, retrieval and export remain unchanged.",
      "status": "active",
      "schema": {
        "$schema": "https://json-schema.org/draft/2020-12/schema",
        "title": "Global Economy Explorer evidence bundle v1.0.0",
        "description": "Canonical evidence records. Cross-record and publication rules are in data/evidence-contracts.js.",
        "type": "object",
        "additionalProperties": false,
        "required": [
          "schemaVersion",
          "sources",
          "citations",
          "claims",
          "observations"
        ],
        "properties": {
          "schemaVersion": {
            "const": "1.0.0"
          },
          "sources": {
            "type": "array",
            "items": {
              "$ref": "#/$defs/Source"
            },
            "minItems": 0,
            "uniqueItems": true
          },
          "citations": {
            "type": "array",
            "items": {
              "$ref": "#/$defs/Citation"
            },
            "minItems": 0,
            "uniqueItems": true
          },
          "claims": {
            "type": "array",
            "items": {
              "$ref": "#/$defs/Claim"
            },
            "minItems": 0,
            "uniqueItems": true
          },
          "observations": {
            "type": "object",
            "additionalProperties": false,
            "required": [
              "reported",
              "estimate",
              "forecast"
            ],
            "properties": {
              "reported": {
                "type": "array",
                "items": {
                  "$ref": "#/$defs/Observation"
                },
                "minItems": 0,
                "uniqueItems": true
              },
              "estimate": {
                "type": "array",
                "items": {
                  "$ref": "#/$defs/Observation"
                },
                "minItems": 0,
                "uniqueItems": true
              },
              "forecast": {
                "type": "array",
                "items": {
                  "$ref": "#/$defs/Observation"
                },
                "minItems": 0,
                "uniqueItems": true
              }
            }
          }
        },
        "$defs": {
          "Source": {
            "type": "object",
            "additionalProperties": false,
            "required": [
              "schemaVersion",
              "id",
              "publicationStatus",
              "supersedesId",
              "editor",
              "editedAt",
              "review",
              "publishedAt",
              "catalogId",
              "publisher",
              "title",
              "kind",
              "url",
              "version",
              "releaseDate",
              "releaseDateReason",
              "retrievedAt",
              "scope",
              "language",
              "seriesCodes",
              "rights"
            ],
            "properties": {
              "schemaVersion": {
                "const": "1.0.0"
              },
              "id": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$"
              },
              "publicationStatus": {
                "type": "string",
                "enum": [
                  "planned",
                  "draft",
                  "reviewed",
                  "published",
                  "needs_update",
                  "retired"
                ]
              },
              "supersedesId": {
                "anyOf": [
                  {
                    "type": "string",
                    "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "editor": {
                "type": "string",
                "minLength": 1,
                "pattern": "\\S"
              },
              "editedAt": {
                "type": "string",
                "format": "date"
              },
              "review": {
                "anyOf": [
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "reviewer",
                      "reviewedAt",
                      "evidenceNote"
                    ],
                    "properties": {
                      "reviewer": {
                        "type": "string",
                        "minLength": 1,
                        "pattern": "\\S"
                      },
                      "reviewedAt": {
                        "type": "string",
                        "format": "date"
                      },
                      "evidenceNote": {
                        "type": "string",
                        "minLength": 1,
                        "pattern": "\\S"
                      }
                    }
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "publishedAt": {
                "anyOf": [
                  {
                    "type": "string",
                    "format": "date"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "catalogId": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$"
              },
              "publisher": {
                "type": "string",
                "minLength": 1,
                "pattern": "\\S"
              },
              "title": {
                "type": "string",
                "minLength": 1,
                "pattern": "\\S"
              },
              "kind": {
                "type": "string",
                "enum": [
                  "dataset",
                  "report",
                  "law",
                  "policy",
                  "survey",
                  "research",
                  "archive",
                  "methodology",
                  "press_release",
                  "other"
                ]
              },
              "url": {
                "type": "string",
                "format": "uri",
                "pattern": "^https://[^\\s]+$"
              },
              "version": {
                "type": "string",
                "minLength": 1,
                "pattern": "\\S"
              },
              "releaseDate": {
                "anyOf": [
                  {
                    "type": "string",
                    "format": "date"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "releaseDateReason": {
                "anyOf": [
                  {
                    "type": "string",
                    "minLength": 1,
                    "pattern": "\\S"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "retrievedAt": {
                "type": "string",
                "format": "date"
              },
              "scope": {
                "type": "string",
                "minLength": 1,
                "pattern": "\\S"
              },
              "language": {
                "type": "string",
                "minLength": 1,
                "pattern": "\\S"
              },
              "seriesCodes": {
                "type": "array",
                "items": {
                  "type": "string",
                  "minLength": 1,
                  "pattern": "\\S"
                },
                "minItems": 0,
                "uniqueItems": true
              },
              "rights": {
                "type": "object",
                "additionalProperties": false,
                "required": [
                  "status",
                  "termsUrl",
                  "note"
                ],
                "properties": {
                  "status": {
                    "type": "string",
                    "enum": [
                      "permitted",
                      "restricted",
                      "unknown"
                    ]
                  },
                  "termsUrl": {
                    "anyOf": [
                      {
                        "type": "string",
                        "format": "uri",
                        "pattern": "^https://[^\\s]+$"
                      },
                      {
                        "type": "null"
                      }
                    ]
                  },
                  "note": {
                    "type": "string",
                    "minLength": 1,
                    "pattern": "\\S"
                  }
                }
              }
            }
          },
          "Citation": {
            "type": "object",
            "additionalProperties": false,
            "required": [
              "schemaVersion",
              "id",
              "publicationStatus",
              "supersedesId",
              "editor",
              "editedAt",
              "review",
              "publishedAt",
              "sourceRef",
              "target",
              "role",
              "locator",
              "evidenceNote",
              "limitation"
            ],
            "properties": {
              "schemaVersion": {
                "const": "1.0.0"
              },
              "id": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$"
              },
              "publicationStatus": {
                "type": "string",
                "enum": [
                  "planned",
                  "draft",
                  "reviewed",
                  "published",
                  "needs_update",
                  "retired"
                ]
              },
              "supersedesId": {
                "anyOf": [
                  {
                    "type": "string",
                    "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "editor": {
                "type": "string",
                "minLength": 1,
                "pattern": "\\S"
              },
              "editedAt": {
                "type": "string",
                "format": "date"
              },
              "review": {
                "anyOf": [
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "reviewer",
                      "reviewedAt",
                      "evidenceNote"
                    ],
                    "properties": {
                      "reviewer": {
                        "type": "string",
                        "minLength": 1,
                        "pattern": "\\S"
                      },
                      "reviewedAt": {
                        "type": "string",
                        "format": "date"
                      },
                      "evidenceNote": {
                        "type": "string",
                        "minLength": 1,
                        "pattern": "\\S"
                      }
                    }
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "publishedAt": {
                "anyOf": [
                  {
                    "type": "string",
                    "format": "date"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "sourceRef": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$"
              },
              "target": {
                "type": "object",
                "additionalProperties": false,
                "required": [
                  "kind",
                  "id"
                ],
                "properties": {
                  "kind": {
                    "type": "string",
                    "enum": [
                      "claim",
                      "observation"
                    ]
                  },
                  "id": {
                    "type": "string",
                    "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$"
                  }
                }
              },
              "role": {
                "type": "string",
                "enum": [
                  "supports",
                  "context",
                  "qualifies",
                  "contradicts"
                ]
              },
              "locator": {
                "type": "object",
                "additionalProperties": false,
                "required": [
                  "kind",
                  "reference",
                  "url",
                  "seriesCode",
                  "economyId",
                  "sourceEconomyCode",
                  "periodStart",
                  "periodEnd"
                ],
                "properties": {
                  "kind": {
                    "type": "string",
                    "enum": [
                      "series",
                      "table",
                      "page",
                      "article",
                      "section",
                      "paragraph",
                      "record",
                      "timestamp",
                      "other"
                    ]
                  },
                  "reference": {
                    "type": "string",
                    "minLength": 1,
                    "pattern": "\\S"
                  },
                  "url": {
                    "anyOf": [
                      {
                        "type": "string",
                        "format": "uri",
                        "pattern": "^https://[^\\s]+$"
                      },
                      {
                        "type": "null"
                      }
                    ]
                  },
                  "seriesCode": {
                    "anyOf": [
                      {
                        "type": "string",
                        "minLength": 1,
                        "pattern": "\\S"
                      },
                      {
                        "type": "null"
                      }
                    ]
                  },
                  "economyId": {
                    "anyOf": [
                      {
                        "type": "string",
                        "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$"
                      },
                      {
                        "type": "null"
                      }
                    ]
                  },
                  "sourceEconomyCode": {
                    "anyOf": [
                      {
                        "type": "string",
                        "minLength": 1,
                        "pattern": "\\S"
                      },
                      {
                        "type": "null"
                      }
                    ]
                  },
                  "periodStart": {
                    "anyOf": [
                      {
                        "type": "string",
                        "format": "date"
                      },
                      {
                        "type": "null"
                      }
                    ]
                  },
                  "periodEnd": {
                    "anyOf": [
                      {
                        "type": "string",
                        "format": "date"
                      },
                      {
                        "type": "null"
                      }
                    ]
                  }
                }
              },
              "evidenceNote": {
                "type": "string",
                "minLength": 1,
                "pattern": "\\S"
              },
              "limitation": {
                "type": "string",
                "minLength": 1,
                "pattern": "\\S"
              }
            }
          },
          "Claim": {
            "type": "object",
            "additionalProperties": false,
            "required": [
              "schemaVersion",
              "id",
              "publicationStatus",
              "supersedesId",
              "editor",
              "editedAt",
              "review",
              "publishedAt",
              "workspace",
              "claimType",
              "text",
              "economyIds",
              "moduleId",
              "angleIds",
              "scope",
              "periodStart",
              "periodEnd",
              "periodNote",
              "citationIds",
              "observationIds",
              "observationMode",
              "limitations",
              "attributedTo",
              "institution",
              "survey"
            ],
            "properties": {
              "schemaVersion": {
                "const": "1.0.0"
              },
              "id": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$"
              },
              "publicationStatus": {
                "type": "string",
                "enum": [
                  "planned",
                  "draft",
                  "reviewed",
                  "published",
                  "needs_update",
                  "retired"
                ]
              },
              "supersedesId": {
                "anyOf": [
                  {
                    "type": "string",
                    "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "editor": {
                "type": "string",
                "minLength": 1,
                "pattern": "\\S"
              },
              "editedAt": {
                "type": "string",
                "format": "date"
              },
              "review": {
                "anyOf": [
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "reviewer",
                      "reviewedAt",
                      "evidenceNote"
                    ],
                    "properties": {
                      "reviewer": {
                        "type": "string",
                        "minLength": 1,
                        "pattern": "\\S"
                      },
                      "reviewedAt": {
                        "type": "string",
                        "format": "date"
                      },
                      "evidenceNote": {
                        "type": "string",
                        "minLength": 1,
                        "pattern": "\\S"
                      }
                    }
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "publishedAt": {
                "anyOf": [
                  {
                    "type": "string",
                    "format": "date"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "workspace": {
                "type": "string",
                "enum": [
                  "formal",
                  "illustrative"
                ]
              },
              "claimType": {
                "type": "string",
                "enum": [
                  "documented_fact",
                  "institutional_rule",
                  "reported_experience",
                  "source_interpretation",
                  "association",
                  "supported_mechanism",
                  "hypothesis",
                  "illustrative_case"
                ]
              },
              "text": {
                "type": "string",
                "minLength": 1,
                "pattern": "\\S"
              },
              "economyIds": {
                "type": "array",
                "items": {
                  "type": "string",
                  "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$"
                },
                "minItems": 1,
                "uniqueItems": true
              },
              "moduleId": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$"
              },
              "angleIds": {
                "type": "array",
                "items": {
                  "type": "string",
                  "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$"
                },
                "minItems": 0,
                "uniqueItems": true
              },
              "scope": {
                "type": "string",
                "minLength": 1,
                "pattern": "\\S"
              },
              "periodStart": {
                "anyOf": [
                  {
                    "type": "string",
                    "format": "date"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "periodEnd": {
                "anyOf": [
                  {
                    "type": "string",
                    "format": "date"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "periodNote": {
                "type": "string",
                "minLength": 1,
                "pattern": "\\S"
              },
              "citationIds": {
                "type": "array",
                "items": {
                  "type": "string",
                  "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$"
                },
                "minItems": 0,
                "uniqueItems": true
              },
              "observationIds": {
                "type": "array",
                "items": {
                  "type": "string",
                  "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$"
                },
                "minItems": 0,
                "uniqueItems": true
              },
              "observationMode": {
                "anyOf": [
                  {
                    "type": "string",
                    "enum": [
                      "reported",
                      "estimate",
                      "forecast",
                      "illustrative"
                    ]
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "limitations": {
                "type": "array",
                "items": {
                  "type": "string",
                  "minLength": 1,
                  "pattern": "\\S"
                },
                "minItems": 1,
                "uniqueItems": true
              },
              "attributedTo": {
                "anyOf": [
                  {
                    "type": "string",
                    "minLength": 1,
                    "pattern": "\\S"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "institution": {
                "anyOf": [
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "authority",
                      "applicablePopulation",
                      "effectiveFrom",
                      "effectiveTo"
                    ],
                    "properties": {
                      "authority": {
                        "type": "string",
                        "minLength": 1,
                        "pattern": "\\S"
                      },
                      "applicablePopulation": {
                        "type": "string",
                        "minLength": 1,
                        "pattern": "\\S"
                      },
                      "effectiveFrom": {
                        "type": "string",
                        "format": "date"
                      },
                      "effectiveTo": {
                        "anyOf": [
                          {
                            "type": "string",
                            "format": "date"
                          },
                          {
                            "type": "null"
                          }
                        ]
                      }
                    }
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "survey": {
                "anyOf": [
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "population",
                      "method",
                      "sampleSize",
                      "representativenessNote"
                    ],
                    "properties": {
                      "population": {
                        "type": "string",
                        "minLength": 1,
                        "pattern": "\\S"
                      },
                      "method": {
                        "type": "string",
                        "minLength": 1,
                        "pattern": "\\S"
                      },
                      "sampleSize": {
                        "anyOf": [
                          {
                            "type": "integer",
                            "minimum": 1
                          },
                          {
                            "type": "null"
                          }
                        ]
                      },
                      "representativenessNote": {
                        "type": "string",
                        "minLength": 1,
                        "pattern": "\\S"
                      }
                    }
                  },
                  {
                    "type": "null"
                  }
                ]
              }
            }
          },
          "Observation": {
            "type": "object",
            "additionalProperties": false,
            "required": [
              "schemaVersion",
              "id",
              "publicationStatus",
              "supersedesId",
              "editor",
              "editedAt",
              "review",
              "publishedAt",
              "economyId",
              "indicatorId",
              "definitionId",
              "status",
              "year",
              "periodStart",
              "periodEnd",
              "periodBasis",
              "periodNote",
              "frequency",
              "unit",
              "scale",
              "priceBasis",
              "currency",
              "baseYear",
              "seasonalAdjustment",
              "annualized",
              "scopeKey",
              "geographyScope",
              "populationScope",
              "sectorScope",
              "methodologyId",
              "membershipSetId",
              "rawValue",
              "rawUnit",
              "rawScale",
              "value",
              "transformation",
              "missingReason",
              "qualityNotes",
              "uncertainty",
              "sourceRef",
              "seriesCode",
              "citationIds",
              "primaryCitationId"
            ],
            "properties": {
              "schemaVersion": {
                "const": "1.0.0"
              },
              "id": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$"
              },
              "publicationStatus": {
                "type": "string",
                "enum": [
                  "planned",
                  "draft",
                  "reviewed",
                  "published",
                  "needs_update",
                  "retired"
                ]
              },
              "supersedesId": {
                "anyOf": [
                  {
                    "type": "string",
                    "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "editor": {
                "type": "string",
                "minLength": 1,
                "pattern": "\\S"
              },
              "editedAt": {
                "type": "string",
                "format": "date"
              },
              "review": {
                "anyOf": [
                  {
                    "type": "object",
                    "additionalProperties": false,
                    "required": [
                      "reviewer",
                      "reviewedAt",
                      "evidenceNote"
                    ],
                    "properties": {
                      "reviewer": {
                        "type": "string",
                        "minLength": 1,
                        "pattern": "\\S"
                      },
                      "reviewedAt": {
                        "type": "string",
                        "format": "date"
                      },
                      "evidenceNote": {
                        "type": "string",
                        "minLength": 1,
                        "pattern": "\\S"
                      }
                    }
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "publishedAt": {
                "anyOf": [
                  {
                    "type": "string",
                    "format": "date"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "economyId": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$"
              },
              "indicatorId": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$"
              },
              "definitionId": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$"
              },
              "status": {
                "type": "string",
                "enum": [
                  "reported",
                  "estimate",
                  "forecast",
                  "illustrative"
                ]
              },
              "year": {
                "type": "integer",
                "minimum": 1,
                "maximum": 9999
              },
              "periodStart": {
                "anyOf": [
                  {
                    "type": "string",
                    "format": "date"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "periodEnd": {
                "anyOf": [
                  {
                    "type": "string",
                    "format": "date"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "periodBasis": {
                "type": "string",
                "enum": [
                  "calendar",
                  "fiscal",
                  "rolling",
                  "point_in_time",
                  "survey",
                  "other"
                ]
              },
              "periodNote": {
                "type": "string",
                "minLength": 1,
                "pattern": "\\S"
              },
              "frequency": {
                "type": "string",
                "minLength": 1,
                "pattern": "\\S"
              },
              "unit": {
                "type": "string",
                "minLength": 1,
                "pattern": "\\S"
              },
              "scale": {
                "type": "string",
                "minLength": 1,
                "pattern": "\\S"
              },
              "priceBasis": {
                "type": "string",
                "minLength": 1,
                "pattern": "\\S"
              },
              "currency": {
                "anyOf": [
                  {
                    "type": "string",
                    "minLength": 1,
                    "pattern": "\\S"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "baseYear": {
                "anyOf": [
                  {
                    "type": "integer",
                    "minimum": 1,
                    "maximum": 9999
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "seasonalAdjustment": {
                "type": "string",
                "enum": [
                  "adjusted",
                  "unadjusted",
                  "not_applicable",
                  "unknown"
                ]
              },
              "annualized": {
                "anyOf": [
                  {
                    "type": "boolean"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "scopeKey": {
                "type": "string",
                "minLength": 1,
                "pattern": "\\S"
              },
              "geographyScope": {
                "type": "string",
                "minLength": 1,
                "pattern": "\\S"
              },
              "populationScope": {
                "type": "string",
                "minLength": 1,
                "pattern": "\\S"
              },
              "sectorScope": {
                "type": "string",
                "minLength": 1,
                "pattern": "\\S"
              },
              "methodologyId": {
                "type": "string",
                "minLength": 1,
                "pattern": "\\S"
              },
              "membershipSetId": {
                "anyOf": [
                  {
                    "type": "string",
                    "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "rawValue": {
                "anyOf": [
                  {
                    "type": "number"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "rawUnit": {
                "type": "string",
                "minLength": 1,
                "pattern": "\\S"
              },
              "rawScale": {
                "type": "string",
                "minLength": 1,
                "pattern": "\\S"
              },
              "value": {
                "anyOf": [
                  {
                    "type": "number"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "transformation": {
                "type": "object",
                "additionalProperties": false,
                "required": [
                  "kind",
                  "factor",
                  "note"
                ],
                "properties": {
                  "kind": {
                    "type": "string",
                    "enum": [
                      "identity",
                      "multiply"
                    ]
                  },
                  "factor": {
                    "type": "number",
                    "exclusiveMinimum": 0
                  },
                  "note": {
                    "type": "string",
                    "minLength": 1,
                    "pattern": "\\S"
                  }
                }
              },
              "missingReason": {
                "anyOf": [
                  {
                    "type": "string",
                    "minLength": 1,
                    "pattern": "\\S"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "qualityNotes": {
                "type": "array",
                "items": {
                  "type": "string",
                  "minLength": 1,
                  "pattern": "\\S"
                },
                "minItems": 0,
                "uniqueItems": true
              },
              "uncertainty": {
                "anyOf": [
                  {
                    "type": "string",
                    "minLength": 1,
                    "pattern": "\\S"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "sourceRef": {
                "anyOf": [
                  {
                    "type": "string",
                    "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "seriesCode": {
                "anyOf": [
                  {
                    "type": "string",
                    "minLength": 1,
                    "pattern": "\\S"
                  },
                  {
                    "type": "null"
                  }
                ]
              },
              "citationIds": {
                "type": "array",
                "items": {
                  "type": "string",
                  "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$"
                },
                "minItems": 0,
                "uniqueItems": true
              },
              "primaryCitationId": {
                "anyOf": [
                  {
                    "type": "string",
                    "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$"
                  },
                  {
                    "type": "null"
                  }
                ]
              }
            }
          }
        }
      },
      "compatibility": null
    }
  ],
  "events": [
    {
      "version": "1.0.0",
      "to": "active",
      "reference": "Initial registration of the already implemented evidence v1.0.0; not a new data release or reviewer approval."
    }
  ],
  "consumers": [
    {
      "label": "版本分流與遷移演練",
      "path": "data/evidence-version-router.js",
      "test": "tests/evidence-migration.test.js"
    },
    {
      "label": "正式證據與資料讀取",
      "path": "data/evidence-contracts.js",
      "test": "tests/evidence-contracts.test.js"
    },
    {
      "label": "WDI 待覆核及 ETL",
      "path": "data/wdi-core-staging.js",
      "test": "tests/etl-pipeline.test.js"
    },
    {
      "label": "人工覆核封包及原始證據",
      "path": "data/quality-review.js",
      "test": "tests/quality-review.test.js"
    },
    {
      "label": "正式發布及交易鏈重播",
      "path": "scripts/publication/pipeline.js",
      "test": "tests/publication-pipeline.test.js"
    },
    {
      "label": "比較及統計匯出",
      "path": "data/comparison-engine.js",
      "test": "tests/comparison-engine.test.js"
    },
    {
      "label": "M12 檢索及引用",
      "path": "data/m12-retrieval.js",
      "test": "tests/m12-retrieval.test.js"
    },
    {
      "label": "血緣與元資料",
      "path": "scripts/lineage-index.js",
      "test": "tests/lineage.test.js"
    },
    {
      "label": "元資料目錄",
      "path": "scripts/metadata-catalog.js",
      "test": "tests/metadata-catalog.test.js"
    },
    {
      "label": "CSV 匯出契約",
      "path": "data/csv-export.js",
      "test": "tests/csv-export.test.js"
    }
  ],
  "references": [
    {
      "id": "wdi-import",
      "label": "WDI 擷取與原始快照",
      "kind": "code-defined / manifest",
      "authority": [
        "scripts/etl/wdi.js",
        "data/wdi-core-staging.js",
        "docs/wdi-core-import.md"
      ],
      "consumers": [
        "待覆核區",
        "ETL",
        "血緣"
      ]
    },
    {
      "id": "quality-review",
      "label": "人工覆核封包",
      "kind": "code-defined",
      "authority": [
        "data/quality-review.js",
        "scripts/review/packet.js",
        "docs/quality-review-workflow.md"
      ],
      "consumers": [
        "覆核頁",
        "GitHub 核驗",
        "正式發布"
      ]
    },
    {
      "id": "publication-ledger",
      "label": "正式發布交易鏈",
      "kind": "code-defined",
      "authority": [
        "data/publication-ledger.json",
        "scripts/publication/pipeline.js",
        "docs/publication-pipeline.md"
      ],
      "consumers": [
        "正式資料",
        "血緣",
        "治理"
      ]
    },
    {
      "id": "comparison",
      "label": "統計比較口徑與正規化",
      "kind": "code-defined",
      "authority": [
        "data/comparison-engine.js",
        "docs/comparison-engine.md"
      ],
      "consumers": [
        "M03",
        "M12",
        "正式匯出"
      ]
    },
    {
      "id": "csv-export",
      "label": "CSV 欄位與安全匯出",
      "kind": "code-defined",
      "authority": [
        "data/csv-export.js",
        "docs/csv-export.md"
      ],
      "consumers": [
        "M03",
        "M06"
      ]
    },
    {
      "id": "metadata",
      "label": "元資料目錄",
      "kind": "generated projection",
      "authority": [
        "scripts/metadata-catalog.js",
        "data/metadata-index.js",
        "docs/metadata-catalog.md"
      ],
      "consumers": [
        "元資料目錄"
      ]
    },
    {
      "id": "lineage",
      "label": "血緣索引",
      "kind": "generated projection",
      "authority": [
        "scripts/lineage-index.js",
        "data/lineage-index.js",
        "docs/lineage-provenance.md"
      ],
      "consumers": [
        "資料血緣",
        "元資料目錄"
      ]
    },
    {
      "id": "monitoring",
      "label": "監控報告",
      "kind": "code-defined",
      "authority": [
        "monitoring/rules.js",
        "docs/observability-monitoring.md"
      ],
      "consumers": [
        "監控控制台"
      ]
    }
  ],
  "limits": [
    "Only canonical evidence bundle and its four evidence record definitions are registered.",
    "Shape diagnostics cannot prove statistical semantics, cross-record rules, historical migrations or human approval.",
    "Code-defined references are inventory only; existing independent gates remain authoritative."
  ]
};
export { CONTRACT_INDEX };

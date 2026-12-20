// Generated security inventory; not a live authorization or security attestation.
const SECURITY_INDEX = {
  "schemaVersion": "1.0.0",
  "policyVersion": "security-framework-1.0.0",
  "access": [
    {
      "actor": "公開訪客",
      "authority": "無帳戶驗證",
      "scope": "所有已公開資料、正式／草稿／示範區、公開治理及監控",
      "operation": "閱讀、搜尋、下載；不能透過本應用正式發布"
    },
    {
      "actor": "本機研究／覆核工作區",
      "authority": "未驗證的瀏覽器本機狀態",
      "scope": "比較組合、學習筆記、小測、未核驗覆核草稿",
      "operation": "本機建立、匯出及清除；不得自述帳戶為核准身分"
    },
    {
      "actor": "獨立 GitHub 覆核者",
      "authority": "write / maintain / admin",
      "scope": "精確 PR head 和唯一新增覆核封包",
      "operation": "與提交者不同的真實帳戶；核驗正式候選資格，不能自行執行晉升"
    },
    {
      "actor": "發布授權者",
      "authority": "maintain / admin",
      "scope": "精確發布或回滾方案 SHA-256",
      "operation": "授權者須符合歷史／現行核驗要求；晉升時不同於覆核者，授權不等於部署"
    },
    {
      "actor": "可信 GitHub Actions",
      "authority": "明確唯讀 token；限可信主分支工作流",
      "scope": "驗證、草稿 ETL、監控、發布準備 artifact",
      "operation": "不寫入正式資料、不修改權限、不推送"
    },
    {
      "actor": "儲存庫維護者／部署者",
      "authority": "GitHub 實際儲存庫權限與保護規則",
      "scope": "正式交易鏈、來源程式、部署分支",
      "operation": "按原有獨立覆核與另行授權流程明確提交；本系統不新增帳戶或權限"
    }
  ],
  "classifications": [
    [
      "public-formal",
      "正式資料",
      "所有人可讀；原有獨立覆核及授權才可晉升"
    ],
    [
      "public-staging",
      "公開待覆核及原始快照",
      "所有人可讀；不是正式證據，絕非私人分區"
    ],
    [
      "public-review",
      "公開覆核封包",
      "只可提交可公開的證據／理由；帳戶名稱及文字可能永續公開"
    ],
    [
      "public-teaching",
      "示範／教學",
      "所有人可讀；與正式研究資料隔離"
    ],
    [
      "public-operations",
      "運營摘要及版本證明",
      "所有人可讀；不保存憑證、私人筆記或未公開作業輸出"
    ],
    [
      "public-contract",
      "資料契約及索引",
      "所有人可讀；資料可比性及引用契約"
    ],
    [
      "public-code",
      "程式、文件及測試",
      "所有人可讀；禁止真實秘密或私人記錄"
    ],
    [
      "private-never-commit",
      "機密、私有或本機專用",
      "禁止提交至公開儲存庫；移至受控私人儲存，瀏覽器未驗證本機狀態亦不作機密保存"
    ],
    [
      "unclassified",
      "未分類／不合法檔案",
      "預設拒絕；須修訂資料分類及進行人工公開審查"
    ]
  ],
  "integrity": {
    "manifestSha256": "cd123c570753a45229ad07273a9180bd58233923c9351f065e34cbe6b3435aa6",
    "total": 137,
    "bytes": 8180066,
    "groups": {
      "public-operations": {
        "count": 27,
        "bytes": 710578
      },
      "public-contract": {
        "count": 34,
        "bytes": 403775
      },
      "public-formal": {
        "count": 7,
        "bytes": 1788
      },
      "public-teaching": {
        "count": 18,
        "bytes": 1032612
      },
      "public-staging": {
        "count": 51,
        "bytes": 6031313
      }
    }
  },
  "workflows": {
    "count": 5,
    "uses": 25,
    "pins": {
      "actions/checkout": "11d5960a326750d5838078e36cf38b85af677262",
      "actions/setup-node": "49933ea5288caeca8642d1e84afbd3f7d6820020",
      "actions/upload-artifact": "ea165f8d65b6e75b540449e92b4886f43607fa02"
    }
  },
  "pages": [
    {
      "page": "index.html",
      "policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; worker-src 'none'; manifest-src 'none'"
    },
    {
      "page": "wdi-review.html",
      "policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; worker-src 'none'; manifest-src 'none'"
    },
    {
      "page": "governance.html",
      "policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; worker-src 'none'; manifest-src 'none'"
    },
    {
      "page": "monitoring.html",
      "policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' https://api.github.com; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; worker-src 'none'; manifest-src 'none'"
    },
    {
      "page": "security.html",
      "policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; worker-src 'none'; manifest-src 'none'"
    },
    {
      "page": "lineage.html",
      "policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; worker-src 'none'; manifest-src 'none'"
    },
    {
      "page": "metadata.html",
      "policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; worker-src 'none'; manifest-src 'none'"
    },
    {
      "page": "contracts.html",
      "policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; worker-src 'none'; manifest-src 'none'"
    },
    {
      "page": "migration.html",
      "policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; worker-src 'none'; manifest-src 'none'"
    },
    {
      "page": "regression.html",
      "policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; worker-src 'none'; manifest-src 'none'"
    },
    {
      "page": "configuration.html",
      "policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; worker-src 'none'; manifest-src 'none'"
    },
    {
      "page": "release.html",
      "policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; worker-src 'none'; manifest-src 'none'"
    },
    {
      "page": "recovery.html",
      "policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; worker-src 'none'; manifest-src 'none'"
    },
    {
      "page": "incidents.html",
      "policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; worker-src 'none'; manifest-src 'none'"
    },
    {
      "page": "changes.html",
      "policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; worker-src 'none'; manifest-src 'none'"
    },
    {
      "page": "services.html",
      "policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; worker-src 'none'; manifest-src 'none'"
    },
    {
      "page": "performance.html",
      "policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; worker-src 'none'; manifest-src 'none'"
    },
    {
      "page": "finops.html",
      "policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; worker-src 'none'; manifest-src 'none'"
    }
  ],
  "limits": {
    "branchProtection": "not-verified-or-changed",
    "headers": "meta-csp-only",
    "history": "append-only CI comparison",
    "credentialScan": "heuristic-current-checked-tree",
    "backup": "local-manual-tested-mechanism"
  }
};
export { SECURITY_INDEX };

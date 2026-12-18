// Trusted Node-only permission definitions. Do not use browser state as authority.
const REVIEWER_PERMISSIONS=Object.freeze(['write','maintain','admin']);
const AUTHORIZER_PERMISSIONS=Object.freeze(['maintain','admin']);
const isReviewerPermission=p=>typeof p==='string'&&REVIEWER_PERMISSIONS.includes(p);
const isAuthorizerPermission=p=>typeof p==='string'&&AUTHORIZER_PERMISSIONS.includes(p);
const ACCESS_MATRIX=Object.freeze([
 {actor:'公開訪客',authority:'無帳戶驗證',scope:'所有已公開資料、正式／草稿／示範區、公開治理及監控',operation:'閱讀、搜尋、下載；不能透過本應用正式發布'},
 {actor:'本機研究／覆核工作區',authority:'未驗證的瀏覽器本機狀態',scope:'比較組合、學習筆記、小測、未核驗覆核草稿',operation:'本機建立、匯出及清除；不得自述帳戶為核准身分'},
 {actor:'獨立 GitHub 覆核者',authority:REVIEWER_PERMISSIONS.join(' / '),scope:'精確 PR head 和唯一新增覆核封包',operation:'與提交者不同的真實帳戶；核驗正式候選資格，不能自行執行晉升'},
 {actor:'發布授權者',authority:AUTHORIZER_PERMISSIONS.join(' / '),scope:'精確發布或回滾方案 SHA-256',operation:'授權者須符合歷史／現行核驗要求；晉升時不同於覆核者，授權不等於部署'},
 {actor:'可信 GitHub Actions',authority:'明確唯讀 token；限可信主分支工作流',scope:'驗證、草稿 ETL、監控、發布準備 artifact',operation:'不寫入正式資料、不修改權限、不推送'},
 {actor:'儲存庫維護者／部署者',authority:'GitHub 實際儲存庫權限與保護規則',scope:'正式交易鏈、來源程式、部署分支',operation:'按原有獨立覆核與另行授權流程明確提交；本系統不新增帳戶或權限'}
]);
module.exports={REVIEWER_PERMISSIONS,AUTHORIZER_PERMISSIONS,isReviewerPermission,isAuthorizerPermission,ACCESS_MATRIX};

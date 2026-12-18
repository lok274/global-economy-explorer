import { isFeatureEnabled } from "../core/configuration.js";
import { isIllustrativeWorkspace } from "./data-access.js";
import { researchRepository } from "../../data/repository.js";
import { showToast } from "../components/common.js";
import { formatMetricValue } from "../core/format.js";
import { state } from "../core/state.js";
import { comparisonStatusLabel } from "../components/comparison-display.js";
import { getCurrentComparison, getEconomyById } from "./comparison.js";
import { COMPARISON_DATA_MODES } from "../../data/comparison-engine.js";
import { evidenceLocatorText } from "../../data/evidence-contracts.js";
import { M12_ROLES, m12Citations, m12ClaimFrame, m12ReportClaims } from "../../data/m12-retrieval.js";

/* M12 Markdown report, exact evidence index and download; uses M03 and publication projection. */
function buildM12MarkdownReport() {
  const ids = state.compareIds;
  const ecs = ids.map(id=>isIllustrativeWorkspace()?researchRepository.teaching.getById('ECONOMIES',id,'illustrative'):getEconomyById(id)).filter(Boolean);
  const ind = researchRepository.catalog.indicatorMap()[state.compareIndicator] || researchRepository.catalog.indicatorMap().gdp_growth;
  const aligned = getCurrentComparison();
  const publishedClaims=m12ReportClaims(ids,state.compareDataMode,state.reportTheme,aligned);
  const pub=researchRepository.evidence.publication();
  const reportRefs=isIllustrativeWorkspace()?[]:aligned.rows.flatMap(r=>{
    const o=researchRepository.evidence.getObservation(state.compareDataMode,r.observationId);
    return o?m12Citations(o,'observation',pub)||[]:[];
  });
  const claimRefs=publishedClaims.flatMap(c=>m12Citations(c,'claim',pub)||[]);
  const themeLabel = state.reportTheme === 'institutions' ? '制度比較（M09 教育・醫療・住屋）' : state.reportTheme === 'future_aging' ? '高齡化、長照與未來轉型（D07 / D12 / M04）' : '宏觀結構與全球價值鏈（D06 / M03 / M04）';
  const lines = [
    `# ${isIllustrativeWorkspace()?'教學示範／非正式':state.compareDataMode==='reported'?'正式資料查閱／缺口':COMPARISON_DATA_MODES[state.compareDataMode]+'／缺口'}研究報告草稿`,
    `- **研究主題**：${themeLabel}`,
    `- **比較對象**：${ecs.map(e => `${e.name} (${e.id} · ${e.entityTypeLabel})`).join('、')}`,
    `- **生成日期**：${new Date().toISOString().slice(0, 10)}（離線平台報告輔助，保留來源與缺失標註）`,
    ``,
    `## 1. 量化對照摘要（${ind.name}，單位：${ind.unit}）`,
    `- **資料狀態**：${COMPARISON_DATA_MODES[aligned.dataMode]}；輸出類型：${aligned.exportKind}；排名：${aligned.rankingAllowed?'僅限所選樣本':'停用'}`,
    `- **口徑與價格基準**：${ind.priceBasis}`,
    `- **年份對齊規則**：${aligned.ruleText}`,
    ...aligned.rows.map(r => `  - ${r.economy.name}（${r.periodLabel}）：**${r.value === null ? '缺失 (null)' : formatMetricValue(r.value, ind)}**〔${comparisonStatusLabel(r.status)}〕${r.sourceId?'；來源 '+(r.sourceRef||r.sourceId)+' '+r.seriesCode+' '+r.sourceVersion+' '+r.sourceUrl+(r.observationId?'；觀測 '+r.observationId+'；引證 '+r.citationIds.join('、')+' '+r.citationLocator+'；擷取 '+r.retrievedAt:''):r.targetSourceId?'；候選來源 '+r.targetSourceId+'（非觀測來源）':''}${r.missingReason ? `（原因：${r.missingReason}）` : ''}`),
    ``,
    `## 2. 跨學科重點發現與制度口徑`,
    ...(isIllustrativeWorkspace()?ecs.map(e => {
      const modId = state.reportTheme === 'institutions' ? 'D10' : state.reportTheme === 'future_aging' ? 'D12' : 'D06';
      const mod = e.modules[modId];
      return `### ${e.name}（${modId}）
- **核心提問**：${mod?.question || ''}
- **機制與規定**：${mod?.overview || ''}
- **限制提醒**：${mod?.cannotExplain || ''}`;
    }):publishedClaims.length?publishedClaims.map(c=>m12ClaimReportMarkdown(c,pub)):['未有符合所選主題、經濟體及比較期間的已發布 Claim；不引用教學草稿。']),
    ``,
    `## 3. 方法論假設與比較邊界`,
    ...aligned.warnings.map(w=>'- '+w),
    isIllustrativeWorkspace()?'- 聚合：禁止直接加總選取對象。其他文字為尚待逐項覆核的研究草稿，非本次量化觀測證據。':'- 聚合：禁止直接加總選取對象。僅包含所選狀態的觀測及缺口。',
    `- 本報告草稿依據 [agent.md] 規範自動保留缺失原因與示範標註，正式引用前請核對下方官方原始來源。`,
    ``,
    `## 4. 精確引證索引（只列本報告實際使用的 Citation）`,
    ...([...new Map([...reportRefs,...claimRefs].map(x=>[x.citation.id,x])).values()].map(m12ReferenceMarkdown)),
    ...(!reportRefs.length&&!claimRefs.length?['- 未有已發布引證；候選目錄不作證據。']:[]),
    '',
    '## 5. 候選研究來源（非本報告引證）',
    `- [${ind.sourceId}] ${researchRepository.catalog.sourceDirectory()[ind.sourceId]?.org||''} — ${researchRepository.catalog.sourceDirectory()[ind.sourceId]?.url||''}`
  ];
  return lines.join('\n');
}

function downloadM12Report() {
  if(!isFeatureEnabled("m12ReportDownload")){showToast("目前設定已暫停研究報告下載。");return false;}
  const md = buildM12MarkdownReport();
  if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && URL.createObjectURL) {
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gese_${getCurrentComparison().exportKind}_research_report_${state.compareIds.join('_')}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
  showToast('已匯出附來源、年份與缺失標註的 Markdown 研究報告草稿。');
  return md;
}

function m12ReferenceMarkdown({citation:c,source:s,url,exactLink}){
  return '- ['+c.id+'] '+(M12_ROLES[c.role]||c.role)+' · '+c.target.kind+' '+c.target.id+' · ['+s.id+'] '+s.publisher+' — '+s.title+' · 版本 '+s.version+' · 發布 '+(s.releaseDate||('未指定：'+s.releaseDateReason))+' · 擷取 '+s.retrievedAt+' · '+evidenceLocatorText(c)+' · '+(exactLink?'定位連結':'原始文件（按定位欄查找）')+'：'+url+'；'+c.evidenceNote+'；限制：'+c.limitation;
}
function m12ClaimReportMarkdown(c,pub){
  const f=m12ClaimFrame(c,pub);
  if(!f)return '未有合資格引證，不納入主張。';
  return ['### '+f.id+' · '+researchRepository.catalog.claimTypes()[f.claimType].label,f.text,'- 範圍：'+f.scope+'；期間：'+f.period,...f.details.map(t=>'- '+t),'- 限制：'+f.limitations.join('；'),...f.citations.map(m12ReferenceMarkdown)].join('\n');
}

export { buildM12MarkdownReport, downloadM12Report };

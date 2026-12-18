# ES Module 直接依賴圖

由實際 import 宣告生成；主站與 WDI 入口分開。

- 主站：55 個 ESM；另有 1 個獨立 prepaint classic script。
- WDI 覆核：10 個 ESM（其中多個與主站共用純資料契約）。
- 循環依賴：0（遍歷驗證）。

| 模組 | 直接依賴 |
| --- | --- |
| `app/components/charts.js` | `app/core/format.js`、`data/catalog.js` |
| `app/components/common.js` | `app/components/inspector-focus.js`、`app/core/action-markup.js`、`app/core/format.js`、`app/core/state.js`、`data/catalog.js` |
| `app/components/inspector-focus.js` | 無 |
| `app/core/action-markup.js` | `app/core/format.js` |
| `app/core/actions.js` | `app/components/common.js`、`app/core/router.js`、`app/core/state.js`、`app/core/storage.js`、`app/features/compare/data.js`、`app/features/compare/history.js`、`app/features/compare/institutions.js`、`app/features/compare/workspace.js`、`app/features/explore.js`、`app/features/learn.js`、`app/features/profile/index.js`、`app/features/research/assistant.js`、`app/features/research/causal-graph.js`、`app/features/research/scenario.js`、`app/features/research/stories.js`、`app/services/research-report.js`、`coverage-matrix.js` |
| `app/core/bootstrap.js` | `app/components/common.js`、`app/core/actions.js`、`app/core/router.js`、`app/core/state.js`、`app/core/storage.js`、`app/core/theme.js`、`app/core/view-registry.js` |
| `app/core/events.js` | `app/core/router.js`、`app/core/state.js` |
| `app/core/format.js` | 無 |
| `app/core/router.js` | `app/components/common.js`、`app/core/state.js`、`app/services/comparison.js`、`data/comparison-engine.js`、`data/observation-repository.js` |
| `app/core/state.js` | 無 |
| `app/core/storage.js` | `app/components/common.js`、`app/core/router.js`、`app/core/state.js`、`app/services/saved-comparison.js` |
| `app/core/theme.js` | 無 |
| `app/core/view-registry.js` | `app/core/router.js`、`app/features/compare/data.js`、`app/features/compare/index.js`、`app/features/explore.js`、`app/features/learn.js`、`app/features/profile/index.js`、`app/features/research/assistant.js`、`app/features/research/index.js`、`app/features/research/scenario.js`、`coverage-matrix.js` |
| `app/features/compare/data.js` | `app/components/charts.js`、`app/components/common.js`、`app/core/action-markup.js`、`app/core/format.js`、`app/core/router.js`、`app/core/state.js`、`app/features/compare/workspace.js`、`app/services/comparison.js`、`app/services/saved-comparison.js`、`data/catalog.js`、`data/comparison-engine.js`、`data/csv-export.js`、`data/evidence-contracts.js`、`data/illustrative-profiles.js`、`data/observation-repository.js` |
| `app/features/compare/history.js` | `app/components/common.js`、`app/core/action-markup.js`、`app/core/format.js`、`app/core/router.js`、`app/core/state.js`、`app/services/comparison.js`、`data/illustrative-profiles.js`、`data/illustrative-research.js` |
| `app/features/compare/index.js` | `app/components/common.js`、`app/core/action-markup.js`、`app/core/state.js`、`app/features/compare/data.js`、`app/features/compare/history.js`、`app/features/compare/institutions.js`、`data/observation-repository.js` |
| `app/features/compare/institution-model.js` | `app/core/format.js`、`app/core/state.js`、`data/illustrative-research.js` |
| `app/features/compare/institution-visuals.js` | `app/core/action-markup.js`、`app/core/format.js`、`app/features/compare/institution-model.js` |
| `app/features/compare/institutions.js` | `app/components/common.js`、`app/core/action-markup.js`、`app/core/format.js`、`app/core/router.js`、`app/core/state.js`、`app/features/compare/institution-model.js`、`app/features/compare/institution-visuals.js`、`app/services/comparison.js`、`data/illustrative-research.js`、`data/observation-repository.js` |
| `app/features/compare/workspace.js` | `app/components/common.js`、`app/core/router.js`、`app/core/state.js`、`app/core/storage.js`、`app/services/saved-comparison.js` |
| `app/features/explore.js` | `app/core/action-markup.js`、`app/core/events.js`、`app/core/format.js`、`app/core/router.js`、`app/core/state.js`、`app/features/compare/data.js`、`data/catalog.js`、`data/observation-repository.js` |
| `app/features/learn.js` | `app/components/common.js`、`app/core/action-markup.js`、`app/core/events.js`、`app/core/format.js`、`app/core/router.js`、`app/core/state.js`、`app/core/storage.js`、`coverage-matrix.js`、`data/catalog.js`、`data/evidence-ui.js`、`data/illustrative-research.js`、`data/observation-repository.js`、`data/research-progress.js` |
| `app/features/profile/index.js` | `app/components/common.js`、`app/core/action-markup.js`、`app/core/format.js`、`app/core/router.js`、`app/core/state.js`、`app/features/compare/data.js`、`app/features/profile/panels-economic-demography.js`、`app/features/profile/panels-future-capabilities.js`、`app/features/profile/panels-living-finance-tax.js`、`app/features/profile/panels-resilience-institutions.js`、`app/services/comparison.js`、`data/catalog.js`、`data/comparison-engine.js`、`data/evidence-ui.js`、`data/illustrative-profiles.js`、`data/observation-repository.js`、`data/research-progress.js` |
| `app/features/profile/panels-economic-demography.js` | `app/components/charts.js`、`app/components/common.js`、`app/core/action-markup.js`、`app/core/format.js`、`app/core/state.js`、`data/catalog.js`、`data/illustrative-profiles.js` |
| `app/features/profile/panels-future-capabilities.js` | `app/core/action-markup.js`、`app/core/format.js`、`data/illustrative-profiles.js` |
| `app/features/profile/panels-living-finance-tax.js` | `app/components/common.js`、`app/core/action-markup.js`、`app/core/format.js`、`data/illustrative-profiles.js` |
| `app/features/profile/panels-resilience-institutions.js` | `app/core/action-markup.js`、`app/core/format.js`、`data/illustrative-profiles.js` |
| `app/features/research/assistant.js` | `app/components/common.js`、`app/core/action-markup.js`、`app/core/events.js`、`app/core/format.js`、`app/core/router.js`、`app/core/state.js`、`app/services/research-report.js`、`data/catalog.js`、`data/comparison-engine.js`、`data/evidence-contracts.js`、`data/m12-retrieval.js`、`data/observation-repository.js`、`data/ui-presets.js` |
| `app/features/research/causal-graph.js` | `app/components/common.js`、`app/core/action-markup.js`、`app/core/format.js`、`app/core/router.js`、`app/core/state.js`、`app/services/comparison.js`、`data/illustrative-research.js` |
| `app/features/research/index.js` | `app/components/common.js`、`app/core/action-markup.js`、`app/core/state.js`、`app/features/research/assistant.js`、`app/features/research/causal-graph.js`、`app/features/research/resident-issues.js`、`app/features/research/scenario.js`、`app/features/research/stories.js`、`data/observation-repository.js` |
| `app/features/research/resident-issues.js` | `app/components/common.js`、`app/core/action-markup.js`、`app/core/format.js`、`app/core/state.js`、`app/services/comparison.js`、`data/illustrative-research.js` |
| `app/features/research/scenario.js` | `app/components/common.js`、`app/core/action-markup.js`、`app/core/format.js`、`app/core/router.js`、`app/core/state.js`、`data/illustrative-research.js` |
| `app/features/research/stories.js` | `app/components/common.js`、`app/core/action-markup.js`、`app/core/format.js`、`app/core/router.js`、`app/core/state.js`、`app/features/compare/institutions.js`、`app/features/research/story-visuals.js`、`app/services/comparison.js`、`data/illustrative-research.js`、`data/observation-repository.js` |
| `app/features/research/story-visuals.js` | `app/components/common.js`、`app/core/action-markup.js`、`app/core/format.js`、`app/core/state.js`、`data/ui-presets.js` |
| `app/services/comparison.js` | `app/core/state.js`、`data/catalog.js`、`data/comparison-engine.js`、`data/evidence-contracts.js`、`data/observation-repository.js` |
| `app/services/research-report.js` | `app/components/common.js`、`app/core/format.js`、`app/core/state.js`、`app/features/compare/data.js`、`app/services/comparison.js`、`data/catalog.js`、`data/comparison-engine.js`、`data/evidence-contracts.js`、`data/m12-retrieval.js`、`data/observation-repository.js` |
| `app/services/saved-comparison.js` | `data/catalog.js`、`data/comparison-engine.js`、`data/illustrative-profiles.js` |
| `coverage-matrix.js` | `app/components/common.js`、`app/components/inspector-focus.js`、`app/core/action-markup.js`、`app/core/format.js`、`app/core/router.js`、`app/core/state.js`、`app/features/profile/index.js`、`data/catalog.js`、`data/csv-export.js`、`data/illustrative-profiles.js`、`data/research-coverage.js`、`data/research-progress.js` |
| `data/acceptance-release.js` | 無 |
| `data/acceptance-reviews.js` | 無 |
| `data/catalog.js` | 無 |
| `data/comparison-engine.js` | 無 |
| `data/csv-export.js` | `data/acceptance-release.js`、`data/comparison-engine.js` |
| `data/evidence-contracts.js` | `data/catalog.js`、`data/comparison-engine.js`、`data/evidence-registry.js`、`data/official-observations.js`、`data/research-angles.js` |
| `data/evidence-registry.js` | 無 |
| `data/evidence-ui.js` | `app/components/common.js`、`app/core/format.js`、`data/catalog.js`、`data/evidence-contracts.js` |
| `data/illustrative-profiles.js` | `data/catalog.js` |
| `data/illustrative-research.js` | 無 |
| `data/m12-retrieval.js` | `app/core/state.js`、`data/catalog.js`、`data/comparison-engine.js`、`data/evidence-contracts.js`、`data/illustrative-research.js`、`data/observation-repository.js`、`data/research-angles.js` |
| `data/observation-repository.js` | `app/core/state.js`、`data/catalog.js`、`data/comparison-engine.js`、`data/evidence-contracts.js`、`data/evidence-registry.js`、`data/illustrative-profiles.js`、`data/official-observations.js` |
| `data/official-observations.js` | 無 |
| `data/research-angles.js` | 無 |
| `data/research-coverage.js` | `data/catalog.js`、`data/csv-export.js`、`data/illustrative-profiles.js`、`data/illustrative-research.js`、`data/research-angles.js` |
| `data/research-progress.js` | `app/core/action-markup.js`、`app/core/format.js`、`app/services/comparison.js`、`data/acceptance-release.js`、`data/acceptance-reviews.js`、`data/catalog.js`、`data/comparison-engine.js`、`data/csv-export.js`、`data/evidence-contracts.js`、`data/illustrative-profiles.js`、`data/illustrative-research.js`、`data/research-coverage.js`、`data/ui-presets.js` |
| `data/ui-presets.js` | 無 |
| `data/wdi-core-staging.js` | `data/csv-export.js` |
| `wdi-review.js` | `data/csv-export.js`、`data/evidence-contracts.js`、`data/wdi-core-staging.js` |

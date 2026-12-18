# ES Module 直接依賴圖

由實際 static import 與 literal dynamic import 生成；主站與 WDI 入口分開。

- 主站完整可達：71 個 ESM；另有 1 個獨立 prepaint classic script。
- 正式 Explore 冷啟動：33 個 ESM，246401 原始 JS bytes（完整可達 1703441 bytes；不等同實測網絡量）。
- WDI 覆核：13 個 ESM；無教學或正式發布登記冊依賴。
- 每個靜態閉包循環依賴：0。動態回接由 loader / router 管理。

| 模組 | 靜態依賴 | 動態入口 |
| --- | --- | --- |
| `app/components/charts.js` | `data/repository.js`、`app/core/format.js` | 無 |
| `app/components/common.js` | `data/repository.js`、`app/components/inspector-focus.js`、`app/core/action-markup.js`、`app/core/format.js`、`app/core/state.js` | 無 |
| `app/components/comparison-display.js` | `app/core/action-markup.js`、`app/core/format.js` | 無 |
| `app/components/inspector-focus.js` | 無 | 無 |
| `app/core/action-markup.js` | `app/core/format.js` | 無 |
| `app/core/actions.js` | `app/core/feature-loader.js`、`app/components/common.js`、`app/core/router.js`、`app/core/state.js`、`app/core/state-contract.js`、`app/core/storage.js` | 無 |
| `app/core/bootstrap.js` | `app/components/common.js`、`app/core/actions.js`、`app/core/router.js`、`app/core/state.js`、`app/core/storage.js`、`app/core/theme.js`、`app/core/view-registry.js` | 無 |
| `app/core/events.js` | `app/core/router.js`、`app/core/state.js` | 無 |
| `app/core/feature-loader.js` | `data/repositories/lazy-resource.js` | `app/features/explore.js`、`app/features/profile/index.js`、`app/features/compare/index.js`、`app/features/compare/data.js`、`app/features/compare/history.js`、`app/features/compare/institutions.js`、`app/features/compare/workspace.js`、`app/features/research/index.js`、`app/features/research/assistant.js`、`app/features/research/causal-graph.js`、`app/features/research/resident-issues.js`、`app/features/research/scenario.js`、`app/features/research/stories.js`、`app/services/research-report.js`、`app/features/learn.js`、`coverage-matrix.js` |
| `app/core/format.js` | 無 | 無 |
| `app/core/router.js` | `app/services/data-access.js`、`app/components/common.js`、`app/core/state.js`、`app/core/state-contract.js`、`data/repository.js`、`data/comparison-engine.js` | 無 |
| `app/core/state-contract.js` | `data/repository.js`、`data/comparison-engine.js`、`app/services/saved-comparison.js`、`app/core/state-store.js` | 無 |
| `app/core/state-store.js` | 無 | 無 |
| `app/core/state.js` | `app/core/state-store.js`、`app/core/state-contract.js` | 無 |
| `app/core/storage.js` | `app/components/common.js`、`app/core/router.js`、`app/core/state.js`、`app/services/saved-comparison.js` | 無 |
| `app/core/theme.js` | `app/core/state.js` | 無 |
| `app/core/view-registry.js` | `app/core/router.js`、`app/core/feature-loader.js`、`data/repositories/teaching.js` | 無 |
| `app/features/compare/data.js` | `app/components/comparison-display.js`、`app/services/data-access.js`、`data/repository.js`、`app/components/charts.js`、`app/components/common.js`、`app/core/action-markup.js`、`app/core/format.js`、`app/core/router.js`、`app/core/state.js`、`app/features/compare/workspace.js`、`app/services/comparison.js`、`app/services/saved-comparison.js`、`data/comparison-engine.js`、`data/csv-export.js` | 無 |
| `app/features/compare/history.js` | `app/services/data-access.js`、`data/repository.js`、`app/components/common.js`、`app/core/action-markup.js`、`app/core/format.js`、`app/core/router.js`、`app/core/state.js`、`app/services/comparison.js` | 無 |
| `app/features/compare/index.js` | `app/core/feature-loader.js`、`app/services/data-access.js`、`app/components/common.js`、`app/core/action-markup.js`、`app/core/state.js` | 無 |
| `app/features/compare/institution-model.js` | `app/services/data-access.js`、`app/core/format.js`、`app/core/state.js` | 無 |
| `app/features/compare/institution-visuals.js` | `app/core/action-markup.js`、`app/core/format.js`、`app/features/compare/institution-model.js` | 無 |
| `app/features/compare/institutions.js` | `app/services/data-access.js`、`app/components/common.js`、`app/core/action-markup.js`、`app/core/format.js`、`app/core/router.js`、`app/core/state.js`、`app/features/compare/institution-model.js`、`app/features/compare/institution-visuals.js`、`app/services/comparison.js` | 無 |
| `app/features/compare/workspace.js` | `app/components/common.js`、`app/core/router.js`、`app/core/state.js`、`app/core/storage.js`、`app/services/saved-comparison.js` | 無 |
| `app/features/explore.js` | `app/services/data-access.js`、`data/repository.js`、`app/core/action-markup.js`、`app/core/events.js`、`app/core/format.js`、`app/core/router.js`、`app/core/state.js`、`app/components/comparison-display.js` | 無 |
| `app/features/learn.js` | `app/services/data-access.js`、`data/repository.js`、`app/components/common.js`、`app/core/action-markup.js`、`app/core/events.js`、`app/core/format.js`、`app/core/router.js`、`app/core/state.js`、`app/core/storage.js`、`app/core/feature-loader.js`、`data/evidence-ui.js`、`data/research-progress.js` | 無 |
| `app/features/profile/index.js` | `app/services/data-access.js`、`data/repository.js`、`app/components/common.js`、`app/core/action-markup.js`、`app/core/format.js`、`app/core/router.js`、`app/core/state.js`、`app/components/comparison-display.js`、`app/features/profile/panels-economic-demography.js`、`app/features/profile/panels-future-capabilities.js`、`app/features/profile/panels-living-finance-tax.js`、`app/features/profile/panels-resilience-institutions.js`、`app/services/comparison.js`、`data/comparison-engine.js`、`data/evidence-ui.js`、`data/research-progress.js` | 無 |
| `app/features/profile/panels-economic-demography.js` | `app/services/data-access.js`、`data/repository.js`、`app/components/charts.js`、`app/components/common.js`、`app/core/action-markup.js`、`app/core/format.js`、`app/core/state.js` | 無 |
| `app/features/profile/panels-future-capabilities.js` | `app/services/data-access.js`、`app/core/action-markup.js`、`app/core/format.js` | 無 |
| `app/features/profile/panels-living-finance-tax.js` | `app/services/data-access.js`、`app/components/common.js`、`app/core/action-markup.js`、`app/core/format.js` | 無 |
| `app/features/profile/panels-resilience-institutions.js` | `app/services/data-access.js`、`app/core/action-markup.js`、`app/core/format.js` | 無 |
| `app/features/research/assistant.js` | `app/services/data-access.js`、`data/repository.js`、`app/components/common.js`、`app/core/action-markup.js`、`app/core/events.js`、`app/core/format.js`、`app/core/router.js`、`app/core/state.js`、`app/services/research-report.js`、`data/comparison-engine.js`、`data/evidence-contracts.js`、`data/m12-retrieval.js` | 無 |
| `app/features/research/causal-graph.js` | `app/services/data-access.js`、`app/components/common.js`、`app/core/action-markup.js`、`app/core/format.js`、`app/core/router.js`、`app/core/state.js`、`app/services/comparison.js` | 無 |
| `app/features/research/index.js` | `app/core/feature-loader.js`、`app/services/data-access.js`、`app/components/common.js`、`app/core/action-markup.js`、`app/core/state.js` | 無 |
| `app/features/research/resident-issues.js` | `app/services/data-access.js`、`app/components/common.js`、`app/core/action-markup.js`、`app/core/format.js`、`app/core/state.js`、`app/services/comparison.js` | 無 |
| `app/features/research/scenario.js` | `app/services/data-access.js`、`app/components/common.js`、`app/core/action-markup.js`、`app/core/format.js`、`app/core/router.js`、`app/core/state.js` | 無 |
| `app/features/research/stories.js` | `app/services/data-access.js`、`app/components/common.js`、`app/core/action-markup.js`、`app/core/format.js`、`app/core/router.js`、`app/core/state.js`、`app/features/compare/institutions.js`、`app/features/research/story-visuals.js`、`app/services/comparison.js` | 無 |
| `app/features/research/story-visuals.js` | `app/services/data-access.js`、`app/components/common.js`、`app/core/action-markup.js`、`app/core/format.js`、`app/core/state.js` | 無 |
| `app/services/comparison.js` | `app/services/data-access.js`、`data/repository.js`、`app/core/state.js`、`data/comparison-engine.js` | 無 |
| `app/services/data-access.js` | `app/core/state.js`、`data/repository.js` | 無 |
| `app/services/research-report.js` | `app/services/data-access.js`、`data/repository.js`、`app/components/common.js`、`app/core/format.js`、`app/core/state.js`、`app/components/comparison-display.js`、`app/services/comparison.js`、`data/comparison-engine.js`、`data/evidence-contracts.js`、`data/m12-retrieval.js` | 無 |
| `app/services/saved-comparison.js` | `data/repository.js`、`data/comparison-engine.js` | 無 |
| `coverage-matrix.js` | `data/repository.js`、`app/components/common.js`、`app/components/inspector-focus.js`、`app/core/action-markup.js`、`app/core/format.js`、`app/core/router.js`、`app/core/state.js`、`data/csv-export.js`、`data/research-coverage.js`、`data/research-progress.js` | 無 |
| `data/acceptance-release.js` | 無 | 無 |
| `data/acceptance-reviews.js` | 無 | 無 |
| `data/catalog.js` | 無 | 無 |
| `data/comparison-engine.js` | 無 | 無 |
| `data/csv-export.js` | `data/acceptance-release.js`、`data/comparison-engine.js` | 無 |
| `data/evidence-contracts.js` | `data/repositories/catalog.js`、`data/comparison-engine.js` | 無 |
| `data/evidence-registry.js` | 無 | 無 |
| `data/evidence-ui.js` | `data/repository.js`、`app/components/common.js`、`app/core/format.js`、`data/evidence-contracts.js` | 無 |
| `data/illustrative-profiles.js` | `data/catalog.js` | 無 |
| `data/illustrative-research.js` | 無 | 無 |
| `data/m12-retrieval.js` | `data/repository.js`、`data/comparison-engine.js`、`data/evidence-contracts.js` | 無 |
| `data/observation-repository.js` | `data/comparison-engine.js`、`data/evidence-contracts.js`、`data/repositories/catalog.js`、`data/repositories/evidence.js`、`data/repositories/teaching.js`、`data/repositories/readonly.js` | 無 |
| `data/official-observations.js` | 無 | 無 |
| `data/providers/static-catalog.js` | `data/catalog.js`、`data/research-angles.js` | 無 |
| `data/providers/static-evidence.js` | `data/evidence-registry.js`、`data/official-observations.js` | 無 |
| `data/providers/static-teaching-profiles.js` | `data/illustrative-profiles.js` | 無 |
| `data/providers/static-teaching-research.js` | `data/illustrative-research.js` | 無 |
| `data/providers/static-teaching.js` | `data/ui-presets.js` | 無 |
| `data/providers/wdi-staging.js` | 無 | 無 |
| `data/repositories/catalog.js` | `data/providers/static-catalog.js`、`data/repositories/readonly.js` | 無 |
| `data/repositories/evidence.js` | `data/providers/static-evidence.js`、`data/evidence-contracts.js`、`data/repositories/readonly.js` | 無 |
| `data/repositories/lazy-resource.js` | 無 | 無 |
| `data/repositories/readonly.js` | 無 | 無 |
| `data/repositories/staging.js` | `data/evidence-contracts.js`、`data/providers/wdi-staging.js`、`data/wdi-core-staging.js`、`data/repositories/readonly.js` | 無 |
| `data/repositories/teaching.js` | `data/providers/static-teaching.js`、`data/repositories/lazy-resource.js`、`data/repositories/readonly.js` | `data/providers/static-teaching-profiles.js`、`data/providers/static-teaching-research.js` |
| `data/repository.js` | `data/repositories/catalog.js`、`data/repositories/teaching.js`、`data/repositories/evidence.js`、`data/observation-repository.js` | 無 |
| `data/research-angles.js` | 無 | 無 |
| `data/research-coverage.js` | `data/repositories/teaching.js`、`data/repository.js`、`data/csv-export.js` | 無 |
| `data/research-progress.js` | `data/repositories/teaching.js`、`data/repository.js`、`app/core/action-markup.js`、`app/core/format.js`、`app/services/comparison.js`、`data/acceptance-release.js`、`data/acceptance-reviews.js`、`data/comparison-engine.js`、`data/csv-export.js`、`data/research-coverage.js` | 無 |
| `data/ui-presets.js` | 無 | 無 |
| `data/wdi-core-staging.js` | `data/csv-export.js` | 無 |
| `wdi-review.js` | `data/csv-export.js`、`data/repositories/staging.js`、`data/wdi-core-staging.js` | 無 |

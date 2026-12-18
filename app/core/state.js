/* Single application state; defaults and existing localStorage compatibility are unchanged. */
const state = {
  view: 'explore', // 'explore' | 'profile' | 'compare' | 'research' | 'learn'
  // M01 Explore filters
  searchQuery: '',
  regionFilter: 'all',
  incomeFilter: 'all',
  entityTypeFilter: 'all',
  showMobileFilters: false,
  // M02 Economy Profile
  activeEconomyId: 'HKG',
  activeModuleId: 'D01',
  activePerspectiveId: 'default',
  profileChartTableMode: false,
  profileTrendIndicator: 'gdp_growth',
  // M03 & M09 Compare
  compareSubTab: 'data', // 'data' | 'institution'
  compareIds: ['HKG', 'SGP', 'DEU'],
  compareIndicator: 'gdp_growth',
  compareYearMode: 'common', // 'common' | 'manual' | 'latest'
  compareDataMode: 'reported', // explicit illustrative / estimate / forecast opt-ins
  compareManualYear: 2023, // Applied year; edits require explicit submit.
  compareViewMode: 'chart', // 'chart' | 'table'
  institutionTopic: 'education', // 'education' | 'healthcare' | 'housing'
  institutionIds: ['HKG', 'SGP', 'DEU', 'JPN'], // 2–4 selectable jurisdictions in M09
  institutionDimFilter: 'all', // 'all' | 'design' | 'eligibility' | 'operation' | 'outcomes'
  institutionSubSelections: {}, // { 'topicId:entityKey': 'subId' }
  timelineIds: ['HKG', 'SGP', 'CHN', 'JPN'],
  timelineEra: 'all', // 'all' | 'pre1945' | '1945_1979' | '1980_1999' | '2000_plus'
  timelineCategory: 'all',
  timelineViewMode: 'timeline', // 'timeline' | 'network'
  networkLayerId: 'trade', // 'trade' | 'diplomacy' | 'migration' | 'education_culture'
  activeGlobalIssueId: 'issue_aging',
  savedComparisons: [],
  workspaceStorageError: '',
  studyNotes: '',
  m12Query: '為何出口總額不等於本地賺到的收入？',
  m12SubMode: 'qa', // 'qa' | 'report' | 'teacher'
  reportTheme: 'macro_gvc', // 'macro_gvc' | 'institutions' | 'future_aging'
  teacherTaskTitle: '比較香港與德國在高齡化下的醫療與長照責任分工',
  teacherTaskPrompt: '請比較香港「稅收安全網＋恆常化社區券」與德國「SGB XI 長照社保」在融資來源、家庭無酬照顧與輪候體驗上的差異。',
  teacherTaskPerspective: 'sociologist',
  teacherTaskEconomies: ['HKG', 'DEU', 'JPN'],
  institutionLayout: 'table', // 'table' | 'cards'
  showPlannedInstTopics: false,
  // M04 / M07 / M11-A / M05 Research & Lab
  labSubTab: 'stories', // 'stories' | 'graph' | 'resident' | 'scenario'
  activeStoryId: 'smartphone_gvc',
  activeStoryStep: 0,
  activeStoryRole: 0,
  smartphoneAccountingView: 'tiva', // 'tiva' | 'gross'
  activeGraphId: 'aging',
  selectedGraphItem: { kind: 'node', id: 'aging' },
  residentEconomyId: 'HKG',
  residentRoleId: 'family',
  scenarioId: 'energy_shock',
  scenarioHorizon: 'medium',
  scenarioIntensity: 2, // 1 溫和, 2 顯著, 3 劇烈
  // M06 Learn
  learnSubTab: 'glossary', // 'glossary' | 'quiz' | 'sources' | 'coverage'
  glossaryQuery: '',
  quizAnswers: {},
  coverageFilters: { query: '', economy: 'all', group: 'all', discipline: 'all', module: 'all', phase: 'all', status: 'all' },
  coveragePage: 1,
  coveragePageSize: 20
};

export { state };

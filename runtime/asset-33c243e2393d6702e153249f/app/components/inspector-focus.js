/* Restore focus after leaving an inspector opened from the coverage matrix. */
let coverageReturnFocusId = null;
function rememberCoverageFocus() {
  const active=document.activeElement;
  if(active && !active.closest('#inspector-backdrop') && active.id) coverageReturnFocusId=active.id;
}
function restoreCoverageFocus() {
  if(coverageReturnFocusId) { const el=document.getElementById(coverageReturnFocusId); coverageReturnFocusId=null; el?.focus({preventScroll:true}); }
}

export { rememberCoverageFocus, restoreCoverageFocus };

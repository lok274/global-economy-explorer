/* Shared display formatting and HTML escaping. */
// Chart tables format many consecutive points at the same precision.
let formatter, precision;
function formatMetricValue(val, indicator) {
  if (typeof val !== 'number' || !Number.isFinite(val)) return '缺失 (null)';
  if (!formatter || precision !== indicator.decimals) {
    const digits = indicator.decimals;
    formatter = new Intl.NumberFormat('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
    precision = digits;
  }
  const fixed = formatter.format(val);
  return indicator.unit === '%' ? `${fixed}%` : fixed;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export { escapeHtml, formatMetricValue };

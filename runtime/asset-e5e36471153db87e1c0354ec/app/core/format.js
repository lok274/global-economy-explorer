/* Shared display formatting and HTML escaping. */
function formatMetricValue(val, indicator) {
  if (typeof val !== 'number' || !Number.isFinite(val)) return '缺失 (null)';
  const fixed = Number(val).toLocaleString('en-US', {
    minimumFractionDigits: indicator.decimals,
    maximumFractionDigits: indicator.decimals
  });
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

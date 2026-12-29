import { escapeHtml } from "./format.js";

/* Declarative event payloads: JSON data, never executable JavaScript. */
function actionAttr(...commands) {
  return 'data-action="'+escapeHtml(JSON.stringify(commands))+'"';
}
function changeAttr(...commands) {
  return 'data-change-action="'+escapeHtml(JSON.stringify(commands))+'"';
}

export { actionAttr, changeAttr };

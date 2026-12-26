export function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** JSON for a <script> element: "<" is escaped so the content can never close the element. */
export function jsonForScript(json: unknown): string {
  return JSON.stringify(json).replace(/</g, "\\u003c");
}

// Lightweight sanitizer for rich-text descriptions. This is not a full
// replacement for a library like DOMPurify, but it strips the dangerous
// basics (script tags, event handler attributes, javascript: URLs) since
// this content is authored by instructors and displayed to other users.
export function sanitizeHtml(html) {
  if (!html) return "";

  let clean = html;

  // Remove <script>...</script> and their contents.
  clean = clean.replace(/<script[\s\S]*?<\/script>/gi, "");

  // Remove on*="..." event handler attributes (onclick, onerror, etc.).
  clean = clean.replace(/\son\w+\s*=\s*"[^"]*"/gi, "");
  clean = clean.replace(/\son\w+\s*=\s*'[^']*'/gi, "");

  // Neutralize javascript: URLs in href/src.
  clean = clean.replace(/(href|src)\s*=\s*"javascript:[^"]*"/gi, '$1="#"');
  clean = clean.replace(/(href|src)\s*=\s*'javascript:[^']*'/gi, "$1='#'");

  // Remove <iframe>, <object>, <embed> tags entirely.
  clean = clean.replace(/<(iframe|object|embed)[\s\S]*?<\/\1>/gi, "");
  clean = clean.replace(/<(iframe|object|embed)[^>]*\/?>/gi, "");

  return clean;
}
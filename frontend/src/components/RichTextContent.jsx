import { sanitizeHtml } from "../utils/sanitizeHtml";

export default function RichTextContent({ html, className }) {
  if (!html) return null;

  return (
    <div
      className={className}
      dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }}
    />
  );
}
import DOMPurify from "isomorphic-dompurify";

const ALLOWED_TAGS = [
  "p",
  "br",
  "strong",
  "em",
  "b",
  "i",
  "a",
  "ul",
  "ol",
  "li",
  "blockquote",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "img",
  "figure",
  "figcaption",
  "pre",
  "code",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
];

const ALLOWED_ATTR = ["href", "src", "alt", "title", "class"];

export function sanitizeArticleHtml(html: string): string {
  const clean = DOMPurify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
  });

  // Add data-paragraph attributes to <p> tags for scroll position tracking
  let paragraphIndex = 0;
  const withParagraphs = clean.replace(/<p(\s|>)/g, (match, after) => {
    const result = `<p data-paragraph="${paragraphIndex}"${after}`;
    paragraphIndex++;
    return result;
  });

  return withParagraphs;
}

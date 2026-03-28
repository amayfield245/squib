import { describe, it, expect } from "vitest";
import { sanitizeArticleHtml } from "../sanitize";

describe("sanitizeArticleHtml", () => {
  it("preserves paragraphs and basic formatting", () => {
    const html = "<p>Hello <strong>world</strong></p>";
    const result = sanitizeArticleHtml(html);
    expect(result).toContain("<p");
    expect(result).toContain("<strong>");
  });

  it("strips script tags", () => {
    const html = '<p>Text</p><script>alert("xss")</script>';
    const result = sanitizeArticleHtml(html);
    expect(result).not.toContain("<script");
    expect(result).toContain("Text");
  });

  it("strips style tags", () => {
    const html = "<style>body{color:red}</style><p>Text</p>";
    const result = sanitizeArticleHtml(html);
    expect(result).not.toContain("<style");
  });

  it("strips inline event handlers", () => {
    const html = '<p onclick="alert()">Text</p>';
    const result = sanitizeArticleHtml(html);
    expect(result).not.toContain("onclick");
  });

  it("preserves images with src", () => {
    const html = '<img src="https://example.com/img.jpg" alt="test">';
    const result = sanitizeArticleHtml(html);
    expect(result).toContain("img");
    expect(result).toContain("src=");
  });

  it("wraps content in data-paragraph attributes for scroll tracking", () => {
    const html = "<p>First</p><p>Second</p><p>Third</p>";
    const result = sanitizeArticleHtml(html);
    expect(result).toContain('data-paragraph="0"');
    expect(result).toContain('data-paragraph="1"');
    expect(result).toContain('data-paragraph="2"');
  });
});

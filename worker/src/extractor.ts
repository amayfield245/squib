import { extract } from "@extractus/article-extractor";

export interface ExtractedArticle {
  title: string | null;
  content: string | null;
  author: string | null;
}

export async function extractArticle(
  url: string
): Promise<ExtractedArticle | null> {
  try {
    const article = await extract(url);
    if (!article) return null;

    return {
      title: article.title ?? null,
      content: article.content ?? null,
      author: article.author ?? null,
    };
  } catch {
    console.error(`Failed to extract article from ${url}`);
    return null;
  }
}

import { notFound } from "next/navigation";
import { getArticleById, updateArticleStatus, getQueueArticles } from "@/lib/actions/articles";
import { ArticleReader } from "@/components/reader/article-reader";
import Link from "next/link";

interface ReadPageProps {
  params: Promise<{ id: string }>;
}

export default async function ReadPage({ params }: ReadPageProps) {
  const { id } = await params;

  let article;
  try {
    article = await getArticleById(id);
  } catch {
    notFound();
  }

  if (!article) notFound();

  // Mark as read if it was queued or unread
  if (article.status === "queued" || article.status === "unread") {
    await updateArticleStatus(id, "read");
  }

  // Get queue for next/previous navigation
  const queue = await getQueueArticles();
  const currentIndex = queue.findIndex((a) => a.id === id);
  const prevArticle = currentIndex > 0 ? queue[currentIndex - 1] : null;
  const nextArticle =
    currentIndex < queue.length - 1 ? queue[currentIndex + 1] : null;

  return (
    <div className="min-h-screen">
      {/* Minimal reading header */}
      <header className="sticky top-0 z-40 flex items-center justify-between px-4 py-2 bg-neutral-950/90 backdrop-blur-sm border-b border-neutral-800">
        <Link
          href="/triage"
          className="text-sm text-neutral-500 hover:text-neutral-300 transition-colors"
        >
          Back
        </Link>
        <div className="flex gap-3">
          {prevArticle && (
            <Link
              href={`/read/${prevArticle.id}`}
              className="text-sm text-neutral-500 hover:text-neutral-300 transition-colors"
            >
              Prev
            </Link>
          )}
          {nextArticle && (
            <Link
              href={`/read/${nextArticle.id}`}
              className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              Next
            </Link>
          )}
        </div>
        <ArchiveButton articleId={id} />
      </header>

      <ArticleReader article={article} />
    </div>
  );
}

function ArchiveButton({ articleId }: { articleId: string }) {
  return (
    <form
      action={async () => {
        "use server";
        await updateArticleStatus(articleId, "archived");
      }}
    >
      <button
        type="submit"
        className="text-sm text-neutral-500 hover:text-neutral-300 transition-colors"
      >
        Archive
      </button>
    </form>
  );
}

import Link from "next/link";

interface QueueArticle {
  id: string;
  title: string;
  published_at: string | null;
  feed: { title: string };
}

interface QueueListProps {
  articles: QueueArticle[];
}

export function QueueList({ articles }: QueueListProps) {
  if (articles.length === 0) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-neutral-500">Queue is empty. Triage some articles first.</p>
      </div>
    );
  }

  return (
    <div className="space-y-px">
      {articles.map((article) => (
        <Link
          key={article.id}
          href={`/read/${article.id}`}
          className="flex items-start gap-3 px-4 py-3 bg-neutral-900 hover:bg-neutral-800 transition-colors"
        >
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-neutral-100 leading-snug">
              {article.title}
            </p>
            <p className="text-xs text-neutral-500 mt-1">
              {article.feed.title}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}

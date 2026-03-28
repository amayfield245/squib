import { getQueueArticles, getQueueCount } from "@/lib/actions/articles";
import { Header } from "@/components/ui/header";
import { QueueList } from "@/components/queue/queue-list";

export default async function QueuePage() {
  const [articles, queueCount] = await Promise.all([
    getQueueArticles(),
    getQueueCount(),
  ]);

  return (
    <div className="min-h-screen">
      <Header queueCount={queueCount} />
      <main className="py-4">
        <QueueList articles={articles} />
      </main>
    </div>
  );
}

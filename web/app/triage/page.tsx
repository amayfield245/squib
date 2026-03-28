import { getTriageArticles, getQueueCount } from "@/lib/actions/articles";
import { Header } from "@/components/ui/header";
import { TriageList } from "@/components/triage/triage-list";

export default async function TriagePage() {
  const [articles, queueCount] = await Promise.all([
    getTriageArticles(),
    getQueueCount(),
  ]);

  return (
    <div className="min-h-screen">
      <Header queueCount={queueCount} />
      <main className="py-4">
        <TriageList articles={articles} />
      </main>
    </div>
  );
}

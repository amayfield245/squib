import { createClient } from "@/lib/supabase/server";
import { Header } from "@/components/ui/header";

export default async function TriagePage() {
  const supabase = await createClient();

  const { count } = await supabase
    .from("articles")
    .select("*", { count: "exact", head: true })
    .eq("status", "queued");

  return (
    <div className="min-h-screen">
      <Header queueCount={count ?? 0} />
      <main className="px-4 py-6">
        <p className="text-neutral-400">Triage view — coming in Task 5</p>
      </main>
    </div>
  );
}

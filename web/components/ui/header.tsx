import Link from "next/link";

interface HeaderProps {
  queueCount?: number;
}

export function Header({ queueCount = 0 }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 flex items-center justify-between px-4 py-3 bg-neutral-950/90 backdrop-blur-sm border-b border-neutral-800">
      <Link href="/triage" className="text-lg font-bold text-neutral-100">
        Squib
      </Link>
      <div className="flex items-center gap-4">
        <Link
          href="/queue"
          className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
        >
          Queue{queueCount > 0 && ` (${queueCount})`} →
        </Link>
        <Link
          href="/feeds"
          className="text-sm text-neutral-400 hover:text-neutral-300 transition-colors"
        >
          Feeds
        </Link>
      </div>
    </header>
  );
}

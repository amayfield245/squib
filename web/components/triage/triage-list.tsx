import { FolderGroup } from "./folder-group";

interface TriageArticle {
  id: string;
  title: string;
  published_at: string | null;
  status: string;
  feed: {
    id: string;
    title: string;
    priority: string;
    folder: {
      id: string;
      name: string;
      sort_order: number;
    };
  };
}

interface TriageListProps {
  articles: TriageArticle[];
}

export function TriageList({ articles }: TriageListProps) {
  if (articles.length === 0) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-neutral-500">All caught up.</p>
      </div>
    );
  }

  // Group by folder, sorted by folder sort_order
  const folderMap = new Map<
    string,
    {
      id: string;
      name: string;
      sortOrder: number;
      articles: {
        id: string;
        title: string;
        published_at: string | null;
        status: string;
        feedTitle: string;
        feedPriority: string;
      }[];
    }
  >();

  for (const article of articles) {
    const folder = article.feed.folder;
    if (!folderMap.has(folder.id)) {
      folderMap.set(folder.id, {
        id: folder.id,
        name: folder.name,
        sortOrder: folder.sort_order,
        articles: [],
      });
    }
    folderMap.get(folder.id)!.articles.push({
      id: article.id,
      title: article.title,
      published_at: article.published_at,
      status: article.status,
      feedTitle: article.feed.title,
      feedPriority: article.feed.priority,
    });
  }

  const folders = Array.from(folderMap.values()).sort(
    (a, b) => a.sortOrder - b.sortOrder
  );

  return (
    <div>
      {folders.map((folder) => (
        <FolderGroup
          key={folder.id}
          folderId={folder.id}
          folderName={folder.name}
          articles={folder.articles}
        />
      ))}
    </div>
  );
}

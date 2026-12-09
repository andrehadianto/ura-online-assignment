import { useEffect, useRef, useState } from "react";

import type { SavedConfig } from "@/common/types/config";

import { Button } from "@/common/components/buttons";
import { Dialog } from "@/common/components/dialog";
import { Select } from "@/common/components/fields/select";
import { TextInput } from "@/common/components/fields/text-input";
import { Tag } from "@/common/components/tags";
import { useBrowseConfigs } from "@/common/hooks/api/useBrowseConfigs";
import { useSaveConfig } from "@/common/hooks/api/useSaveConfig";
import { useDebounced } from "@/common/hooks/useDebounced";
import { Swatch, describe } from "@/modules/home/components/config-list-item";
import { DetailsDialog } from "@/modules/home/components/details-dialog";

const SORTS = { "Most saved": "saves", Newest: "newest" } as const;
type SortLabel = keyof typeof SORTS;

// Bold + underline the letters that the fuzzy search matched, same order as the server's LIKE.
const Highlight = ({ text, query }: { text: string; query: string }) => {
  const wanted = query.replace(/\s+/g, "").toLowerCase();
  let next = 0;
  return [...text].map((ch, i) => {
    if (next < wanted.length && ch.toLowerCase() === wanted[next]) {
      next++;
      return (
        <span key={i} className="font-semibold underline">
          {ch}
        </span>
      );
    }
    return ch;
  });
};

const BrowseList = () => {
  const [search, setSearch] = useState("");
  const [sortLabel, setSortLabel] = useState<SortLabel>("Most saved");
  const q = useDebounced(search.trim(), 250);

  const browse = useBrowseConfigs({ q, sort: SORTS[sortLabel] });
  const saveConfig = useSaveConfig();
  const items = browse.data?.pages.flatMap((page) => page.items) ?? [];
  // Id, so the dialog's Save button reflects the refetched item.
  const [viewingId, setViewingId] = useState<string | null>(null);
  const viewing = items.find((c) => c.id === viewingId) ?? null;

  const saveButton = (c: SavedConfig) =>
    c.isMine ? (
      <Tag>Yours</Tag>
    ) : (
      <Button
        size="sm"
        variant={c.isSaved ? "ghost" : "outline"}
        aria-pressed={c.isSaved}
        loading={saveConfig.isPending && saveConfig.variables?.id === c.id}
        onClick={() => saveConfig.mutate({ id: c.id, save: !c.isSaved })}
      >
        {c.isSaved ? "Saved ✓" : "Save"}
      </Button>
    );

  // Load the next page when the bottom of the list scrolls into view.
  const sentinel = useRef<HTMLDivElement>(null);
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = browse;
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !hasNextPage) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !isFetchingNextPage) fetchNextPage();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <>
      <div className="flex items-end gap-2 border-b border-line px-6 pb-4">
        <TextInput
          type="search"
          label="Search by name"
          hideLabel
          placeholder="Search by name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1"
          autoFocus
        />
        <Select
          label="Sort"
          hideLabel
          options={Object.keys(SORTS)}
          value={sortLabel}
          onChange={(e) => setSortLabel(e.target.value as SortLabel)}
        />
      </div>

      <div className="max-h-[60vh] min-h-64 overflow-y-auto px-3 py-2">
        {browse.isPending ? (
          <p className="px-3 py-6 text-sm text-slate-500">Loading…</p>
        ) : browse.isError ? (
          <p className="px-3 py-6 text-sm text-red-600">Couldn't load shared configs. Try again.</p>
        ) : items.length === 0 ? (
          <p className="px-3 py-6 text-sm text-slate-500">
            {q ? `No published configs match “${q}”.` : "Nothing published yet."}
          </p>
        ) : (
          <ul>
            {items.map((c) => (
              <li
                key={c.id}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-hover"
              >
                <button
                  type="button"
                  aria-label={`Details of ${c.name}`}
                  onClick={() => setViewingId(c.id)}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                >
                  <Swatch config={c.config} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      <Highlight text={c.name} query={q} />
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      <span className="font-medium text-slate-700">{c.owner}</span> ·{" "}
                      {describe(c.config)}
                    </p>
                  </div>
                </button>
                <span className="shrink-0 text-xs text-slate-500" title="Times saved">
                  ★ {c.saveCount}
                </span>
                {saveButton(c)}
              </li>
            ))}
          </ul>
        )}
        <div ref={sentinel} aria-hidden className="h-px" />
        {isFetchingNextPage && (
          <p className="px-3 py-3 text-center text-xs text-slate-400">Loading…</p>
        )}
      </div>
      {/* Native dialogs stack: this opens on top of Browse, Esc closes only this one. */}
      <DetailsDialog
        config={viewing}
        onClose={() => setViewingId(null)}
        action={viewing && saveButton(viewing)}
      />
    </>
  );
};

export const BrowseDialog = ({ open, onClose }: { open: boolean; onClose: () => void }) => (
  <Dialog open={open} onClose={onClose} title="Shared configs">
    <BrowseList />
  </Dialog>
);

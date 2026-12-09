import { useState } from "react";

import { Accordion } from "@/common/components/accordion";
import { Button } from "@/common/components/buttons";
import { TextInput } from "@/common/components/fields/text-input";
import { useDeleteConfig } from "@/common/hooks/api/useDeleteConfig";
import { useSaveConfig } from "@/common/hooks/api/useSaveConfig";
import { useSetDefaultConfig } from "@/common/hooks/api/useSetDefaultConfig";
import { Configuration } from "@/common/schemas/configs";
import { SavedConfig } from "@/common/types/config";
import { BrowseDialog } from "@/modules/home/components/browse-dialog";
import { ConfigEditor } from "@/modules/home/components/config-editor";
import { type CardAction, ConfigListItem } from "@/modules/home/components/config-list-item";
import { DetailsDialog } from "@/modules/home/components/details-dialog";
import { ShareDialog } from "@/modules/home/components/share-dialog";
import { UserChip } from "@/modules/home/components/user-chip";

type SidebarProps = {
  collapsed: boolean;
  onToggle: () => void;
  configs: SavedConfig[];
  activeId: string | undefined;
  onSelect: (id: string) => void;
  onPreview: (config: Configuration | null) => Promise<void>;
};

const copyOf = (c: SavedConfig): SavedConfig => ({
  ...c,
  id: "",
  name: `${c.name} (copy)`,
  visibility: "private",
  isMine: true,
  isDefault: false,
  isSaved: false,
  saveCount: 0,
});

const BLANK: SavedConfig = {
  id: "",
  name: "",
  visibility: "private",
  isMine: true,
  isDefault: false,
  isSaved: false,
  saveCount: 0,
  owner: "",
  createdAt: "",
  updatedAt: "",
  config: { symbolConfig: {}, tableConfig: { columns: ["Tree_ID", "Cmn_Name"] } },
};

export default function Sidebar({
  collapsed,
  onToggle,
  configs,
  activeId,
  onSelect,
  onPreview,
}: SidebarProps) {
  const [editing, setEditing] = useState<SavedConfig | null>(null);
  const [browsing, setBrowsing] = useState(false);
  const [search, setSearch] = useState("");
  // Ids, not objects, so the dialogs show fresh data after a save (e.g. Share right after Publish).
  const [sharingId, setSharingId] = useState<string | null>(null);
  const [viewingId, setViewingId] = useState<string | null>(null);
  const byId = (id: string | null) => configs.find((c) => c.id === id) ?? null;
  const deleteConfig = useDeleteConfig();
  const setDefaultConfig = useSetDefaultConfig();
  const saveConfig = useSaveConfig();

  const openEditor = (config: SavedConfig, source: SavedConfig) => {
    onSelect(source.id);
    setEditing(config);
  };

  const startNew = () => {
    const source = configs.find((c) => c.id === activeId);
    setEditing({ ...(source ? copyOf(source) : BLANK), name: "" });
  };

  // Which menu items each card gets. Edit this to change the rules.
  const actionsFor = (c: SavedConfig): CardAction[] => {
    const setDefault = c.isDefault
      ? []
      : [{ label: "Set as default", onClick: () => setDefaultConfig.mutate(c.id) }];

    if (c.isMine)
      return [
        { label: "Details", onClick: () => setViewingId(c.id) },
        { label: "Edit", onClick: () => openEditor(c, c) },
        { label: "Share", onClick: () => setSharingId(c.id) },
        ...setDefault,
        {
          label: "Delete",
          tone: "danger",
          onClick: () => confirm(`Delete "${c.name}"?`) && deleteConfig.mutate(c.id),
        },
      ];
    return [
      { label: "Details", onClick: () => setViewingId(c.id) },
      { label: "Make a copy", onClick: () => openEditor(copyOf(c), c) },
      ...setDefault,
      {
        label: "Remove",
        tone: "danger",
        onClick: () => saveConfig.mutate({ id: c.id, save: false }),
      },
    ];
  };

  // ponytail: plain substring filter on the client, the list is only mine + saved
  const query = search.trim().toLowerCase();
  const matching = configs.filter((c) => c.name.toLowerCase().includes(query));
  const groups = [
    ["My configs", matching.filter((c) => c.isMine)],
    ["Saved configs", matching.filter((c) => !c.isMine)],
  ] as const;

  // One collapse button: in the list header, or in the editor's breadcrumb row.
  const collapseButton = (
    <Button
      variant="ghost"
      size="sm"
      onClick={onToggle}
      aria-expanded={!collapsed}
      aria-controls="sidebar-body"
      aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      className="text-base text-slate-500"
    >
      {collapsed ? "»" : "«"}
    </Button>
  );

  return (
    <aside
      aria-label="Configurations"
      data-collapsed={collapsed}
      className="flex h-full w-1/3 max-w-120 shrink-0 flex-col bg-panel data-[collapsed=true]:w-13"
    >
      {/* App title only on the list; the editor shows its own breadcrumb instead. */}
      {(collapsed || !editing) && (
        <header className="flex items-start gap-2 p-3">
          {!collapsed && (
            <div className="flex-1">
              <h1 className="text-lg font-semibold">Landscape trees</h1>
              <p className="text-xs text-slate-500">Configurations</p>
            </div>
          )}
          {!collapsed && <UserChip />}
          {collapseButton}
        </header>
      )}

      <div id="sidebar-body" hidden={collapsed} className="min-h-0 flex-1 overflow-y-auto">
        {editing ? (
          <ConfigEditor
            key={editing.id || "new"}
            config={editing}
            actions={collapseButton}
            onBack={() => {
              setEditing(null);
              onPreview(null); // ponytail: back drops unsaved edits, sessionStorage drafts
            }}
            onPreview={onPreview}
            onCreated={(created) => {
              onSelect(created.id);
              setEditing(created);
            }}
          />
        ) : (
          // Fixed top (search) and bottom (browse); the groups share the height between them.
          <div className="flex h-full flex-col gap-4 p-3">
            <div className="flex shrink-0 gap-2">
              <TextInput
                type="search"
                label="Search configs"
                hideLabel
                placeholder="Search configs"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1"
              />
              <Button onClick={startNew}>+ New</Button>
            </div>

            {query && matching.length === 0 && (
              <p className="shrink-0 px-3 text-sm text-slate-500">
                No configs match “{search.trim()}”.
              </p>
            )}

            {/* Lists keep their natural height until they don't fit, then shrink in proportion and
                scroll inside, never below 3 cards. If even that doesn't fit, this area scrolls. */}
            <div className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto">
              {groups.map(([label, items]) =>
                items.length === 0 ? null : (
                  <Accordion key={label}>
                    {({ open, triggerProps, panelProps }) => (
                      // `contents`: header and list become flex items of the area above, so only the
                      // list shrinks and the header can never be covered by the group above it.
                      <section aria-label={label} className="contents">
                        <h2 className="shrink-0 [section+section>&]:mt-3">
                          <button
                            {...triggerProps}
                            className="flex w-full items-center gap-1.5 rounded px-3 py-1 text-xs font-semibold tracking-wide text-slate-500 uppercase hover:bg-hover"
                          >
                            <span
                              aria-hidden
                              className="text-[10px] transition-transform"
                              style={{ transform: open ? "rotate(90deg)" : undefined }}
                            >
                              ▶
                            </span>
                            <span className="flex-1 text-left">{label}</span>
                            <span className="font-normal tracking-normal">{items.length}</span>
                          </button>
                        </h2>
                        <ul
                          {...panelProps}
                          // Gutter always reserved, so cards are the same width with or without a scrollbar.
                          className="flex [scrollbar-gutter:stable] flex-col gap-0.5 overflow-y-auto"
                          // At least 3 cards stay visible when open (fewer if the group has fewer).
                          // ponytail: 3.875rem is one card + gap, measure the 3rd card if cards change height
                          style={{ minHeight: `${Math.min(items.length, 3) * 3.875}rem` }}
                        >
                          {items.map((c) => (
                            <ConfigListItem
                              key={c.id}
                              config={c}
                              active={c.id === activeId}
                              onSelect={onSelect}
                              actions={actionsFor(c)}
                            />
                          ))}
                        </ul>
                      </section>
                    )}
                  </Accordion>
                ),
              )}
            </div>

            <Button variant="outline" className="w-full shrink-0" onClick={() => setBrowsing(true)}>
              Browse shared configs
            </Button>
          </div>
        )}
      </div>
      <BrowseDialog open={browsing} onClose={() => setBrowsing(false)} />
      <ShareDialog config={byId(sharingId)} onClose={() => setSharingId(null)} />
      <DetailsDialog config={byId(viewingId)} onClose={() => setViewingId(null)} />
    </aside>
  );
}

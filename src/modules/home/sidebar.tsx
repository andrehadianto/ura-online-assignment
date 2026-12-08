import { useState } from "react";

import { Button } from "@/common/components/buttons";
import { useDeleteConfig } from "@/common/hooks/api/useDeleteConfig";
import { useSetDefaultConfig } from "@/common/hooks/api/useSetDefaultConfig";
import { Configuration } from "@/common/schemas/configs";
import { SavedConfig } from "@/common/types/config";
import { ConfigEditor } from "@/modules/home/components/config-editor";
import { type CardAction, ConfigListItem } from "@/modules/home/components/config-list-item";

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
});

const BLANK: SavedConfig = {
  id: "",
  name: "",
  visibility: "private",
  isMine: true,
  isDefault: false,
  createdAt: "",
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
  const deleteConfig = useDeleteConfig();
  const setDefaultConfig = useSetDefaultConfig();

  const openEditor = (config: SavedConfig, source: SavedConfig) => {
    onSelect(source.id);
    setEditing(config);
  };

  const startNew = () => {
    const source = configs.find((c) => c.id === activeId);
    setEditing({ ...(source ? copyOf(source) : BLANK), name: "" });
  };

  const actionsFor = (c: SavedConfig): CardAction[] => {
    const edit = { label: "Edit", onClick: () => openEditor(c, c) };
    const copy = { label: "Copy", onClick: () => openEditor(copyOf(c), c) };
    const setDefault = { label: "Set as default", onClick: () => setDefaultConfig.mutate(c.id) };
    const remove: CardAction = {
      label: "Delete",
      tone: "danger",
      onClick: () => confirm(`Delete "${c.name}"?`) && deleteConfig.mutate(c.id),
    };

    const actions = c.isMine ? [edit, remove] : [copy];
    return c.isDefault ? actions : [...actions, setDefault];
  };

  const matching = configs.filter((c) => c.name.toLowerCase());
  const groups = [
    ["Mine", matching.filter((c) => c.isMine)],
    ["Shared with everyone", matching.filter((c) => !c.isMine)],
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
          <div className="space-y-5 p-3">
            <Button className="w-full" onClick={startNew}>
              + New
            </Button>

            {groups.map(([label, items]) =>
              items.length === 0 ? null : (
                <section key={label} aria-label={label} className="space-y-1.5">
                  <h2 className="flex justify-between px-3 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                    {label}
                    <span className="font-normal tracking-normal">{items.length}</span>
                  </h2>
                  <ul className="flex flex-col gap-0.5">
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
              ),
            )}
          </div>
        )}
      </div>
    </aside>
  );
}

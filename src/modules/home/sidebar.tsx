import { SavedConfig } from "@/common/types/config";
import { ConfigListItem } from "@/modules/home/components/config-list-item";

type SidebarProps = {
  collapsed: boolean;
  onToggle: () => void;
  configs: SavedConfig[];
  activeId: string | undefined;
  onSelect: (id: string) => void;
};

export default function Sidebar({
  collapsed,
  onToggle,
  configs,
  activeId,
  onSelect,
}: SidebarProps) {
  const groups = [
    ["Standard", configs.filter((c) => c.kind === "standard")],
    ["Mine", configs.filter((c) => c.kind === "custom" && c.isMine)],
    ["Shared with everyone", configs.filter((c) => c.kind === "custom" && !c.isMine)],
  ] as const;

  return (
    <aside
      aria-label="Configurations"
      data-collapsed={collapsed}
      className="flex h-full w-1/3 max-w-120 shrink-0 flex-col data-[collapsed=true]:w-13"
    >
      <header className="flex items-center">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={!collapsed}
          aria-controls="sidebar-body"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="w-full bg-green-500"
        >
          {collapsed ? ">" : "<"}
        </button>
      </header>

      <div hidden={collapsed} className="min-h-0 flex-1 space-y-5 overflow-y-auto p-3">
        {groups.map(([label, items]) =>
          items.length === 0 ? null : (
            <section key={label} aria-label={label} className="space-y-2">
              <h2 className="ml-2 text-xs uppercase">{label}</h2>
              <ul className="flex flex-col gap-2">
                {items.map((c) => (
                  <ConfigListItem
                    key={c.id}
                    config={c}
                    active={c.id === activeId}
                    onSelect={onSelect}
                  />
                ))}
              </ul>
            </section>
          ),
        )}
      </div>
    </aside>
  );
}

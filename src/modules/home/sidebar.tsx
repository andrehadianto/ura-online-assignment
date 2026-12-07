type SidebarProps = {
  collapsed: boolean;
  onToggle: () => void;
};

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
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

      <div hidden={collapsed} className="min-h-0 flex-1 overflow-y-auto"></div>
    </aside>
  );
}

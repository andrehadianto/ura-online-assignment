type Crumb = { label: string; onClick?: () => void };

export const Breadcrumbs = ({ items }: { items: Crumb[] }) => (
  <nav aria-label="Breadcrumb">
    <ol className="flex items-center gap-1 text-sm text-slate-500">
      {items.map(({ label, onClick }, i) => (
        <li key={label} className="flex items-center gap-1">
          {i > 0 && <span aria-hidden>/</span>}
          {onClick ? (
            <button
              type="button"
              onClick={onClick}
              className="hover:text-slate-900 hover:underline"
            >
              {label}
            </button>
          ) : (
            <span aria-current="page" className="text-slate-900">
              {label}
            </span>
          )}
        </li>
      ))}
    </ol>
  </nav>
);

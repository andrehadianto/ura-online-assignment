type Tab<T extends string> = { value: T; label: string };
type TabsProps<T extends string> = {
  tabs: readonly Tab<T>[];
  value: T;
  onChange: (value: T) => void;
};

// ponytail: no arrow-key roving focus, add if keyboard users need it
export const Tabs = <T extends string>({ tabs, value, onChange }: TabsProps<T>) => (
  <div role="tablist" className="flex border-b border-slate-200">
    {tabs.map((tab) => (
      <button
        key={tab.value}
        type="button"
        role="tab"
        aria-selected={tab.value === value}
        onClick={() => onChange(tab.value)}
        className="-mb-px border-b-2 border-transparent px-3 py-2 text-sm text-slate-500 hover:text-slate-900 aria-selected:border-slate-900 aria-selected:text-slate-900"
      >
        {tab.label}
      </button>
    ))}
  </div>
);

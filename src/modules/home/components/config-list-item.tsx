import type { SavedConfig } from "@/common/types/config";

import { MenuItem, Popover } from "@/common/components/popover";
import { Tag } from "@/common/components/tags";
import { Configuration } from "@/common/schemas/configs";
import { cn } from "@/libs/cn";

export const describe = ({ symbolConfig: s, tableConfig: t }: Configuration) => {
  return [
    s.color && `Colour by ${s.color.field}`,
    s.size && `Size by ${s.size.field}`,
    `${t.columns.length} columns`,
  ]
    .filter(Boolean)
    .join(" · ");
};

// Three map points tinted towards the config's top colour stop, sized small / large / medium.
const DOTS = [
  { x: 6, y: 5, size: 7, mix: 20 },
  { x: 15, y: 12, size: 10, mix: 90 },
  { x: 4, y: 17, size: 6, mix: 60 },
];

export const Swatch = ({ config }: { config: Configuration }) => {
  const stops = config.symbolConfig.color?.stops;
  const hue = stops?.[stops.length - 1]?.color ?? "var(--color-slate-500)";
  return (
    <span aria-hidden className="relative size-7 shrink-0 overflow-hidden rounded-md bg-lime-50">
      {DOTS.map((d) => (
        <span
          key={d.x}
          className="absolute rounded-full border-[0.5px] border-slate-500/60"
          style={{
            left: d.x,
            top: d.y,
            width: d.size,
            height: d.size,
            background: `color-mix(in oklab, white, ${hue} ${d.mix}%)`,
          }}
        />
      ))}
    </span>
  );
};

// Saved cards say whose config it is; my public ones say how many people saved it.
const meta = (c: SavedConfig) =>
  [
    !c.isMine && `by ${c.owner}`,
    describe(c.config),
    c.isMine &&
      c.visibility === "public" &&
      `${c.saveCount} ${c.saveCount === 1 ? "save" : "saves"}`,
  ]
    .filter(Boolean)
    .join(" · ");

export type CardAction = { label: string; onClick: () => void; tone?: "danger" };

type Props = {
  config: SavedConfig;
  active: boolean;
  onSelect: (id: string) => void;
  actions: CardAction[];
};

export const ConfigListItem = ({ config, active, onSelect, actions }: Props) => {
  return (
    <li className="relative">
      <button
        type="button"
        aria-current={active}
        onClick={() => onSelect(config.id)}
        className={cn(
          "flex w-full items-center gap-3 rounded-lg border border-transparent py-2.5 pr-10 pl-3 text-left hover:bg-hover",
          active && "border-line bg-surface shadow-xs hover:bg-surface",
        )}
      >
        <Swatch config={config.config} />
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="flex items-center gap-2">
            <span className={cn("truncate text-sm", active ? "font-semibold" : "font-medium")}>
              {config.name}
            </span>
            {config.isDefault && <Tag>Default</Tag>}
            {config.isMine &&
              (config.visibility === "public" ? (
                <Tag tone="accent">Public</Tag>
              ) : (
                <Tag>Private</Tag>
              ))}
          </span>
          <span className="truncate text-xs text-slate-500">{meta(config)}</span>
        </span>
      </button>

      <Popover
        label={`Actions for ${config.name}`}
        trigger="⋮"
        className="absolute top-2.5 right-2 flex size-6 items-center justify-center rounded-md text-slate-500 hover:bg-line hover:text-slate-900"
      >
        {actions.map((action) => (
          <MenuItem key={action.label} tone={action.tone} onClick={action.onClick}>
            {action.label}
          </MenuItem>
        ))}
      </Popover>
    </li>
  );
};

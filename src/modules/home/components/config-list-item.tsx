import type { SavedConfig } from "@/common/types/config";
import type { Configuration } from "@/libs/arcgis/configuration";

import { cn } from "@/libs/cn";

const describe = ({ symbolConfig: s, tableConfig: t }: Configuration) => {
  return [
    s.color && `Colour by ${s.color.field}`,
    s.size && `Size by ${s.size.field}`,
    `${t.columns.length} columns`,
  ]
    .filter(Boolean)
    .join(" · ");
};

type Props = { config: SavedConfig; active: boolean; onSelect: (id: string) => void };

export const ConfigListItem = ({ config, active, onSelect }: Props) => {
  return (
    <li>
      <button
        type="button"
        aria-current={active}
        onClick={() => onSelect(config.id)}
        className={cn(
          "flex w-full flex-col items-start gap-1 rounded-lg border bg-slate-300 px-2 py-2 hover:opacity-80",
          active && "bg-amber-500",
        )}
      >
        <span className="flex gap-2 text-sm font-bold">
          {config.name}
          {config.visibility === "public" && config.isMine && (
            <span className="rounded bg-blue-300 px-1 py-0.5 text-xs font-normal text-blue-700">
              published
            </span>
          )}
        </span>
        <span className="text-sm text-black/80">{describe(config.config)}</span>
      </button>
    </li>
  );
};

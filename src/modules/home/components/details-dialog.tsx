import type { ReactNode } from "react";

import type { SavedConfig } from "@/common/types/config";

import { Button } from "@/common/components/buttons";
import { Dialog, DialogFooter } from "@/common/components/dialog";
import { Tag } from "@/common/components/tags";

const date = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" });

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex gap-3 border-t border-line py-3 text-sm">
    <dt className="w-16 shrink-0 text-xs leading-5 text-slate-500">{label}</dt>
    <dd className="min-w-0 flex-1">{children}</dd>
  </div>
);

type Props = {
  config: SavedConfig | null;
  onClose: () => void;
  action?: ReactNode; // optional footer button next to Close, e.g. Save in Browse
};

// Read-only summary of any config I can see. Editing lives in the ⋮ menu, not here.
export const DetailsDialog = ({ config, onClose, action }: Props) => {
  const s = config?.config.symbolConfig;
  const columns = config?.config.tableConfig.columns ?? [];

  return (
    <Dialog
      open={!!config}
      onClose={onClose}
      className="max-w-110"
      title={
        config && (
          <>
            {config.name}
            {config.isMine &&
              (config.visibility === "public" ? (
                <Tag tone="accent">Public</Tag>
              ) : (
                <Tag>Private</Tag>
              ))}
          </>
        )
      }
      subtitle={
        config &&
        [
          !config.isMine && `by ${config.owner}`,
          `Created ${date(config.createdAt)}`,
          `Updated ${date(config.updatedAt)}`,
          config.visibility === "public" &&
            `${config.saveCount} ${config.saveCount === 1 ? "save" : "saves"}`,
        ]
          .filter(Boolean)
          .join(" · ")
      }
    >
      {config && s && (
        <>
          <dl className="px-6 pb-2">
            <Row label="Colour">
              {s.color ? (
                <span className="flex items-center gap-2">
                  {s.color.field} · {s.color.stops[0].value} → {s.color.stops[1].value}
                  <span
                    aria-hidden
                    className="h-2 w-18 rounded-full"
                    style={{
                      background: `linear-gradient(to right, ${s.color.stops[0].color}, ${s.color.stops[1].color})`,
                    }}
                  />
                </span>
              ) : (
                "Off"
              )}
            </Row>
            <Row label="Size">
              {s.size
                ? `${s.size.field} · ${s.size.stops[0].value} → ${s.size.stops[1].value} (${s.size.stops[0].size}–${s.size.stops[1].size}px)`
                : "Off"}
            </Row>
            <Row label="Columns">
              <p className="mb-2">{columns.length} shown</p>
              <ul className="flex flex-wrap gap-1.5">
                {columns.map((c) => (
                  <li key={c}>
                    <Tag>{c}</Tag>
                  </li>
                ))}
              </ul>
            </Row>
          </dl>
          <DialogFooter>
            <Button variant="ghost" onClick={onClose}>
              Close
            </Button>
            {action}
          </DialogFooter>
        </>
      )}
    </Dialog>
  );
};

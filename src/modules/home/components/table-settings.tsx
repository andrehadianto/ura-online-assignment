import type { DragEvent, KeyboardEvent, ReactNode } from "react";
import type { UseFormReturn } from "react-hook-form";

import { useState } from "react";
import { useController } from "react-hook-form";

import { Switch } from "@/common/components/fields/switch";
import { TextInput } from "@/common/components/fields/text-input";
import {
  Configuration,
  LandscapeTreeField,
  landscapeTreeFieldSchema,
} from "@/common/schemas/configs";
import { LANDSCAPE_TREE_FIELDS } from "@/libs/arcgis/constants";
import { cn } from "@/libs/cn";

const ALL_FIELDS = landscapeTreeFieldSchema.options;
const typeOf = (f: LandscapeTreeField) => LANDSCAPE_TREE_FIELDS[f].replace("esriFieldType", "");

type RowProps = {
  field: LandscapeTreeField;
  shown: boolean;
  onToggle: (shown: boolean) => void;
  handle?: ReactNode;
  dragging?: boolean;
  dragProps?: {
    draggable: true;
    onDragStart: (e: DragEvent) => void;
    onDragOver: (e: DragEvent) => void;
    onDragEnd: () => void;
  };
};

const ColumnRow = ({ field, shown, onToggle, handle, dragging, dragProps }: RowProps) => (
  <li
    {...dragProps}
    className={cn(
      "flex items-center gap-2 rounded-md px-1 py-1.5 hover:bg-hover",
      dragging && "opacity-40",
    )}
  >
    {handle}
    <span className={cn("flex-1 text-sm", !shown && "text-slate-500")}>{field}</span>
    <span className="text-xs text-slate-400">{typeOf(field)}</span>
    <Switch label={`Show ${field}`} checked={shown} onChange={onToggle} />
  </li>
);

export const TableSettings = ({ form }: { form: UseFormReturn<Configuration> }) => {
  const { field, fieldState } = useController({
    control: form.control,
    name: "tableConfig.columns",
  });
  const columns = field.value;
  const setColumns = field.onChange;

  const [filter, setFilter] = useState("");
  const [dragging, setDragging] = useState<LandscapeTreeField | null>(null);

  const matches = (f: LandscapeTreeField) => f.toLowerCase().includes(filter.trim().toLowerCase());
  const hidden = ALL_FIELDS.filter((f) => !columns.includes(f));

  const move = (from: number, to: number) => {
    if (to < 0 || to >= columns.length || from === to) return;
    const next = [...columns];
    next.splice(to, 0, next.splice(from, 1)[0]);
    setColumns(next);
  };

  // Rows reorder live while hovering, so the drop itself has nothing left to do.
  const dragProps = (f: LandscapeTreeField) =>
    ({
      draggable: true,
      onDragStart: (e: DragEvent) => {
        e.dataTransfer.effectAllowed = "move";
        setDragging(f);
      },
      onDragOver: (e: DragEvent) => {
        e.preventDefault();
        if (dragging && dragging !== f) move(columns.indexOf(dragging), columns.indexOf(f));
      },
      onDragEnd: () => setDragging(null),
    }) as const;

  // Keyboard alternative to dragging: focus the handle, press ↑ / ↓.
  const onHandleKey = (f: LandscapeTreeField) => (e: KeyboardEvent) => {
    const step = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0;
    if (!step) return;
    e.preventDefault();
    const i = columns.indexOf(f);
    move(i, i + step);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="space-y-2 px-3 py-4">
        <TextInput
          label="Filter fields"
          hideLabel
          placeholder={`Filter ${ALL_FIELDS.length} fields`}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="flex-1">
            {columns.length} of {ALL_FIELDS.length} shown · drag to reorder
          </span>
          <button
            type="button"
            className="hover:text-slate-900"
            onClick={() => setColumns([...columns, ...hidden])}
          >
            Show all
          </button>
          <span aria-hidden>·</span>
          <button type="button" className="hover:text-slate-900" onClick={() => setColumns([])}>
            Hide all
          </button>
        </div>
        {fieldState.error && <p className="text-xs text-red-600">{fieldState.error.message}</p>}
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-3 pb-4">
        <section className="space-y-1">
          <h3 className="text-xs font-semibold text-slate-500 uppercase">Shown, in table order</h3>
          <ul>
            {columns.filter(matches).map((f) => (
              <ColumnRow
                key={f}
                field={f}
                shown
                onToggle={() => setColumns(columns.filter((c) => c !== f))}
                dragging={dragging === f}
                dragProps={dragProps(f)}
                handle={
                  <button
                    type="button"
                    aria-label={`Move ${f}, use up and down arrow keys`}
                    onKeyDown={onHandleKey(f)}
                    className="cursor-grab rounded px-1 text-slate-400 hover:text-slate-900 active:cursor-grabbing"
                  >
                    ⠿
                  </button>
                }
              />
            ))}
          </ul>
        </section>

        {hidden.length > 0 && (
          <section className="space-y-1">
            <h3 className="text-xs font-semibold text-slate-500 uppercase">Hidden</h3>
            <ul>
              {hidden.filter(matches).map((f) => (
                <ColumnRow
                  key={f}
                  field={f}
                  shown={false}
                  onToggle={() => setColumns([...columns, f])}
                  handle={<span aria-hidden className="w-5" />}
                />
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
};

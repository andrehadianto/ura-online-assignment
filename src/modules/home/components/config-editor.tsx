import type { ReactNode } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import type { SavedConfig } from "@/common/types/config";

import { Breadcrumbs } from "@/common/components/breadcrumbs";
import { Button } from "@/common/components/buttons";
import { TextInput } from "@/common/components/fields/text-input";
import { Tabs } from "@/common/components/tabs";
import { Tag } from "@/common/components/tags";
import { useCreateConfig } from "@/common/hooks/api/useCreateConfig";
import { useUpdateConfig } from "@/common/hooks/api/useUpdateConfig";
import { Configuration, configNameSchema, configurationSchema } from "@/common/schemas/configs";
import { MapSettings } from "@/modules/home/components/map-settings";
import { TableSettings } from "@/modules/home/components/table-settings";

const TABS = [
  { value: "map", label: "Map" },
  { value: "table", label: "Table" },
] as const;

type Props = {
  config: SavedConfig;
  onBack: () => void;
  onPreview: (config: Configuration | null) => Promise<void>;
  onCreated: (created: SavedConfig) => void;
  actions?: ReactNode; // shown at the end of the breadcrumb row, e.g. the sidebar's collapse button
};

export const ConfigEditor = ({ config, onBack, onPreview, onCreated, actions }: Props) => {
  const [tab, setTab] = useState<(typeof TABS)[number]["value"]>("map");

  const isNew = !config.id;
  const createConfig = useCreateConfig();
  const [name, setName] = useState(config.name);
  const [nameError, setNameError] = useState<string>();

  const updateConfig = useUpdateConfig();
  const form = useForm<Configuration>({
    resolver: zodResolver(configurationSchema),
    defaultValues: config.config,
    mode: "onChange",
  });

  const { isDirty } = form.formState;

  const [previewing, setPreviewing] = useState(false);
  const preview = form.handleSubmit(async (values) => {
    setPreviewing(true);
    try {
      await onPreview(values);
    } finally {
      setPreviewing(false);
    }
  });
  const discard = () => {
    form.reset();
    onPreview(null);
  };
  const save = form.handleSubmit((values) => {
    if (isNew) {
      const parsed = configNameSchema.safeParse(name);
      if (!parsed.success) return setNameError(parsed.error.issues[0].message);
      createConfig.mutate({ name: parsed.data, config: values }, { onSuccess: onCreated });
      return;
    }
    updateConfig.mutate(
      { id: config.id, config: values },
      {
        onSuccess: () => {
          form.reset(values);
          onPreview(values);
        },
      },
    );
  });

  return (
    <div className="flex h-full flex-col">
      <header className="space-y-2 p-3">
        <div className="flex items-center justify-between gap-2">
          <Breadcrumbs
            items={[{ label: "Configurations", onClick: onBack }, { label: name || "Untitled" }]}
          />
          {actions}
        </div>
        {isNew ? (
          <TextInput
            label="Name"
            value={name}
            error={nameError}
            onChange={(e) => {
              setName(e.target.value);
              setNameError(undefined); // clear the error as soon as they type
            }}
          />
        ) : (
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold">{config.name}</h2>
            {config.visibility === "public" ? <Tag tone="info">Published</Tag> : <Tag>Only me</Tag>}
          </div>
        )}
      </header>

      <Tabs tabs={TABS} value={tab} onChange={setTab} />

      {/* Header, tabs and footer stay put; each tab decides what scrolls. */}
      <form className="flex min-h-0 flex-1 flex-col" onSubmit={save}>
        <div className="min-h-0 flex-1">
          {tab === "map" ? (
            <div className="h-full overflow-y-auto px-3">
              <MapSettings form={form} />
            </div>
          ) : (
            <TableSettings form={form} />
          )}
        </div>

        <footer className="flex items-center gap-2 border-t border-slate-200 bg-white p-3">
          <span className="flex-1 text-sm text-slate-500">
            {(isDirty || isNew) && (
              <span className="flex items-center gap-1.5">
                <span aria-hidden className="size-2 rounded-full bg-amber-600" />
                {isNew ? "Not saved yet" : "Unsaved changes"}
              </span>
            )}
          </span>
          <Button variant="ghost" disabled={!isDirty} onClick={discard}>
            Discard
          </Button>
          <Button variant="outline" disabled={!isDirty} loading={previewing} onClick={preview}>
            Preview
          </Button>
          <Button
            type="submit"
            variant="accent"
            disabled={!isDirty && !isNew}
            loading={updateConfig.isPending || createConfig.isPending}
          >
            Save
          </Button>
        </footer>
      </form>
    </div>
  );
};

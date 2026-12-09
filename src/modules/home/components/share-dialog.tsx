import { useState } from "react";

import type { SavedConfig } from "@/common/types/config";

import { Button } from "@/common/components/buttons";
import { Dialog, DialogFooter } from "@/common/components/dialog";
import { useUpdateConfig } from "@/common/hooks/api/useUpdateConfig";
import { cn } from "@/libs/cn";

const OPTIONS = [
  { value: "private", label: "Only me", hint: "Only you can see it." },
  { value: "public", label: "Everyone", hint: "Listed in Browse. Anyone can save or copy it." },
] as const;

const ShareForm = ({ config, onClose }: { config: SavedConfig; onClose: () => void }) => {
  const updateConfig = useUpdateConfig();
  const [choice, setChoice] = useState(config.visibility);
  const [copied, setCopied] = useState(false);
  const link = `${location.origin}/?config=${config.id}`;

  return (
    <>
      <div className="space-y-4 px-6 pb-5">
        <fieldset className="space-y-2">
          <legend className="sr-only">Who can see it</legend>
          {OPTIONS.map((o) => (
            <label
              key={o.value}
              className={cn(
                "flex cursor-pointer gap-3 rounded-lg border border-line p-3 hover:bg-hover",
                choice === o.value && "border-slate-900 bg-panel",
              )}
            >
              <input
                type="radio"
                name="visibility"
                className="mt-0.5 accent-slate-900"
                checked={choice === o.value}
                onChange={() => setChoice(o.value)}
              />
              <span>
                <span className="block text-sm font-medium">{o.label}</span>
                <span className="text-xs text-slate-500">{o.hint}</span>
              </span>
            </label>
          ))}
        </fieldset>

        {/* The link only works for others once it's public, so it shows after publishing. */}
        {config.visibility === "public" && (
          <div className="space-y-2">
            <div className="flex gap-2">
              <input
                readOnly
                aria-label="Share link"
                value={link}
                onFocus={(e) => e.target.select()}
                className="min-w-0 flex-1 rounded-md border border-line bg-surface px-2 py-1.5 text-sm text-slate-700"
              />
              <Button
                variant="outline"
                onClick={async () => {
                  await navigator.clipboard.writeText(link);
                  setCopied(true);
                }}
              >
                {copied ? "Copied" : "Copy link"}
              </Button>
            </div>
            {config.saveCount > 0 && (
              <p className="text-xs text-slate-500">
                {config.saveCount} {config.saveCount === 1 ? "person" : "people"} saved this. They
                see your changes when you save.
              </p>
            )}
          </div>
        )}
      </div>

      <DialogFooter>
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="accent"
          disabled={choice === config.visibility}
          loading={updateConfig.isPending}
          onClick={() => updateConfig.mutate({ id: config.id, visibility: choice })}
        >
          {choice === "public" ? "Publish" : "Make private"}
        </Button>
      </DialogFooter>
    </>
  );
};

type Props = { config: SavedConfig | null; onClose: () => void };

// Stays open after publishing so the link can be copied straight away.
export const ShareDialog = ({ config, onClose }: Props) => (
  <Dialog
    open={!!config}
    onClose={onClose}
    title="Share configuration"
    subtitle={config?.name}
    className="max-w-110"
  >
    {config && <ShareForm key={config.id} config={config} onClose={onClose} />}
  </Dialog>
);

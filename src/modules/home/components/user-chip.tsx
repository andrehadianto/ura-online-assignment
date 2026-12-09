import type { FormEvent } from "react";

import { useState } from "react";

import { Button } from "@/common/components/buttons";
import { TextInput } from "@/common/components/fields/text-input";
import { Popover } from "@/common/components/popover";
import { useMe } from "@/common/hooks/api/useMe";
import { useUpdateMe } from "@/common/hooks/api/useUpdateMe";
import { nicknameSchema } from "@/common/schemas/user";

const hide = (el: HTMLElement) => el.closest<HTMLElement>("[popover]")?.hidePopover();

// "claude #0ab1cd ✎" in the sidebar header. Click to change the name.
export const UserChip = () => {
  const { data: me } = useMe();
  const updateMe = useUpdateMe();
  const [error, setError] = useState<string>();

  // Uncontrolled: the popover stays mounted while hidden, so React state would keep stale typing.
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const parsed = nicknameSchema.safeParse(new FormData(form).get("nickname"));
    if (!parsed.success) return setError(parsed.error.issues[0].message);
    setError(undefined);
    updateMe.mutate(parsed.data, { onSuccess: () => hide(form) });
  };

  return (
    <Popover
      label="Change your name"
      className="flex h-7.5 items-center gap-1.5 rounded-full border border-line px-2 text-xs hover:bg-hover"
      trigger={
        <>
          <span className="font-medium text-slate-900">{me.nickname ?? "anon"}</span>
          <span className="text-slate-400">#{me.tag}</span>
          <span aria-hidden className="text-[11px] text-slate-500">
            ✎
          </span>
        </>
      }
    >
      <form
        key={me.nickname ?? ""}
        onSubmit={submit}
        // Popover closes on any button click inside it; stop that here so errors stay visible.
        onClick={(e) => e.stopPropagation()}
        className="w-68 space-y-2.5 p-2.5"
      >
        <p aria-hidden className="text-[13px] font-semibold text-slate-900">
          Your name
        </p>
        <TextInput
          name="nickname"
          label="Your name"
          hideLabel
          suffix={`#${me.tag}`}
          defaultValue={me.nickname ?? ""}
          maxLength={20}
          error={error}
        />
        <p className="text-xs text-slate-500">People see this on configs you publish.</p>
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            onClick={(e) => {
              e.currentTarget.form?.reset();
              setError(undefined);
              hide(e.currentTarget);
            }}
          >
            Cancel
          </Button>
          <Button type="submit" loading={updateMe.isPending}>
            Save
          </Button>
        </div>
      </form>
    </Popover>
  );
};

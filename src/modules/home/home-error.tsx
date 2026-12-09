import type { ErrorComponentProps } from "@tanstack/react-router";

import { useQueryErrorResetBoundary } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { Button } from "@/common/components/buttons";

// Route errorComponent. Same sidebar colour as the app, one clear way out, raw error tucked away.
export const HomeError = ({ error }: ErrorComponentProps) => {
  const router = useRouter();
  const queryReset = useQueryErrorResetBoundary();
  const [retrying, setRetrying] = useState(false);

  // useSuspenseQuery keeps a failed query in error state; clear it so a retry fetches again.
  useEffect(() => queryReset.reset(), [queryReset]);

  const retry = async () => {
    setRetrying(true);
    await router.invalidate();
    setRetrying(false);
  };

  return (
    <main className="flex h-screen w-screen items-center justify-center bg-panel p-6">
      <div role="alert" className="w-full max-w-100 space-y-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Landscape trees
          </p>
          <h1 className="text-lg font-semibold text-slate-900">
            Couldn't load your configurations
          </h1>
          <p className="text-sm text-slate-600">
            The server didn't send them back. Check your connection, then try again.
          </p>
        </div>

        <div className="flex gap-2">
          <Button loading={retrying} onClick={retry}>
            Try again
          </Button>
          <Button variant="ghost" onClick={() => location.reload()}>
            Reload page
          </Button>
        </div>

        {/* For whoever is debugging; closed by default so it doesn't alarm anyone else. */}
        <details className="text-xs text-slate-500">
          <summary className="cursor-pointer select-none hover:text-slate-700">
            Error details
          </summary>
          <pre className="mt-2 overflow-x-auto rounded-md border border-line bg-surface p-3 whitespace-pre-wrap text-slate-700">
            {error instanceof Error ? error.message : String(error)}
          </pre>
        </details>
      </div>
    </main>
  );
};

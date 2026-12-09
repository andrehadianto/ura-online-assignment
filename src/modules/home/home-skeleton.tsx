import { cn } from "@/libs/cn";

// A grey block. Pulses unless the user asked for reduced motion.
const Bone = ({ className }: { className?: string }) => (
  <span
    className={cn("block animate-pulse rounded bg-line motion-reduce:animate-none", className)}
  />
);

// Same box as ConfigListItem, so cards don't shift when the real ones arrive.
const CardBone = ({ width }: { width: string }) => (
  <div className="flex items-center gap-3 py-2.5 pr-10 pl-3">
    <Bone className="size-7 shrink-0 rounded-md" />
    <div className="flex flex-1 flex-col gap-1.5">
      <Bone className={cn("h-3.5", width)} />
      <Bone className="h-3 w-4/5" />
    </div>
  </div>
);

// Route pendingComponent: the real layout in grey, so loading reads as "filling in", not a blank page.
export const HomeSkeleton = () => (
  <div className="flex h-screen w-screen" aria-busy>
    <p role="status" className="sr-only">
      Loading configurations…
    </p>

    <aside aria-hidden className="flex w-1/3 max-w-120 shrink-0 flex-col bg-panel">
      {/* The title is static, so it's real text from the first frame. */}
      <header className="flex items-start gap-2 p-3">
        <div className="flex-1">
          <h1 className="text-lg font-semibold">Landscape trees</h1>
          <p className="text-xs text-slate-500">Configurations</p>
        </div>
        <Bone className="h-7.5 w-28 rounded-full" />
      </header>

      <div className="flex flex-1 flex-col gap-4 p-3">
        <div className="flex gap-2">
          <Bone className="h-8 flex-1 rounded-md" />
          <Bone className="h-8 w-16 rounded-md" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Bone className="mx-3 my-1.5 h-3 w-24" />
          <CardBone width="w-1/3" />
          <CardBone width="w-1/2" />
        </div>
        <div className="mt-3 flex flex-col gap-1.5">
          <Bone className="mx-3 my-1.5 h-3 w-28" />
          <CardBone width="w-2/5" />
          <CardBone width="w-1/2" />
          <CardBone width="w-1/3" />
        </div>
      </div>
    </aside>

    <main aria-hidden className="flex min-w-0 flex-1 flex-col">
      {/* Map: a flat tint, no fake streets. Pulse is on the blocks only, so the big area stays calm. */}
      <div className="relative min-h-0 flex-1 bg-[#eceae6]">
        <div className="absolute top-4 left-4 flex flex-col gap-1">
          <Bone className="size-8 rounded-md bg-surface" />
          <Bone className="size-8 rounded-md bg-surface" />
        </div>
        <Bone className="absolute top-4 right-4 h-8 w-60 rounded-md bg-surface" />
      </div>
      {/* Table: header + rows, the same 40vh as arcgis-feature-table. */}
      <div className="flex h-[40vh] flex-col border-t border-line bg-surface">
        <div className="flex gap-6 border-b border-line px-4 py-3">
          {["w-16", "w-24", "w-20", "w-14", "w-24"].map((w, i) => (
            <Bone key={i} className={cn("h-3", w)} />
          ))}
        </div>
        {Array.from({ length: 6 }, (_, row) => (
          <div key={row} className="flex gap-6 border-b border-line/60 px-4 py-3">
            {["w-16", "w-24", "w-20", "w-14", "w-24"].map((w, i) => (
              <Bone key={i} className={cn("h-3 opacity-60", w)} />
            ))}
          </div>
        ))}
      </div>
    </main>
  </div>
);

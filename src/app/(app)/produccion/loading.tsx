import { cardClassName } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6" aria-busy="true" aria-label="Cargando producción">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-2">
          <div className="h-7 w-64 animate-pulse rounded bg-black/5" />
          <div className="h-4 w-72 animate-pulse rounded bg-black/5" />
        </div>
        <div className="h-9 w-28 animate-pulse rounded-full bg-black/10" />
      </div>

      <div className={cn(cardClassName, "h-20 animate-pulse p-4")} />

      <div className="flex flex-col gap-3">
        <div className="h-4 w-56 animate-pulse rounded bg-black/5" />
        <div className="h-20 animate-pulse rounded-lg bg-black/5" />
      </div>

      <div className="flex flex-col gap-3">
        <div className="h-4 w-24 animate-pulse rounded bg-black/5" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-lg bg-black/5" />
        ))}
      </div>
    </div>
  );
}

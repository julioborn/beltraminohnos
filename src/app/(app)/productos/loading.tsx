import { cardClassName } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6" aria-busy="true" aria-label="Cargando productos y precios">
      <div className={cn(cardClassName, "flex flex-col gap-6 p-5 sm:p-6")}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-2">
            <div className="h-7 w-56 animate-pulse rounded bg-black/5" />
            <div className="h-4 w-80 animate-pulse rounded bg-black/5" />
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="h-9 w-40 animate-pulse rounded-full bg-black/10" />
            <div className="h-9 w-36 animate-pulse rounded-full bg-black/5" />
            <div className="h-9 w-20 animate-pulse rounded-full bg-black/5" />
          </div>
        </div>
        <div className="h-16 animate-pulse rounded-lg bg-black/5" />
        <div className="flex gap-2">
          <div className="h-9 w-28 animate-pulse rounded-full bg-black/5" />
          <div className="h-9 w-28 animate-pulse rounded-full bg-black/5" />
          <div className="h-9 w-32 animate-pulse rounded-full bg-black/5" />
        </div>
      </div>

      <div className={cn(cardClassName, "flex flex-col gap-3 p-3 sm:p-4")}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-12 animate-pulse rounded-lg bg-black/5" />
        ))}
      </div>
    </div>
  );
}

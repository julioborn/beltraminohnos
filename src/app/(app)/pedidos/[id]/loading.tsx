import { cardClassName } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6" aria-busy="true" aria-label="Cargando nota de pedido">
      <div className="flex flex-col gap-4">
        <div className="h-4 w-32 animate-pulse rounded bg-black/5" />
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="h-3 w-40 animate-pulse rounded bg-black/5" />
            <div className="h-8 w-56 animate-pulse rounded bg-black/10" />
            <div className="h-4 w-48 animate-pulse rounded bg-black/5" />
          </div>
          <div className="flex gap-4">
            <div className="h-10 w-24 animate-pulse rounded-full bg-black/5" />
            <div className="h-10 w-24 animate-pulse rounded-full bg-black/5" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <div className={cn(cardClassName, "flex flex-col gap-3 p-4 sm:p-5")}>
            <div className="h-4 w-24 animate-pulse rounded bg-black/5" />
            <div className="h-28 animate-pulse rounded-lg bg-black/5" />
            <div className="h-28 animate-pulse rounded-lg bg-black/5" />
          </div>
          <div className={cn(cardClassName, "flex flex-col gap-3 p-4 sm:p-5")}>
            <div className="h-4 w-32 animate-pulse rounded bg-black/5" />
            <div className="h-20 animate-pulse rounded-lg bg-black/5" />
          </div>
        </div>
        <div className="flex flex-col gap-6">
          <div className={cn(cardClassName, "flex flex-col gap-3 p-4 sm:p-5")}>
            <div className="h-4 w-20 animate-pulse rounded bg-black/5" />
            <div className="h-9 animate-pulse rounded-full bg-black/5" />
            <div className="h-9 animate-pulse rounded-full bg-black/5" />
          </div>
        </div>
      </div>
    </div>
  );
}

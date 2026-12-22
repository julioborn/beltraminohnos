export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 pb-28 sm:px-6" aria-busy="true" aria-label="Cargando pedidos cercanos">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-2">
          <div className="h-7 w-48 animate-pulse rounded bg-black/5" />
          <div className="h-4 w-72 animate-pulse rounded bg-black/5" />
        </div>
        <div className="flex gap-2">
          <div className="h-9 w-28 animate-pulse rounded-full bg-black/5" />
          <div className="h-9 w-28 animate-pulse rounded-full bg-black/5" />
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-black/10 p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="h-16 animate-pulse rounded-md bg-black/5" />
          <div className="h-16 animate-pulse rounded-md bg-black/5" />
          <div className="h-16 animate-pulse rounded-md bg-black/5" />
        </div>
        <div className="h-9 w-24 animate-pulse rounded-md bg-black/5" />
      </div>

      <div className="flex flex-col gap-3">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="h-16 animate-pulse rounded-lg bg-black/5" />
        ))}
      </div>
    </div>
  );
}

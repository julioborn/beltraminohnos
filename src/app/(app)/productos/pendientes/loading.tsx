export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6" aria-busy="true" aria-label="Cargando pendientes por producto">
      <div className="flex flex-col gap-2">
        <div className="h-4 w-24 animate-pulse rounded bg-black/5" />
        <div className="h-7 w-64 animate-pulse rounded bg-black/5" />
        <div className="h-4 w-80 animate-pulse rounded bg-black/5" />
      </div>

      <div className="flex flex-col gap-4 rounded-lg border border-black/10 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2">
          <div className="h-9 w-48 animate-pulse rounded-md bg-black/5" />
          <div className="h-9 w-28 animate-pulse rounded-full bg-black/5" />
          <div className="h-9 w-28 animate-pulse rounded-full bg-black/5" />
        </div>
        <div className="h-40 animate-pulse rounded-lg bg-black/5" />
        <div className="flex flex-col gap-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-10 animate-pulse rounded bg-black/5" />
          ))}
        </div>
      </div>
    </div>
  );
}

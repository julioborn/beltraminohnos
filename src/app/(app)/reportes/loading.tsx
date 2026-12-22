export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6" aria-busy="true" aria-label="Cargando reportes">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-2">
          <div className="h-7 w-32 animate-pulse rounded bg-black/5" />
          <div className="h-4 w-48 animate-pulse rounded bg-black/5" />
        </div>
        <div className="flex gap-2">
          <div className="h-9 w-40 animate-pulse rounded-lg bg-black/10" />
          <div className="h-9 w-32 animate-pulse rounded-lg bg-black/5" />
        </div>
      </div>

      <div className="h-24 animate-pulse rounded-lg bg-black/5" />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-2xl bg-black/5" />
        ))}
      </div>
    </div>
  );
}

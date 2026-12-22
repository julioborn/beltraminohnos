export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6" aria-busy="true" aria-label="Cargando repartos">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-2">
          <div className="h-7 w-32 animate-pulse rounded bg-black/5" />
          <div className="h-4 w-80 animate-pulse rounded bg-black/5" />
        </div>
        <div className="h-10 w-36 animate-pulse rounded-full bg-black/10" />
      </div>

      <div className="flex flex-col gap-3">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="h-16 animate-pulse rounded-lg bg-black/5" />
        ))}
      </div>
    </div>
  );
}

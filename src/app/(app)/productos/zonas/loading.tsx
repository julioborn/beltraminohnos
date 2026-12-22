export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6" aria-busy="true" aria-label="Cargando zonas">
      <div className="flex flex-col gap-2">
        <div className="h-4 w-24 animate-pulse rounded bg-black/5" />
        <div className="h-7 w-32 animate-pulse rounded bg-black/5" />
        <div className="h-4 w-96 animate-pulse rounded bg-black/5" />
      </div>

      <div className="btm-card h-16 animate-pulse p-4 sm:p-5" />

      <div className="flex flex-col gap-2 rounded-lg border border-black/10 p-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-9 animate-pulse rounded bg-black/5" />
        ))}
      </div>
    </div>
  );
}

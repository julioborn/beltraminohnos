export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6" aria-busy="true" aria-label="Cargando actualizar lista de precios">
      <div className="h-4 w-48 animate-pulse rounded bg-black/5" />
      <div className="btm-card flex flex-col gap-4 p-5 sm:p-6">
        <div className="flex flex-col gap-2">
          <div className="h-7 w-72 animate-pulse rounded bg-black/5" />
          <div className="h-4 w-96 animate-pulse rounded bg-black/5" />
        </div>
        <div className="h-36 animate-pulse rounded-lg bg-black/5" />
        <div className="h-9 w-32 animate-pulse self-end rounded-md bg-black/10" />
      </div>
    </div>
  );
}

import Link from "next/link";
import { getOrderNotesNearby, type NearbyFilters } from "@/lib/data/nearby";
import { getMasterData } from "@/lib/data/master-data";
import { cardClassName } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { DestinoSelect } from "../pedidos/nuevo/destino-select";
import { NearbyResults } from "./nearby-results";

export default async function CercanosPage({
  searchParams,
}: {
  searchParams: Promise<NearbyFilters & { paraReparto?: string }>;
}) {
  const params = await searchParams;
  const paraReparto = params.paraReparto === "1";

  const [{ results, excludedCount, radioKm, mode, totalCount, page, totalPages }, masterData] = await Promise.all([
    getOrderNotesNearby(params),
    getMasterData(),
  ]);

  const qs = new URLSearchParams(
    Object.entries(params).filter(([k, v]) => v && k !== "page") as [string, string][],
  ).toString();
  const hasAnyFilter = Boolean(params.provincia || params.localidad || params.radio || params.estado_logistica);

  function pageHref(targetPage: number) {
    const sp = new URLSearchParams(qs);
    if (targetPage > 1) sp.set("page", String(targetPage));
    const s = sp.toString();
    return `/cercanos${s ? `?${s}` : ""}`;
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 pb-28 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight text-btm-navy">
            Pedidos cercanos
          </h1>
          <p className="text-sm text-btm-black/60">
            Notas de pedido dentro de un radio de una localidad, para armar repartos.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={`/cercanos/export/pdf${qs ? `?${qs}` : ""}`}
            className="rounded-full border border-btm-navy px-4 py-2.5 font-display text-xs font-bold uppercase tracking-wide text-btm-navy hover:bg-btm-navy hover:text-white"
          >
            Exportar PDF
          </a>
          <a
            href={`/cercanos/export/excel${qs ? `?${qs}` : ""}`}
            className="rounded-full border border-btm-navy px-4 py-2.5 font-display text-xs font-bold uppercase tracking-wide text-btm-navy hover:bg-btm-navy hover:text-white"
          >
            Exportar Excel
          </a>
        </div>
      </div>

      {paraReparto && (
        <div className="flex items-start gap-3 rounded-lg border border-btm-navy/20 bg-btm-navy/5 p-4">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-btm-navy font-display text-xs font-bold text-white">
            !
          </span>
          <p className="text-sm text-btm-black/80">
            <span className="font-semibold text-btm-navy">Armando un reparto:</span> tildá el casillero de cada nota
            que quieras agrupar. Cuando elijas al menos una, abajo de la pantalla va a aparecer el botón{" "}
            <span className="font-semibold">Crear reparto</span>.
          </p>
        </div>
      )}

      <form key={qs} method="get" className={cn(cardClassName, "flex flex-col gap-4 p-4")}>
        {paraReparto && <input type="hidden" name="paraReparto" value="1" />}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <DestinoSelect defaultProvincia={params.provincia} defaultLocalidad={params.localidad} allowAll />

          <div className="flex flex-col gap-1">
            <label htmlFor="radio" className="text-xs font-semibold uppercase tracking-wide text-btm-black/70">
              Radio (km)
            </label>
            <input
              id="radio"
              type="number"
              name="radio"
              min={1}
              defaultValue={params.radio ?? "100"}
              className="rounded-md border border-black/15 px-3 py-2 text-sm focus:border-btm-navy focus:outline-none focus:ring-1 focus:ring-btm-navy"
            />
            <p className="text-[11px] text-btm-black/40">Solo se usa si elegís provincia y localidad.</p>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="estado_logistica" className="text-xs font-semibold uppercase tracking-wide text-btm-black/70">
              Estado pedido
            </label>
            <select
              id="estado_logistica"
              name="estado_logistica"
              defaultValue={params.estado_logistica ?? ""}
              className="rounded-md border border-black/15 bg-white px-3 py-2 text-sm focus:border-btm-navy focus:outline-none focus:ring-1 focus:ring-btm-navy"
            >
              <option value="">Todos</option>
              <option value="PENDIENTE">Pendiente</option>
              <option value="PARCIAL">Parcial</option>
              <option value="ENTREGADO">Entregado</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            className="cursor-pointer rounded-md bg-btm-navy px-5 py-2 text-sm font-semibold text-white hover:bg-btm-red"
          >
            Buscar
          </button>
          {hasAnyFilter && (
            <Link
              href={`/cercanos${paraReparto ? "?paraReparto=1" : ""}`}
              className="flex items-center justify-center rounded-md border border-black/15 px-4 py-2 text-sm font-semibold text-btm-black/70 hover:bg-black/5"
            >
              Limpiar
            </Link>
          )}
        </div>
      </form>

      {mode === "sin-centro" && (
        <p className="rounded-lg border border-btm-red/30 bg-btm-red/5 px-4 py-8 text-center text-btm-red">
          No pudimos ubicar esa localidad. Probá elegirla de nuevo.
        </p>
      )}

      {mode !== "sin-centro" && (
        <>
          {excludedCount > 0 && mode === "radio" && (
            <p className="text-xs text-btm-black/50">
              {excludedCount} nota{excludedCount === 1 ? "" : "s"} sin ubicación cargada, no incluida{excludedCount === 1 ? "" : "s"} en este radio.
            </p>
          )}

          <NearbyResults results={results} choferes={masterData.choferes} camiones={masterData.camiones} />

          {totalCount > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-btm-black/50">
                Página {page} de {totalPages} · {totalCount} nota{totalCount === 1 ? "" : "s"}
                {mode === "radio" ? ` dentro de ${radioKm} km.` : mode === "provincia" ? ` en ${params.provincia}.` : "."}
              </p>
              {totalPages > 1 && (
                <div className="flex items-center gap-2">
                  {page > 1 ? (
                    <Link
                      href={pageHref(page - 1)}
                      className="rounded-md border border-black/15 px-4 py-2 text-sm font-semibold text-btm-black/70 hover:bg-black/5"
                    >
                      Anterior
                    </Link>
                  ) : (
                    <span className="cursor-not-allowed rounded-md border border-black/10 px-4 py-2 text-sm font-semibold text-btm-black/30">
                      Anterior
                    </span>
                  )}
                  {page < totalPages ? (
                    <Link
                      href={pageHref(page + 1)}
                      className="rounded-md border border-black/15 px-4 py-2 text-sm font-semibold text-btm-black/70 hover:bg-black/5"
                    >
                      Siguiente
                    </Link>
                  ) : (
                    <span className="cursor-not-allowed rounded-md border border-black/10 px-4 py-2 text-sm font-semibold text-btm-black/30">
                      Siguiente
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

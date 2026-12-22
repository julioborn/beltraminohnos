import Link from "next/link";
import { getRepartos } from "@/lib/data/repartos";
import { getMasterData } from "@/lib/data/master-data";
import { RepartosList } from "./repartos-list";

export default async function RepartosPage() {
  const [repartos, masterData] = await Promise.all([getRepartos(), getMasterData()]);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight text-btm-navy">
            Repartos
          </h1>
          <p className="text-sm text-btm-black/60">
            Un reparto agrupa notas de pedido cercanas entre sí para asignarles chofer y flota juntas.
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <Link
            href="/cercanos?paraReparto=1"
            className="rounded-full bg-btm-navy px-6 py-2.5 font-display text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-btm-red"
          >
            + Armar reparto
          </Link>
          <p className="text-[11px] text-btm-black/40">Te lleva a Pedidos cercanos a elegir las notas</p>
        </div>
      </div>

      <RepartosList repartos={repartos} choferes={masterData.choferes} camiones={masterData.camiones} />
    </div>
  );
}

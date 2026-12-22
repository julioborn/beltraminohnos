"use client";

import { useState, useTransition } from "react";
import { LogisticaBadge, ProduccionBadge } from "@/components/estado-badge";
import {
  marcarItemFabricado,
  marcarItemEntregado,
  revertirItemFabricado,
  revertirItemEntregado,
} from "@/lib/actions/order-notes";

type ItemStatus = {
  id: string;
  estado_produccion: "PENDIENTE" | "PARCIAL" | "FABRICADO";
  estado_logistica: "PENDIENTE" | "PARCIAL" | "ENTREGADO";
};

const CAPTION = "text-[10px] font-semibold uppercase tracking-wide text-btm-black/40";
const BUTTON_BASE =
  "cursor-pointer rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide disabled:cursor-wait disabled:opacity-50";
const BUTTON_PRIMARY = `${BUTTON_BASE} border-btm-navy text-btm-navy hover:bg-btm-navy hover:text-white`;
const BUTTON_GHOST = `${BUTTON_BASE} border-black/20 text-btm-black/60 hover:border-btm-red hover:text-btm-red`;

// Separadas en dos componentes (en vez de uno con las 4 acciones mezcladas)
// para que producción y entrega se puedan mostrar como dos columnas propias
// en la tabla/tarjeta — cada una con su estado y su única acción posible, en
// vez de un combo de badges y botones todos en una misma línea.
export function ProduccionCell({ orderId, item }: { orderId: string; item: ItemStatus }) {
  const [pending, startTransition] = useTransition();
  const [acting, setActing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canFabricar = item.estado_produccion === "PENDIENTE";
  const canRevertir = item.estado_produccion === "FABRICADO" && item.estado_logistica !== "ENTREGADO";

  function run(action: () => Promise<void>) {
    setError(null);
    setActing(true);
    startTransition(async () => {
      try {
        await action();
      } catch (e) {
        setError(e instanceof Error ? e.message : "No se pudo actualizar el estado.");
      } finally {
        setActing(false);
      }
    });
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span className={CAPTION}>Producción</span>
      <ProduccionBadge estado={item.estado_produccion} />
      {/* Alto fijo: que haya o no botón, la fila no cambia de tamaño */}
      <div className="flex min-h-[26px] items-center">
        {canFabricar && (
          <button type="button" disabled={pending} onClick={() => run(() => marcarItemFabricado(orderId, item.id))} className={BUTTON_PRIMARY}>
            {acting ? "Marcando…" : "Fabricar"}
          </button>
        )}
        {canRevertir && (
          <button type="button" disabled={pending} onClick={() => run(() => revertirItemFabricado(orderId, item.id))} className={BUTTON_GHOST}>
            {acting ? "Deshaciendo…" : "Deshacer"}
          </button>
        )}
      </div>
      {error && <p className="text-[10px] text-btm-red">{error}</p>}
    </div>
  );
}

export function EntregaCell({ orderId, item }: { orderId: string; item: ItemStatus }) {
  const [pending, startTransition] = useTransition();
  const [acting, setActing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canEntregar = item.estado_logistica === "PENDIENTE" && item.estado_produccion === "FABRICADO";
  const canRevertir = item.estado_logistica === "ENTREGADO";

  function run(action: () => Promise<void>) {
    setError(null);
    setActing(true);
    startTransition(async () => {
      try {
        await action();
      } catch (e) {
        setError(e instanceof Error ? e.message : "No se pudo actualizar el estado.");
      } finally {
        setActing(false);
      }
    });
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span className={CAPTION}>Entrega</span>
      <LogisticaBadge estado={item.estado_logistica} />
      {/* Alto fijo: que haya o no botón, la fila no cambia de tamaño */}
      <div className="flex min-h-[26px] items-center">
        {canEntregar && (
          <button type="button" disabled={pending} onClick={() => run(() => marcarItemEntregado(orderId, item.id))} className={BUTTON_PRIMARY}>
            {acting ? "Marcando…" : "Entregar"}
          </button>
        )}
        {canRevertir && (
          <button type="button" disabled={pending} onClick={() => run(() => revertirItemEntregado(orderId, item.id))} className={BUTTON_GHOST}>
            {acting ? "Deshaciendo…" : "Deshacer"}
          </button>
        )}
      </div>
      {error && <p className="text-[10px] text-btm-red">{error}</p>}
    </div>
  );
}

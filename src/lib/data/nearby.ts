import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";
import { resolveLocality } from "@/lib/geo/resolve-locality";
import { haversineKm } from "@/lib/geo/distance";
import { LIST_SELECT_BASE } from "./orders";

type LogisticaEstado = Database["public"]["Enums"]["logistica_status"];

export type NearbyFilters = {
  provincia?: string;
  localidad?: string;
  radio?: string;
  estado_logistica?: string;
  page?: string;
};

export type NearbyMode = "todas" | "provincia" | "radio" | "sin-centro";

export const NEARBY_PAGE_SIZE = 30;

const DEFAULT_RADIO_KM = 100;

function pairKey(provincia: string, localidad: string) {
  return `${provincia}␟${localidad}`;
}

async function fetchCandidateNotes(estadoLogistica?: string) {
  const supabase = await createClient();
  let query = supabase
    .from("order_notes")
    .select(`${LIST_SELECT_BASE}, items:order_items(id, cantidad, tipo_envase, precio_unitario, product:products(name))`)
    .order("fecha", { ascending: false });

  if (estadoLogistica) {
    query = query.eq("estado_logistica", estadoLogistica as LogisticaEstado);
  }

  const { data } = await query.limit(2000);
  return data ?? [];
}

export async function getOrderNotesNearby(filters: NearbyFilters) {
  const radioKm = Number(filters.radio) || DEFAULT_RADIO_KM;
  const page = Math.max(1, Number(filters.page) || 1);

  let mode: NearbyMode;
  let center: Awaited<ReturnType<typeof resolveLocality>> = null;
  let excludedCount = 0;
  let allResults: Array<Awaited<ReturnType<typeof fetchCandidateNotes>>[number] & { distancia_km: number | null }> = [];

  // Provincia en "Todas" (sin seleccionar) → sin filtro geográfico, todas las notas.
  if (!filters.provincia) {
    mode = "todas";
    const notes = await fetchCandidateNotes(filters.estado_logistica);
    allResults = notes.map((n) => ({ ...n, distancia_km: null }));
  } else if (!filters.localidad) {
    // Provincia elegida pero localidad en "Todas" → todas las notas de esa provincia, sin radio.
    mode = "provincia";
    const notes = await fetchCandidateNotes(filters.estado_logistica);
    allResults = notes.filter((n) => n.provincia === filters.provincia).map((n) => ({ ...n, distancia_km: null }));
  } else {
    const resolvedCenter = await resolveLocality(filters.provincia, filters.localidad);
    if (!resolvedCenter) {
      mode = "sin-centro";
    } else {
      mode = "radio";
      center = resolvedCenter;
      const notes = await fetchCandidateNotes(filters.estado_logistica);

      const uniquePairs = new Map<string, { provincia: string; localidad: string }>();
      for (const n of notes) {
        if (n.provincia && n.localidad) {
          uniquePairs.set(pairKey(n.provincia, n.localidad), { provincia: n.provincia, localidad: n.localidad });
        }
      }

      const coordsByPair = new Map<string, Awaited<ReturnType<typeof resolveLocality>>>();
      for (const [key, { provincia, localidad }] of uniquePairs) {
        coordsByPair.set(key, await resolveLocality(provincia, localidad));
      }

      const withDistance: Array<(typeof notes)[number] & { distancia_km: number }> = [];
      for (const n of notes) {
        const coords = n.provincia && n.localidad ? coordsByPair.get(pairKey(n.provincia, n.localidad)) : null;
        if (!coords) {
          excludedCount++;
          continue;
        }
        const distancia_km = haversineKm(center, coords);
        if (distancia_km <= radioKm) {
          withDistance.push({ ...n, distancia_km });
        }
      }

      withDistance.sort((a, b) => a.distancia_km - b.distancia_km);
      allResults = withDistance;
    }
  }

  const totalCount = allResults.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / NEARBY_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const results = allResults.slice((currentPage - 1) * NEARBY_PAGE_SIZE, currentPage * NEARBY_PAGE_SIZE);

  return { center, results, excludedCount, radioKm, mode, totalCount, page: currentPage, totalPages };
}

import { createClient } from "@/lib/supabase/server";

export type ProduccionFilters = {
  desde?: string;
  hasta?: string;
  operador?: string;
};

export async function getFormulas() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("formulas")
    .select("id, codigo, nombre, set_total_kg")
    .eq("active", true)
    .order("nombre");
  return data ?? [];
}

export const FORMULAS_ADMIN_PAGE_SIZE = 20;

// Para la pantalla de administración de fórmulas: todas (activas e
// inactivas, a diferencia de getFormulas que solo trae las activas para el
// combobox de carga) con su desglose de ingredientes. Pagina del lado de la
// base de datos (.range) en vez de traer todas las fórmulas con sus
// ingredientes y recortar acá — con "muchísimas" fórmulas cargadas esa traída
// completa era justo lo que hacía sentir pesado el botón "Fórmulas".
export async function getFormulasAdminPage(page: number, pageSize: number = FORMULAS_ADMIN_PAGE_SIZE) {
  const supabase = await createClient();
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, count } = await supabase
    .from("formulas")
    .select("id, codigo, nombre, set_total_kg, active, formula_ingredientes(id, item, plataforma, producto, set_kg)", {
      count: "exact",
    })
    .order("nombre")
    .range(from, to);

  const formulas = (data ?? []).map((f) => ({
    ...f,
    formula_ingredientes: [...f.formula_ingredientes].sort((a, b) => a.item - b.item),
  }));

  return { formulas, totalCount: count ?? 0 };
}

// "plataforma" y "producto" son texto libre en formula_ingredientes (sin
// tabla maestra) — se sugiere lo ya usado en otras fórmulas para mantener
// la ortografía consistente, igual que el cliente en Pedidos.
export async function getFormulaIngredienteOptions() {
  const supabase = await createClient();
  const { data } = await supabase.from("formula_ingredientes").select("plataforma, producto");

  const plataformas = new Set<string>();
  const productos = new Set<string>();
  for (const row of data ?? []) {
    if (row.plataforma) plataformas.add(row.plataforma);
    if (row.producto) productos.add(row.producto);
  }

  return {
    plataformas: Array.from(plataformas).sort((a, b) => a.localeCompare(b, "es")),
    productos: Array.from(productos).sort((a, b) => a.localeCompare(b, "es")),
  };
}

// Computadora única en planta, cuenta compartida: el operador que carga el
// turno se elige de esta lista (no hay un login por persona), no se infiere
// del usuario autenticado.
export async function getOperadoresFabrica() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("operadores_fabrica")
    .select("id, nombre")
    .eq("active", true)
    .order("nombre");
  return data ?? [];
}

const TURNO_SELECT = `id, numero, fecha, hora_ingreso, hora_salida, firma_confirmada, finalizado,
  estado_conos_silos, estado_limpieza, operador_anterior, engrase_rolo_hs, engrase_eje_prensa_hs,
  observaciones, created_at,
  operador:operadores_fabrica(id, nombre),
  turno_empleados(id, nombre, hora_ingreso, hora_salida, firma_confirmada),
  turno_paradas(id, tipo, detalle, minutos),
  producciones(id, numero, kg_objetivo, kg_producido_real, tipo_envase, partida, tipo_alimento,
    ciclos_completados, granel_kg, bolsas_cantidad, rotulo_bolsas, stock_granel_kg, stock_bolsas_cantidad,
    bolsas_embolsadas, continua_produccion_id,
    formula:formulas(id, codigo, nombre, set_total_kg, formula_ingredientes(id, plataforma, item, producto, set_kg)),
    produccion_reemplazos(id, reemplazo, motivo, autorizo))`;

export async function getTurnos(filters: ProduccionFilters = {}) {
  const supabase = await createClient();
  let query = supabase
    .from("turnos")
    .select(TURNO_SELECT)
    .order("fecha", { ascending: false })
    .order("created_at", { ascending: false });

  if (filters.desde) query = query.gte("fecha", filters.desde);
  if (filters.hasta) query = query.lte("fecha", filters.hasta);
  if (filters.operador) query = query.eq("operador_id", filters.operador);

  const { data } = await query.limit(200);
  return data ?? [];
}

export async function getTurnoDetalle(id: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("turnos").select(TURNO_SELECT).eq("id", id).maybeSingle();
  return data;
}

// La PC de fábrica usa una sola cuenta compartida, así que "mis turnos" acá
// significa "los últimos turnos cargados desde esta cuenta" (created_by),
// no los de un operador puntual — eso ahora se elige por turno, no por login.
export async function getTurnosRecientesDeCuenta(createdBy: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("turnos")
    .select(TURNO_SELECT)
    .eq("created_by", createdBy)
    .order("fecha", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(30);
  return data ?? [];
}

export type ConsumoInsumo = { producto: string; kgConsumidos: number };

// El consumo no se guarda: se calcula igual que el saldo de consignaciones —
// factor = kg_producido_real / set_total_kg de la fórmula, aplicado a cada
// ingrediente de esa fórmula. Por construcción, la suma de todos los insumos
// consumidos da exactamente el total de kg de producto terminado (la regla
// que pidió el dueño).
export async function getConsumoMateriaPrima(filters: Pick<ProduccionFilters, "desde" | "hasta"> = {}): Promise<{
  insumos: ConsumoInsumo[];
  totalKgProducido: number;
}> {
  const supabase = await createClient();

  let produccionesQuery = supabase
    .from("producciones")
    .select("kg_producido_real, formula_id, turno:turnos!inner(fecha)")
    .not("kg_producido_real", "is", null)
    .not("formula_id", "is", null);

  if (filters.desde) produccionesQuery = produccionesQuery.gte("turno.fecha", filters.desde);
  if (filters.hasta) produccionesQuery = produccionesQuery.lte("turno.fecha", filters.hasta);

  const { data: producciones } = await produccionesQuery;
  const rows = producciones ?? [];

  if (rows.length === 0) return { insumos: [], totalKgProducido: 0 };

  const formulaIds = Array.from(new Set(rows.map((r) => r.formula_id).filter((id): id is string => Boolean(id))));
  const { data: ingredientes } = await supabase
    .from("formula_ingredientes")
    .select("formula_id, producto, set_kg")
    .in("formula_id", formulaIds);

  const { data: formulas } = await supabase.from("formulas").select("id, set_total_kg").in("id", formulaIds);
  const setTotalByFormula = new Map((formulas ?? []).map((f) => [f.id, f.set_total_kg]));
  const ingredientesByFormula = new Map<string, { producto: string; set_kg: number }[]>();
  for (const ing of ingredientes ?? []) {
    const list = ingredientesByFormula.get(ing.formula_id) ?? [];
    list.push({ producto: ing.producto, set_kg: ing.set_kg });
    ingredientesByFormula.set(ing.formula_id, list);
  }

  const consumoMap = new Map<string, number>();
  let totalKgProducido = 0;

  for (const row of rows) {
    if (!row.formula_id || row.kg_producido_real == null) continue;
    const setTotal = setTotalByFormula.get(row.formula_id);
    if (!setTotal) continue;
    const factor = row.kg_producido_real / setTotal;
    totalKgProducido += row.kg_producido_real;

    for (const ing of ingredientesByFormula.get(row.formula_id) ?? []) {
      const consumo = factor * ing.set_kg;
      consumoMap.set(ing.producto, (consumoMap.get(ing.producto) ?? 0) + consumo);
    }
  }

  const insumos = Array.from(consumoMap.entries())
    .map(([producto, kgConsumidos]) => ({ producto, kgConsumidos }))
    .sort((a, b) => b.kgConsumidos - a.kgConsumidos);

  return { insumos, totalKgProducido };
}

// Peso estándar de bolsa, confirmado por el dueño: 30kg para la mayoría,
// 25kg para las fórmulas de equinos (se distinguen por nombre — todas
// arrancan con "EQUINO"). Si cargan "Bolsas (cantidad)" a mano, eso manda
// por sobre esta estimación.
function kgPorBolsaEstimado(formulaNombre: string): number {
  return formulaNombre.toUpperCase().includes("EQUINO") ? 25 : 30;
}

export type PendienteEmbolsar = {
  produccionId: string;
  formulaCodigo: string;
  formulaNombre: string;
  turnoNumero: string;
  turnoFecha: string;
  bolsasTotales: number;
  bolsasTotalesEsEstimado: boolean;
  bolsasEmbolsadas: number;
  bolsasPendientes: number;
};

// Cuando un producto en modalidad Bolsa no se termina de embolsar en el
// mismo turno, lo que queda sin embolsar se "arrastra": cada continuación
// (continua_produccion_id) suma a lo ya embolsado del original, sin tocar el
// turno viejo (que puede estar finalizado). El pendiente se mide en bolsas
// (no en kg) porque así es como lo cuentan en planta — si no cargaron
// "Bolsas (cantidad)" a mano, se estima dividiendo los kg producidos por el
// peso estándar de bolsa.
export async function getPendientesEmbolsar(excludeTurnoId?: string): Promise<PendienteEmbolsar[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("producciones")
    .select(
      `id, turno_id, kg_producido_real, bolsas_cantidad, bolsas_embolsadas, continua_produccion_id,
       formula:formulas(codigo, nombre),
       turno:turnos(numero, fecha)`,
    )
    .eq("tipo_envase", "BOLSA");

  const rows = data ?? [];
  if (rows.length === 0) return [];

  const childrenByParent = new Map<string, typeof rows>();
  for (const r of rows) {
    if (r.continua_produccion_id) {
      const list = childrenByParent.get(r.continua_produccion_id) ?? [];
      list.push(r);
      childrenByParent.set(r.continua_produccion_id, list);
    }
  }

  const roots = rows.filter((r) => !r.continua_produccion_id && r.kg_producido_real != null);

  const pendientes: PendienteEmbolsar[] = [];
  for (const root of roots) {
    if (!root.formula || !root.turno) continue;
    let totalEmbolsadas = root.bolsas_embolsadas ?? 0;
    const stack = [...(childrenByParent.get(root.id) ?? [])];
    while (stack.length > 0) {
      const node = stack.pop()!;
      totalEmbolsadas += node.bolsas_embolsadas ?? 0;
      for (const child of childrenByParent.get(node.id) ?? []) stack.push(child);
    }
    const bolsasTotalesEsEstimado = root.bolsas_cantidad == null;
    const bolsasTotales =
      root.bolsas_cantidad ?? Math.round((root.kg_producido_real ?? 0) / kgPorBolsaEstimado(root.formula.nombre));
    const bolsasPendientes = bolsasTotales - totalEmbolsadas;
    if (bolsasPendientes > 0 && root.turno_id !== excludeTurnoId) {
      pendientes.push({
        produccionId: root.id,
        formulaCodigo: root.formula.codigo,
        formulaNombre: root.formula.nombre,
        turnoNumero: root.turno.numero,
        turnoFecha: root.turno.fecha,
        bolsasTotales,
        bolsasTotalesEsEstimado,
        bolsasEmbolsadas: totalEmbolsadas,
        bolsasPendientes,
      });
    }
  }

  return pendientes.sort((a, b) => a.turnoFecha.localeCompare(b.turnoFecha));
}

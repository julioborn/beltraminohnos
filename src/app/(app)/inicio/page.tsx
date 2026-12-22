import Image from "next/image";
import Link from "next/link";
import { BrandTexture } from "@/components/brand-texture";
import { cardClassName } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { getAuthUser, getProfileRole, hasFullAccess } from "@/lib/auth/role";
import { getSucursalByProfileId } from "@/lib/data/consignaciones";
import { createClient } from "@/lib/supabase/server";

const ROW_1 = [
  {
    href: "/pedidos",
    label: "Pedidos",
    description: "Notas de pedido y seguimiento",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
        <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
        <path d="M8 12h8M8 16h5" />
      </svg>
    ),
  },
  {
    href: "/cercanos",
    label: "Pedidos cercanos",
    description: "Encontrá notas cercanas entre sí",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <path d="M21 10c0 6-9 12-9 12s-9-6-9-12a9 9 0 0 1 18 0Z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    ),
  },
  {
    href: "/repartos",
    label: "Repartos",
    description: "Armá y consultá repartos de entrega",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <path d="M21 8l-9-5-9 5 9 5 9-5Z" />
        <path d="M3 8v8l9 5 9-5V8" />
        <path d="M12 13v8" />
      </svg>
    ),
  },
];

const ROW_2 = [
  {
    href: "/productos",
    label: "Productos",
    description: "Catálogo, estado y lista de precios por zona",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <path d="M9 7c0-2.5 1.3-4 3-4s3 1.5 3 4" />
        <path d="M7 7h10l1.2 12.6a2 2 0 0 1-2 2.4H7.8a2 2 0 0 1-2-2.4L7 7Z" />
        <path d="M9.5 11h5M9.3 15h5.4" />
      </svg>
    ),
  },
  {
    href: "/productos/pendientes",
    label: "Pendientes por producto",
    description: "Toneladas pendientes de fabricación y entrega, día por día",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <path d="M6 2h12M6 22h12" />
        <path d="M6 2c0 6 6 8 6 8s6-2 6-8M6 22c0-6 6-8 6-8s6 2 6 8" />
      </svg>
    ),
  },
  {
    href: "/produccion",
    label: "Producción",
    description: "Turnos de fábrica y consumo de materia prima",
    fullAccessOnly: true,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <path d="M4 21V9l8-6 8 6v12" />
        <path d="M9 21v-6h6v6" />
        <path d="M9 14V9h6v5" />
      </svg>
    ),
  },
];

// Análisis: los tres miran hacia atrás con números (ventas, tendencias,
// por cliente puntual) — a diferencia del resto de las filas, que son
// herramientas de uso diario.
const ROW_3 = [
  {
    href: "/reportes",
    label: "Reportes",
    description: "Ventas por cliente, producto, vendedor y zona",
    fullAccessOnly: true,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
        <path d="M14 2v6h6" />
        <path d="M16 13H8M16 17H8M10 9H8" />
      </svg>
    ),
  },
  {
    href: "/estadisticas",
    label: "Estadísticas",
    description: "Facturación, tendencias y rankings",
    fullAccessOnly: true,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <path d="M18 20V10M12 20V4M6 20v-6" />
      </svg>
    ),
  },
  {
    href: "/reportes/clientes",
    label: "Informe por cliente",
    description: "Entregado, pendiente y total por cliente y producto",
    fullAccessOnly: true,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <circle cx="7" cy="7" r="3" />
        <path d="M2.5 20a4.5 4.5 0 0 1 9 0" />
        <path d="M15 20v-4M18.5 20v-7M22 20v-2" />
      </svg>
    ),
  },
];

// Comercial y equipo: cotizar, las sucursales que venden a consignación, y
// quién hace que todo eso funcione (vendedores, choferes, flota).
const ROW_4 = [
  {
    href: "/cotizaciones",
    label: "Cotizaciones",
    description: "Armar y descargar una cotización en PDF",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <path d="M12.586 2.586a2 2 0 0 0-1.414-.586H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l9 9a2 2 0 0 0 2.828 0l7.172-7.172a2 2 0 0 0 0-2.828l-9-9Z" />
        <circle cx="7.5" cy="7.5" r="1.25" />
      </svg>
    ),
  },
  {
    href: "/consignaciones",
    label: "Consignaciones",
    description: "Mercadería en consignación por sucursal",
    fullAccessOnly: true,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <rect x="3" y="7" width="18" height="14" rx="2" />
        <path d="M3 11h18" />
        <path d="M8 3h8l2 4H6l2-4Z" />
      </svg>
    ),
  },
  {
    href: "/personal",
    label: "Personal",
    description: "Vendedores, choferes y flota",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <circle cx="9" cy="8" r="3.25" />
        <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
        <circle cx="17.5" cy="8.5" r="2.5" />
        <path d="M16 13.2a5.5 5.5 0 0 1 5.5 6.3" />
      </svg>
    ),
  },
];

const MI_SUCURSAL_CARD = {
  href: "/consignaciones/mi-sucursal",
  label: "Consignaciones",
  description: "Cargar movimientos y ver tu saldo",
  icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
      <rect x="3" y="7" width="18" height="14" rx="2" />
      <path d="M3 11h18" />
      <path d="M8 3h8l2 4H6l2-4Z" />
    </svg>
  ),
};

const PRODUCCION_ADMIN_CARD = {
  href: "/produccion",
  label: "Producción",
  description: "Turnos de fábrica y consumo de materia prima",
  icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
      <path d="M4 21V9l8-6 8 6v12" />
      <path d="M9 21v-6h6v6" />
      <path d="M9 14V9h6v5" />
    </svg>
  ),
};

function HomeCard({
  href,
  label,
  description,
  icon,
  accent = "red",
}: {
  href: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  accent?: "red" | "navy";
}) {
  const accentClasses =
    accent === "red"
      ? "bg-btm-red/10 text-btm-red shadow-[0_4px_14px_-4px_rgba(223,9,20,0.35)] group-hover:bg-btm-red group-hover:text-white"
      : "bg-btm-navy/10 text-btm-navy shadow-[0_4px_14px_-4px_rgba(20,29,58,0.25)] group-hover:bg-btm-navy group-hover:text-white";

  return (
    <Link
      href={href}
      className={cn(cardClassName, "btm-card-hover group flex flex-col items-center gap-1.5 px-2 py-4 text-center sm:gap-3 sm:px-5 sm:py-7")}
    >
      <span className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors sm:h-12 sm:w-12 [&_svg]:h-4 [&_svg]:w-4 sm:[&_svg]:h-5 sm:[&_svg]:w-5 ${accentClasses}`}>
        {icon}
      </span>
      <span className="font-display text-[11px] font-extrabold uppercase tracking-wide text-btm-navy sm:text-sm">
        {label}
      </span>
      <span className="hidden text-xs text-btm-black/50 sm:block">{description}</span>
    </Link>
  );
}

// Eyebrow + línea: hace visible la agrupación temática de las cards de abajo
// (antes solo existía en el orden del código, el usuario no tenía forma de
// saber que las filas comparten un tema). Estructura, no decoración.
function HomeSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3 px-1">
        <span className="shrink-0 font-display text-[10px] font-bold uppercase tracking-[0.2em] text-btm-navy/45 sm:text-[11px]">
          {title}
        </span>
        <span className="h-px flex-1 bg-btm-navy/10" aria-hidden />
      </div>
      <div className="grid grid-cols-3 gap-2 sm:gap-4">{children}</div>
    </div>
  );
}

export default async function InicioPage() {
  const role = await getProfileRole();
  const fullAccess = hasFullAccess(role);
  const row2 = fullAccess ? ROW_2 : ROW_2.filter((item) => !item.fullAccessOnly);
  const row3 = fullAccess ? ROW_3 : ROW_3.filter((item) => !item.fullAccessOnly);

  const user = await getAuthUser();
  const misucursal = user ? await getSucursalByProfileId(user.id) : null;

  let veProduccion = false;
  if (user && !fullAccess) {
    const supabase = await createClient();
    const { data: profile } = await supabase.from("profiles").select("ve_produccion").eq("id", user.id).single();
    veProduccion = profile?.ve_produccion ?? false;
  }

  const row4 = [
    ...(fullAccess ? ROW_4 : ROW_4.filter((item) => !item.fullAccessOnly)),
    ...(misucursal ? [MI_SUCURSAL_CARD] : []),
    ...(veProduccion ? [PRODUCCION_ADMIN_CARD] : []),
  ];

  const sections: { title: string; items: (typeof ROW_1[number] & { accent: "red" | "navy" })[] }[] = [
    { title: "Pedidos y logística", items: ROW_1.map((item) => ({ ...item, accent: "red" as const })) },
    {
      title: "Producto y fabricación",
      items: row2.map((item) => ({ ...item, accent: item.href === "/productos" ? ("red" as const) : ("navy" as const) })),
    },
    { title: "Análisis", items: row3.map((item) => ({ ...item, accent: "navy" as const })) },
    { title: "Comercial y equipo", items: row4.map((item) => ({ ...item, accent: "navy" as const })) },
  ].filter((section) => section.items.length > 0);

  return (
    <div className="relative flex flex-1 flex-col items-center gap-10 overflow-hidden px-6 pt-8 pb-16 sm:pt-12">
      <BrandTexture opacity={0.05} />
      <div className="relative flex flex-col items-center gap-2 text-center">
        <Image
          src="/brand/btm-horizontal.png"
          alt="BTM"
          width={280}
          height={72}
          className="h-auto w-56 sm:w-64"
          priority
        />
      </div>

      <div className="relative flex w-full max-w-5xl flex-col gap-6">
        {sections.map((section) => (
          <HomeSection key={section.title} title={section.title}>
            {section.items.map((item) => (
              <HomeCard key={item.href} {...item} />
            ))}
          </HomeSection>
        ))}
      </div>
    </div>
  );
}

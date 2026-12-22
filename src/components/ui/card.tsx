import { cn } from "@/lib/utils";

// Misma forma que el Card de shadcn/ui (Card/Header/Title/Description/
// Content/Footer) para que cualquier pieza nueva que se agregue después
// componga igual — pero la base visual es .btm-card/.btm-card-hover, que ya
// vive en globals.css: un solo lugar define "qué es una card acá", esto
// solo le da nombre y estructura de shadcn encima.
export const cardClassName = "btm-card";

function Card({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card" className={cn(cardClassName, "flex flex-col gap-4", className)} {...props} />;
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-header" className={cn("flex flex-col gap-1", className)} {...props} />;
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn("font-display text-sm font-bold uppercase tracking-wide text-btm-navy", className)}
      {...props}
    />
  );
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-description" className={cn("text-sm text-btm-black/60", className)} {...props} />;
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn(className)} {...props} />;
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-footer" className={cn("flex items-center", className)} {...props} />;
}

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };

import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useApp } from "@/state/app-state";
import { Building2, FileUp, MapPin, Sparkles, LogOut } from "lucide-react";

const NavItem = ({
  href,
  icon: Icon,
  label,
  testId,
}: {
  href: string;
  icon: any;
  label: string;
  testId: string;
}) => {
  const [loc] = useLocation();
  const active = loc === href;

  return (
    <Link href={href} data-testid={testId} className="block">
      <div
        className={cn(
          "group flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition",
          active
            ? "bg-white/10 text-white"
            : "text-white/70 hover:bg-white/8 hover:text-white",
        )}
      >
        <Icon className={cn("h-4 w-4", active ? "text-white" : "text-white/70 group-hover:text-white")} />
        <span className="font-medium">{label}</span>
      </div>
    </Link>
  );
};

export default function AppShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const { state, actions } = useApp();

  return (
    <div className="min-h-dvh grid-glow noise">
      <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
          <aside className="rounded-3xl bg-[hsl(var(--sidebar))] text-[hsl(var(--sidebar-foreground))] shadow-xl shadow-black/15 ring-1 ring-white/10">
            <div className="p-5">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/15">
                  <Sparkles className="h-5 w-5 text-white" />
                </div>
                <div>
                  <div className="font-display text-lg leading-none">EnergySaver ERP</div>
                  <div className="text-xs text-white/60">Comparador de tarifas</div>
                </div>
              </div>

              <div className="mt-5 rounded-2xl bg-white/6 p-3 ring-1 ring-white/10">
                <div className="text-xs text-white/60">Sesión</div>
                <div data-testid="text-user-email" className="mt-1 truncate text-sm font-medium">
                  {state.user?.email}
                </div>
              </div>
            </div>

            <nav className="px-4 pb-4">
              <div className="space-y-1">
                <NavItem href="/dashboard" icon={FileUp} label="Factura" testId="link-nav-dashboard" />
                <NavItem href="/offers" icon={Building2} label="Marketplace" testId="link-nav-offers" />
                <NavItem href="/map" icon={MapPin} label="Mapa" testId="link-nav-map" />
              </div>

              <div className="mt-4 border-t border-white/10 pt-4">
                <Button
                  variant="secondary"
                  className="w-full justify-between rounded-xl bg-white/10 text-white hover:bg-white/15"
                  onClick={actions.logout}
                  data-testid="button-logout"
                >
                  <span className="text-sm">Cerrar sesión</span>
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </nav>
          </aside>

          <main className="rounded-3xl bg-white/70 backdrop-blur-xl ring-1 ring-black/5 shadow-xl shadow-black/5">
            <div className="border-b border-black/5 px-6 py-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 data-testid="text-page-title" className="font-display text-2xl leading-tight tracking-tight text-[hsl(var(--foreground))]">
                    {title}
                  </h1>
                  {subtitle ? (
                    <p data-testid="text-page-subtitle" className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
                      {subtitle}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="p-6">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}

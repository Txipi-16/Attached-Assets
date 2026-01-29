import { useMemo } from "react";
import { useLocation } from "wouter";
import AppShell from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useApp } from "@/state/app-state";
import { BarChart3, CheckCircle2, ArrowRight } from "lucide-react";

function euro(v: number) {
  return new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(v);
}

export default function OffersPage() {
  const [, setLocation] = useLocation();
  const { state, actions } = useApp();

  const calc = useMemo(() => {
    const extraction = state.extraction;
    const market = state.marketPricePerKwh;
    if (!extraction || !market) return null;

    const monthlyKwh = extraction.monthlyKwh;
    const userMonthly = monthlyKwh * market;

    const rows = state.offers.map((o) => ({
      ...o,
      monthly: monthlyKwh * o.pricePerKwh,
      saving: userMonthly - monthlyKwh * o.pricePerKwh,
    }));

    const best = rows.reduce((a, b) => (a.monthly < b.monthly ? a : b));

    return {
      monthlyKwh,
      market,
      userMonthly,
      offers: rows,
      best,
      bestSaving: userMonthly - best.monthly,
    };
  }, [state.extraction, state.marketPricePerKwh, state.offers]);

  return (
    <AppShell
      title="Marketplace"
      subtitle="Comparativa de costes estimados con tres compañías ficticias (demo)."
    >
      {!calc ? (
        <Card className="rounded-3xl border-black/5 bg-white/80 p-6">
          <div data-testid="text-offers-empty" className="text-sm font-medium">
            Primero sube una factura en el Dashboard.
          </div>
          <Button
            className="mt-4 h-11 rounded-2xl"
            onClick={() => setLocation("/dashboard")}
            data-testid="button-back-dashboard"
          >
            Volver
          </Button>
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1fr_.9fr]">
          <Card className="rounded-3xl border-black/5 bg-white/80 p-6 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-display text-lg tracking-tight">Ahorro estimado</div>
                <p className="mt-1 text-sm text-muted-foreground">
                  Basado en {calc.monthlyKwh} kWh/mes y precio mercado {calc.market.toFixed(3)} €/kWh.
                </p>
              </div>
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[hsl(var(--primary))]/10 ring-1 ring-[hsl(var(--primary))]/15">
                <BarChart3 className="h-5 w-5 text-[hsl(var(--primary))]" />
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-black/5 bg-white p-4">
                <div className="text-xs text-muted-foreground">Lo que pagas ahora (mercado)</div>
                <div data-testid="text-user-monthly" className="mt-1 font-display text-3xl tracking-tight">
                  {euro(calc.userMonthly)}
                </div>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                <div className="text-xs text-emerald-700">Ahorro con la mejor oferta</div>
                <div data-testid="text-best-saving" className="mt-1 font-display text-3xl tracking-tight text-emerald-700">
                  {euro(calc.bestSaving)}
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              {calc.offers
                .slice()
                .sort((a, b) => a.monthly - b.monthly)
                .map((o) => {
                  const isBest = o.id === calc.best.id;
                  return (
                    <div
                      key={o.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/5 bg-white px-4 py-3"
                      data-testid={`row-offer-${o.id}`}
                    >
                      <div>
                        <div className="text-sm font-medium">{o.company}</div>
                        <div className="text-xs text-muted-foreground">{o.pricePerKwh.toFixed(3)} €/kWh</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <div data-testid={`text-offer-monthly-${o.id}`} className="text-sm font-semibold">
                            {euro(o.monthly)} / mes
                          </div>
                          <div data-testid={`text-offer-saving-${o.id}`} className="text-xs text-muted-foreground">
                            Ahorro: {euro(o.saving)}
                          </div>
                        </div>
                        <Button
                          className="h-10 rounded-xl"
                          variant={isBest ? "default" : "secondary"}
                          onClick={() => {
                            actions.selectOffer(o.id);
                            setLocation("/map");
                          }}
                          data-testid={`button-select-offer-${o.id}`}
                        >
                          {isBest ? (
                            <>
                              <CheckCircle2 className="mr-2 h-4 w-4" />
                              Elegir (mejor)
                            </>
                          ) : (
                            <>
                              Elegir
                              <ArrowRight className="ml-2 h-4 w-4" />
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  );
                })}
            </div>

            <div className="mt-6 rounded-2xl border border-black/5 bg-white p-4">
              <div className="text-xs text-muted-foreground">Gráfica (demo)</div>
              <div className="mt-3 grid gap-2">
                {[{ label: "Actual", value: calc.userMonthly, color: "bg-[hsl(var(--chart-3))]" }]
                  .concat(
                    calc.offers.map((o) => ({
                      label: o.company,
                      value: o.monthly,
                      color: o.id === calc.best.id ? "bg-[hsl(var(--chart-2))]" : "bg-[hsl(var(--chart-1))]",
                    })),
                  )
                  .map((b, i) => {
                    const max = Math.max(calc.userMonthly, ...calc.offers.map((o) => o.monthly));
                    const w = Math.max(8, Math.round((b.value / max) * 100));
                    return (
                      <div key={`${b.label}-${i}`} className="grid gap-1">
                        <div className="flex items-center justify-between text-xs">
                          <span data-testid={`text-bar-label-${i}`} className="text-muted-foreground">
                            {b.label}
                          </span>
                          <span data-testid={`text-bar-value-${i}`} className="font-medium">
                            {euro(b.value)}
                          </span>
                        </div>
                        <div className="h-3 rounded-full bg-black/5">
                          <div
                            className={`h-3 rounded-full ${b.color} transition-all`}
                            style={{ width: `${w}%` }}
                            data-testid={`bar-${i}`}
                          />
                        </div>
                      </div>
                    );
                  })}
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                Nota: En mockup mode usamos una representación simple. Si quieres Chart.js real, lo añadimos.
              </p>
            </div>
          </Card>

          <Card className="rounded-3xl border-black/5 bg-white/80 p-6 shadow-sm">
            <div className="font-display text-lg tracking-tight">Recomendación</div>
            <p className="mt-1 text-sm text-muted-foreground">
              La oferta más barata es <span className="font-medium">{calc.best.company}</span>.
            </p>

            <div className="mt-5 rounded-2xl border border-black/5 bg-white p-4">
              <div className="text-xs text-muted-foreground">Coste con la mejor oferta</div>
              <div data-testid="text-best-monthly" className="mt-1 font-display text-3xl tracking-tight">
                {euro(calc.best.monthly)} / mes
              </div>
              <div className="mt-2 text-sm text-muted-foreground">
                Ahorro mensual estimado: <span className="font-medium text-emerald-700">{euro(calc.bestSaving)}</span>
              </div>
            </div>

            <Button
              className="mt-5 h-11 w-full rounded-2xl"
              onClick={() => {
                actions.selectOffer(calc.best.id);
                setLocation("/map");
              }}
              data-testid="button-choose-best"
            >
              Ir al mapa
            </Button>
          </Card>
        </div>
      )}
    </AppShell>
  );
}

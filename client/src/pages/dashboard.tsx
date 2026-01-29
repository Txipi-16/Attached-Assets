import { useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import AppShell from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useApp } from "@/state/app-state";
import { FileUp, Sparkles, ArrowRight } from "lucide-react";

export default function DashboardPage() {
  const [, setLocation] = useLocation();
  const { state, actions } = useApp();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);

  const ready = !!state.extraction && !!state.marketPricePerKwh;

  const kpis = useMemo(() => {
    if (!ready) return null;
    const current = state.extraction!.monthlyKwh * state.marketPricePerKwh!;
    return {
      monthlyKwh: state.extraction!.monthlyKwh,
      supplyAddress: state.extraction!.supplyAddress,
      currentMonthlyCost: current,
      marketPrice: state.marketPricePerKwh!,
    };
  }, [ready, state.extraction, state.marketPricePerKwh]);

  const onPick = () => inputRef.current?.click();

  const onFile = async (file: File) => {
    setBusy(true);
    setProgress(12);
    const t = setInterval(() => setProgress((p) => Math.min(92, p + Math.random() * 14)), 160);
    try {
      await actions.uploadBillAndExtract(file);
      setProgress(100);
      setTimeout(() => setProgress(0), 500);
    } finally {
      clearInterval(t);
      setBusy(false);
    }
  };

  return (
    <AppShell
      title="Dashboard"
      subtitle="Sube tu factura (PDF/imagen). Simulamos OCR y precio de mercado para la demo."
    >
      <div className="grid gap-5 lg:grid-cols-[1.1fr_.9fr]">
        <Card className="rounded-3xl border-black/5 bg-white/80 p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="font-display text-lg tracking-tight">Subir Factura de Luz</div>
              <p className="mt-1 text-sm text-muted-foreground">
                PDF o imagen. Extraemos consumo mensual y dirección del suministro.
              </p>
            </div>
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[hsl(var(--primary))]/10 ring-1 ring-[hsl(var(--primary))]/15">
              <Sparkles className="h-5 w-5 text-[hsl(var(--primary))]" />
            </div>
          </div>

          <div className="mt-5">
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf,image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void onFile(f);
              }}
              data-testid="input-bill-upload"
            />

            <Button
              onClick={onPick}
              className="h-12 w-full rounded-2xl"
              disabled={busy}
              data-testid="button-upload-bill"
            >
              <FileUp className="mr-2 h-4 w-4" />
              Subir Factura de Luz (PDF/Imagen)
            </Button>

            {busy || progress > 0 ? (
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span data-testid="text-ocr-status">Analizando factura…</span>
                  <span data-testid="text-ocr-progress">{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} className="mt-2" />
              </div>
            ) : null}
          </div>

          {kpis ? (
            <div className="mt-6 grid gap-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-black/5 bg-white p-4">
                  <div className="text-xs text-muted-foreground">Consumo mensual</div>
                  <div data-testid="text-monthly-kwh" className="mt-1 font-display text-2xl tracking-tight">
                    {kpis.monthlyKwh} kWh
                  </div>
                </div>
                <div className="rounded-2xl border border-black/5 bg-white p-4">
                  <div className="text-xs text-muted-foreground">Precio mercado (kWh)</div>
                  <div data-testid="text-market-price" className="mt-1 font-display text-2xl tracking-tight">
                    {kpis.marketPrice.toFixed(3)} €
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-black/5 bg-white p-4">
                <div className="text-xs text-muted-foreground">Dirección del suministro</div>
                <div data-testid="text-supply-address" className="mt-1 text-sm font-medium">
                  {kpis.supplyAddress}
                </div>
              </div>

              <div className="rounded-2xl border border-black/5 bg-white p-4">
                <div className="text-xs text-muted-foreground">Coste estimado actual (mensual)</div>
                <div data-testid="text-current-monthly-cost" className="mt-1 font-display text-3xl tracking-tight">
                  {kpis.currentMonthlyCost.toFixed(2)} €
                </div>
              </div>

              <Button
                className="h-12 rounded-2xl justify-between"
                onClick={() => setLocation("/offers")}
                data-testid="button-go-marketplace"
              >
                Ir al Marketplace
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-black/10 bg-white/60 p-5">
              <div className="text-sm font-medium" data-testid="text-upload-hint">
                Sube una factura para ver el análisis.
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                En esta versión, el OCR está simulado (250 kWh + dirección de ejemplo).
              </p>
            </div>
          )}
        </Card>

        <Card className="rounded-3xl border-black/5 bg-white/80 p-6 shadow-sm">
          <div className="font-display text-lg tracking-tight">Estado</div>
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between rounded-2xl border border-black/5 bg-white px-4 py-3">
              <div className="text-sm">Autenticación</div>
              <div data-testid="status-auth" className="text-sm font-medium text-emerald-600">
                OK
              </div>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-black/5 bg-white px-4 py-3">
              <div className="text-sm">OCR factura</div>
              <div data-testid="status-ocr" className="text-sm font-medium">
                {ready ? <span className="text-emerald-600">OK</span> : <span className="text-muted-foreground">Pendiente</span>}
              </div>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-black/5 bg-white px-4 py-3">
              <div className="text-sm">Precio mercado</div>
              <div data-testid="status-market" className="text-sm font-medium">
                {ready ? <span className="text-emerald-600">OK</span> : <span className="text-muted-foreground">Pendiente</span>}
              </div>
            </div>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}

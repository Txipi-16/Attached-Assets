import { useEffect, useMemo, useRef } from "react";
import { useLocation } from "wouter";
import AppShell from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useApp } from "@/state/app-state";
import { MapPin, Navigation } from "lucide-react";

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const sLat1 = (a.lat * Math.PI) / 180;
  const sLat2 = (b.lat * Math.PI) / 180;
  const x =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLng / 2) * Math.sin(dLng / 2) * Math.cos(sLat1) * Math.cos(sLat2);
  const c = 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  return R * c;
}

export default function MapPage() {
  const [, setLocation] = useLocation();
  const { state } = useApp();
  const mapRef = useRef<HTMLDivElement | null>(null);

  const offer = useMemo(() => {
    if (!state.selectedOfferId) return null;
    return state.offers.find((o) => o.id === state.selectedOfferId) ?? null;
  }, [state.selectedOfferId, state.offers]);

  const userPos = useMemo(() => {
    if (!state.extraction) return null;
    return { lat: 40.4168, lng: -3.7038 };
  }, [state.extraction]);

  const distanceKm = useMemo(() => {
    if (!userPos || !offer) return null;
    return haversineKm(userPos, { lat: offer.office.lat, lng: offer.office.lng });
  }, [userPos, offer]);

  useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.innerHTML = "";

    const el = document.createElement("div");
    el.className =
      "grid h-full place-items-center rounded-2xl border border-black/10 bg-gradient-to-br from-white to-white/70 text-sm text-muted-foreground";
    el.setAttribute("data-testid", "map-canvas");
    el.textContent = "Mapa (demo): en mockup mode no cargamos Leaflet. Marcadores: usuario + oficina.";
    mapRef.current.appendChild(el);
  }, [offer]);

  return (
    <AppShell
      title="Mapa"
      subtitle="Ubicación del suministro y oficina más cercana (simulado)."
    >
      {!state.extraction ? (
        <Card className="rounded-3xl border-black/5 bg-white/80 p-6">
          <div data-testid="text-map-empty" className="text-sm font-medium">
            Sube una factura antes de ver el mapa.
          </div>
          <Button
            className="mt-4 h-11 rounded-2xl"
            onClick={() => setLocation("/dashboard")}
            data-testid="button-back-dashboard-from-map"
          >
            Volver
          </Button>
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1fr_.9fr]">
          <Card className="rounded-3xl border-black/5 bg-white/80 p-6 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-display text-lg tracking-tight">Vista de mapa</div>
                <p className="mt-1 text-sm text-muted-foreground">
                  Marcamos tu ubicación (según factura) y la oficina de la compañía elegida.
                </p>
              </div>
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[hsl(var(--primary))]/10 ring-1 ring-[hsl(var(--primary))]/15">
                <MapPin className="h-5 w-5 text-[hsl(var(--primary))]" />
              </div>
            </div>

            <div ref={mapRef} className="mt-5 h-[420px] w-full" data-testid="container-map" />

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-black/5 bg-white p-4">
                <div className="text-xs text-muted-foreground">Dirección del suministro</div>
                <div data-testid="text-map-supply-address" className="mt-1 text-sm font-medium">
                  {state.extraction.supplyAddress}
                </div>
              </div>
              <div className="rounded-2xl border border-black/5 bg-white p-4">
                <div className="text-xs text-muted-foreground">Distancia estimada</div>
                <div data-testid="text-distance" className="mt-1 font-display text-2xl tracking-tight">
                  {distanceKm ? `${distanceKm.toFixed(1)} km` : "—"}
                </div>
              </div>
            </div>
          </Card>

          <Card className="rounded-3xl border-black/5 bg-white/80 p-6 shadow-sm">
            <div className="font-display text-lg tracking-tight">Oferta seleccionada</div>
            {offer ? (
              <div className="mt-4 rounded-2xl border border-black/5 bg-white p-4">
                <div className="text-sm font-medium" data-testid="text-selected-company">
                  {offer.company}
                </div>
                <div className="mt-1 text-xs text-muted-foreground" data-testid="text-selected-office">
                  {offer.office.name}
                </div>
                <div className="mt-3 flex items-center gap-2 text-sm">
                  <Navigation className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Ruta:</span>
                  <span data-testid="text-route-hint" className="font-medium">
                    usuario → oficina
                  </span>
                </div>
              </div>
            ) : (
              <div data-testid="text-no-offer" className="mt-4 text-sm text-muted-foreground">
                No hay oferta seleccionada.
              </div>
            )}

            <Button
              className="mt-5 h-11 w-full rounded-2xl"
              variant="secondary"
              onClick={() => setLocation("/offers")}
              data-testid="button-back-offers"
            >
              Volver al marketplace
            </Button>
          </Card>
        </div>
      )}
    </AppShell>
  );
}

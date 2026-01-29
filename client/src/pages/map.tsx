import { useMemo } from "react";
import { useLocation } from "wouter";
import AppShell from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useApp } from "@/state/app-state";
import { MapPin, Navigation } from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import L from "leaflet";

// Fix for default marker icon in React-Leaflet
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

let DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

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

  const offer = useMemo(() => {
    if (!state.selectedOfferId) return null;
    return state.offers.find((o) => o.id === state.selectedOfferId) ?? null;
  }, [state.selectedOfferId, state.offers]);

  const userPos: [number, number] = [40.4168, -3.7038]; // Madrid centro como ejemplo base
  
  const officePos: [number, number] | null = useMemo(() => {
    if (!offer) return null;
    return [offer.office.lat, offer.office.lng];
  }, [offer]);

  const distanceKm = useMemo(() => {
    if (!userPos || !officePos) return null;
    return haversineKm(
      { lat: userPos[0], lng: userPos[1] },
      { lat: officePos[0], lng: officePos[1] }
    );
  }, [userPos, officePos]);

  const mapCenter: [number, number] = useMemo(() => {
    if (userPos && officePos) {
      return [(userPos[0] + officePos[0]) / 2, (userPos[1] + officePos[1]) / 2];
    }
    return userPos;
  }, [userPos, officePos]);

  return (
    <AppShell
      title="Mapa de Red"
      subtitle="Localización del punto de suministro y la oficina técnica asignada."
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
          <Card className="rounded-3xl border-black/5 bg-white/80 p-4 shadow-sm overflow-hidden flex flex-col">
            <div className="flex items-start justify-between gap-4 mb-4 px-2">
              <div>
                <div className="font-display text-lg tracking-tight">Geolocalización Real</div>
                <p className="mt-1 text-sm text-muted-foreground">
                  Cargando cartografía de OpenStreetMap para tu ubicación.
                </p>
              </div>
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[hsl(var(--primary))]/10 ring-1 ring-[hsl(var(--primary))]/15">
                <MapPin className="h-5 w-5 text-[hsl(var(--primary))]" />
              </div>
            </div>

            <div className="flex-1 min-h-[450px] relative rounded-2xl overflow-hidden border border-black/5" data-testid="container-map">
              <MapContainer 
                center={mapCenter} 
                zoom={6} 
                scrollWheelZoom={false}
                style={{ height: "100%", width: "100%" }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={userPos}>
                  <Popup>
                    <strong>Tu Suministro</strong><br />
                    {state.extraction.supplyAddress}
                  </Popup>
                </Marker>
                {officePos && (
                  <>
                    <Marker position={officePos}>
                      <Popup>
                        <strong>{offer?.office.name}</strong><br />
                        Oficina técnica recomendada
                      </Popup>
                    </Marker>
                    <Polyline 
                      positions={[userPos, officePos]} 
                      color="hsl(var(--primary))" 
                      dashArray="5, 10"
                      weight={2}
                    />
                  </>
                )}
              </MapContainer>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 px-2 pb-2">
              <div className="rounded-2xl border border-black/5 bg-white p-4">
                <div className="text-xs text-muted-foreground">Dirección del suministro</div>
                <div data-testid="text-map-supply-address" className="mt-1 text-sm font-medium">
                  {state.extraction.supplyAddress}
                </div>
              </div>
              <div className="rounded-2xl border border-black/5 bg-white p-4">
                <div className="text-xs text-muted-foreground">Distancia estimada</div>
                <div data-testid="text-distance" className="mt-1 font-display text-2xl tracking-tight text-[hsl(var(--primary))]">
                  {distanceKm ? `${distanceKm.toFixed(1)} km` : "—"}
                </div>
              </div>
            </div>
          </Card>

          <Card className="rounded-3xl border-black/5 bg-white/80 p-6 shadow-sm">
            <div className="font-display text-lg tracking-tight">Detalles del Traslado</div>
            {offer ? (
              <div className="mt-4 space-y-4">
                <div className="rounded-2xl border border-black/5 bg-white p-4">
                  <div className="text-xs text-muted-foreground">Compañía Seleccionada</div>
                  <div className="mt-1 text-sm font-semibold" data-testid="text-selected-company">
                    {offer.company}
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground" data-testid="text-selected-office">
                    {offer.office.name}
                  </div>
                </div>

                <div className="rounded-2xl border border-[hsl(var(--primary))]/20 bg-[hsl(var(--primary))]/5 p-4">
                  <div className="flex items-center gap-3 text-sm text-[hsl(var(--primary))]">
                    <Navigation className="h-4 w-4" />
                    <span className="font-medium">Optimización de Ruta</span>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                    Hemos calculado la oficina más cercana para gestionar el cambio de contrato y la instalación del nuevo contador inteligente.
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Pasos siguientes</div>
                  <ul className="space-y-2">
                    {[
                      "Validación de documentos OCR",
                      "Notificación a distribuidora actual",
                      "Alta en nueva comercializadora",
                      "Activación de tarifa de ahorro"
                    ].map((step, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm">
                        <div className="h-1.5 w-1.5 rounded-full bg-[hsl(var(--primary))]" />
                        {step}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div data-testid="text-no-offer" className="mt-4 text-sm text-muted-foreground">
                No hay oferta seleccionada.
              </div>
            )}

            <Button
              className="mt-8 h-12 w-full rounded-2xl shadow-lg shadow-[hsl(var(--primary))]/20"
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

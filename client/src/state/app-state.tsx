import React, { createContext, useContext, useMemo, useState } from "react";

export type User = {
  email: string;
  phone: string;
  address: string;
};

export type BillExtraction = {
  monthlyKwh: number;
  supplyAddress: string;
};

export type TariffOffer = {
  id: string;
  company: string;
  pricePerKwh: number;
  office: {
    name: string;
    lat: number;
    lng: number;
  };
};

export type AppState = {
  user: User | null;
  extraction: BillExtraction | null;
  marketPricePerKwh: number | null;
  offers: TariffOffer[];
  selectedOfferId: string | null;
};

const DEFAULT_OFFERS: TariffOffer[] = [
  {
    id: "A",
    company: "Empresa A",
    pricePerKwh: 0.19,
    office: { name: "Oficina Empresa A", lat: 40.4168, lng: -3.7038 },
  },
  {
    id: "B",
    company: "Empresa B",
    pricePerKwh: 0.17,
    office: { name: "Oficina Empresa B", lat: 41.3874, lng: 2.1686 },
  },
  {
    id: "C",
    company: "Empresa C",
    pricePerKwh: 0.21,
    office: { name: "Oficina Empresa C", lat: 37.3891, lng: -5.9845 },
  },
];

const AppContext = createContext<{
  state: AppState;
  actions: {
    login: (email: string) => void;
    loginWithGoogle: () => void;
    logout: () => void;
    register: (payload: { email: string; phone: string; address: string }) => void;
    uploadBillAndExtract: (file: File) => Promise<void>;
    selectOffer: (offerId: string) => void;
  };
} | null>(null);

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function hashToLatLng(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;

  const lat = 36.0 + ((h % 1000) / 1000) * 8.0;
  const lng = -9.5 + (((h / 1000) % 1000) / 1000) * 12.0;
  return { lat, lng };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>({
    user: null,
    extraction: null,
    marketPricePerKwh: null,
    offers: DEFAULT_OFFERS,
    selectedOfferId: null,
  });

  const value = useMemo(() => {
    return {
      state,
      actions: {
        login: (email: string) => {
          setState((s) => ({
            ...s,
            user: s.user ?? { email, phone: "+34 600 000 000", address: "Calle Ejemplo 123, Madrid" },
          }));
        },
        loginWithGoogle: () => {
          setState((s) => ({
            ...s,
            user: { email: "demo@energysaver.io", phone: "+34 600 123 456", address: "Avenida Central 45, Madrid" },
          }));
        },
        logout: () => {
          setState({
            user: null,
            extraction: null,
            marketPricePerKwh: null,
            offers: DEFAULT_OFFERS,
            selectedOfferId: null,
          });
        },
        register: (payload: { email: string; phone: string; address: string }) => {
          setState((s) => ({ ...s, user: { ...payload } }));
        },
        uploadBillAndExtract: async (file: File) => {
          setState((s) => ({ ...s, extraction: null, marketPricePerKwh: null }));
          await sleep(850);

          const mockMonthlyKwh = 250;
          const supplyAddress = "Calle del Suministro 12, 28001 Madrid";
          const marketPricePerKwh = 0.23;

          const _hint = `${file.name}-${file.size}`;
          const _pos = hashToLatLng(_hint);

          setState((s) => ({
            ...s,
            extraction: { monthlyKwh: mockMonthlyKwh, supplyAddress },
            marketPricePerKwh,
          }));
        },
        selectOffer: (offerId: string) => {
          setState((s) => ({ ...s, selectedOfferId: offerId }));
        },
      },
    };
  }, [state]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

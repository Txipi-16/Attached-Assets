import { Switch, Route, Redirect } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { queryClient } from "./lib/queryClient";
import NotFound from "@/pages/not-found";
import LoginPage from "@/pages/login.tsx";
import RegisterPage from "@/pages/register.tsx";
import DashboardPage from "@/pages/dashboard.tsx";
import OffersPage from "@/pages/offers.tsx";
import MapPage from "@/pages/map.tsx";
import { AppProvider, useApp } from "@/state/app-state";

function ProtectedRoute({ component: Component, path }: { path: string; component: any }) {
  const { state } = useApp();
  if (!state.user) return <Redirect to="/login" />;
  return <Route path={path} component={Component} />;
}

function Router() {
  const { state } = useApp();

  return (
    <Switch>
      <Route path="/">
        {state.user ? <Redirect to="/dashboard" /> : <Redirect to="/login" />}
      </Route>

      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={RegisterPage} />

      <ProtectedRoute path="/dashboard" component={DashboardPage} />
      <ProtectedRoute path="/offers" component={OffersPage} />
      <ProtectedRoute path="/map" component={MapPage} />

      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <AppProvider>
          <Router />
        </AppProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

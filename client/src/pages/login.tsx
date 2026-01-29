import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useApp } from "@/state/app-state";
import { Chrome, Lock, Mail } from "lucide-react";

const schema = z.object({
  email: z.string().email("Introduce un email válido"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
});

type Values = z.infer<typeof schema>;

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { actions } = useApp();

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (values: Values) => {
    actions.login(values.email);
    toast({ title: "Sesión iniciada", description: "Bienvenido/a a EnergySaver ERP." });
    setLocation("/dashboard");
  };

  const onGoogle = () => {
    actions.loginWithGoogle();
    toast({ title: "Acceso con Google", description: "Inicio de sesión simulado para la demo." });
    setLocation("/dashboard");
  };

  return (
    <div className="min-h-dvh grid-glow noise">
      <div className="mx-auto flex min-h-dvh w-full max-w-7xl items-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid w-full gap-8 lg:grid-cols-[1.1fr_.9fr]">
          <div className="hidden lg:block">
            <div className="rounded-3xl bg-[hsl(var(--sidebar))] p-8 text-white shadow-2xl shadow-black/20 ring-1 ring-white/10">
              <div className="font-display text-4xl leading-[1.05] tracking-tight">
                EnergySaver ERP
              </div>
              <p className="mt-3 max-w-md text-sm text-white/70">
                Sube una factura, extrae consumo y dirección, compara tarifas del mercado y calcula el ahorro.
              </p>

              <div className="mt-8 grid gap-3">
                <div className="rounded-2xl bg-white/6 p-4 ring-1 ring-white/10">
                  <div className="text-xs text-white/60">Flujo demo</div>
                  <div className="mt-1 text-sm">Login → Subir factura → Marketplace → Mapa</div>
                </div>
                <div className="rounded-2xl bg-white/6 p-4 ring-1 ring-white/10">
                  <div className="text-xs text-white/60">Motor</div>
                  <div className="mt-1 text-sm">OCR simulado + precio mercado simulado + comparador</div>
                </div>
              </div>
            </div>
          </div>

          <Card className="rounded-3xl border-black/5 bg-white/75 p-6 shadow-xl shadow-black/5 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <div>
                <h1 data-testid="text-login-title" className="font-display text-2xl tracking-tight">
                  Acceso
                </h1>
                <p data-testid="text-login-subtitle" className="mt-1 text-sm text-muted-foreground">
                  Inicia sesión para continuar.
                </p>
              </div>
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[hsl(var(--primary))]/10 ring-1 ring-[hsl(var(--primary))]/15">
                <Lock className="h-5 w-5 text-[hsl(var(--primary))]" />
              </div>
            </div>

            <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="nombre@empresa.com"
                    className="h-11 rounded-xl pl-10"
                    data-testid="input-email"
                    {...form.register("email")}
                  />
                </div>
                {form.formState.errors.email ? (
                  <p data-testid="text-email-error" className="text-xs text-red-600">
                    {form.formState.errors.email.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  className="h-11 rounded-xl"
                  data-testid="input-password"
                  {...form.register("password")}
                />
                {form.formState.errors.password ? (
                  <p data-testid="text-password-error" className="text-xs text-red-600">
                    {form.formState.errors.password.message}
                  </p>
                ) : null}
              </div>

              <Button
                type="submit"
                className="h-11 w-full rounded-xl"
                data-testid="button-login"
              >
                Entrar
              </Button>

              <Button
                type="button"
                variant="secondary"
                className="h-11 w-full rounded-xl bg-white hover:bg-white/80"
                onClick={onGoogle}
                data-testid="button-google-login"
              >
                <Chrome className="mr-2 h-4 w-4" />
                Acceder con Google (demo)
              </Button>

              <div className="pt-2 text-center text-sm text-muted-foreground">
                ¿No tienes cuenta?{" "}
                <Link href="/register" data-testid="link-register" className="font-medium text-[hsl(var(--primary))] hover:underline">
                  Crear cuenta
                </Link>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}

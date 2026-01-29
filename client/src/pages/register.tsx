import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useApp } from "@/state/app-state";
import { ShieldCheck } from "lucide-react";

const schema = z.object({
  email: z.string().email("Introduce un email válido"),
  password: z.string().min(8, "Mínimo 8 caracteres"),
  phone: z.string().min(9, "Introduce un móvil válido"),
  address: z.string().min(10, "Introduce una dirección completa"),
});

type Values = z.infer<typeof schema>;

export default function RegisterPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { actions } = useApp();

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "", phone: "", address: "" },
  });

  const onSubmit = (values: Values) => {
    actions.register({ email: values.email, phone: values.phone, address: values.address });
    toast({ title: "Cuenta creada", description: "Registro completado para la demo." });
    setLocation("/dashboard");
  };

  return (
    <div className="min-h-dvh grid-glow noise">
      <div className="mx-auto flex min-h-dvh w-full max-w-3xl items-center px-4 py-10 sm:px-6 lg:px-8">
        <Card className="w-full rounded-3xl border-black/5 bg-white/75 p-6 shadow-xl shadow-black/5 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <div>
              <h1 data-testid="text-register-title" className="font-display text-2xl tracking-tight">
                Registro
              </h1>
              <p data-testid="text-register-subtitle" className="mt-1 text-sm text-muted-foreground">
                Datos obligatorios para crear la cuenta.
              </p>
            </div>
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[hsl(var(--primary))]/10 ring-1 ring-[hsl(var(--primary))]/15">
              <ShieldCheck className="h-5 w-5 text-[hsl(var(--primary))]" />
            </div>
          </div>

          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="nombre@empresa.com"
                  className="h-11 rounded-xl"
                  data-testid="input-register-email"
                  {...form.register("email")}
                />
                {form.formState.errors.email ? (
                  <p data-testid="text-register-email-error" className="text-xs text-red-600">
                    {form.formState.errors.email.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Mínimo 8 caracteres"
                  className="h-11 rounded-xl"
                  data-testid="input-register-password"
                  {...form.register("password")}
                />
                {form.formState.errors.password ? (
                  <p data-testid="text-register-password-error" className="text-xs text-red-600">
                    {form.formState.errors.password.message}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="phone">Móvil</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+34 6XX XXX XXX"
                  className="h-11 rounded-xl"
                  data-testid="input-register-phone"
                  {...form.register("phone")}
                />
                {form.formState.errors.phone ? (
                  <p data-testid="text-register-phone-error" className="text-xs text-red-600">
                    {form.formState.errors.phone.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Dirección completa</Label>
                <Textarea
                  id="address"
                  placeholder="Calle, número, ciudad, provincia, CP"
                  className="min-h-[44px] rounded-xl"
                  data-testid="input-register-address"
                  {...form.register("address")}
                />
                {form.formState.errors.address ? (
                  <p data-testid="text-register-address-error" className="text-xs text-red-600">
                    {form.formState.errors.address.message}
                  </p>
                ) : null}
              </div>
            </div>

            <Button type="submit" className="h-11 w-full rounded-xl" data-testid="button-register">
              Crear cuenta
            </Button>

            <div className="pt-2 text-center text-sm text-muted-foreground">
              ¿Ya tienes cuenta?{" "}
              <Link href="/login" data-testid="link-login" className="font-medium text-[hsl(var(--primary))] hover:underline">
                Volver al login
              </Link>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}

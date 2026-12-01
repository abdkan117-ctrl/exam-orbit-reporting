import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createFirstAdmin, getRegionName, getSetupStatus } from "@/lib/app.functions";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Giriş — Mıntıka İmtihan Sistemi" },
      { name: "description", content: "Yönetici ve kurs sorumlusu girişi." },
      { property: "og:title", content: "Giriş — Mıntıka İmtihan Sistemi" },
      { property: "og:description", content: "Yönetici ve kurs sorumlusu girişi." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const setup = useQuery({ queryKey: ["setup"], queryFn: () => getSetupStatus() });
  const region = useQuery({ queryKey: ["region-name"], queryFn: () => getRegionName() });
  const createAdmin = useServerFn(createFirstAdmin);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const needsSetup = setup.data?.needsSetup;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (needsSetup) {
        const res = await createAdmin({ data: { email, password } });
        if (!res.ok) {
          toast.error(res.error);
          setup.refetch();
          return;
        }
      }
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        toast.error("E-posta veya şifre hatalı.");
        return;
      }
      navigate({ to: "/panel" });
    } catch {
      toast.error("Bir sorun oluştu, tekrar deneyin.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-hero lg:grid lg:grid-cols-2 lg:bg-background">
      <div className="flex flex-1 flex-col justify-center px-6 pb-16 pt-24 text-primary-foreground lg:hidden">
        <p className="text-sm font-semibold uppercase tracking-[0.08em] text-gold">{region.data ?? ""}</p>
        <h1 className="mt-4 font-display text-[2.6rem] font-bold leading-[1.1]">İmtihan ve<br />Sıralama Sistemi</h1>
        <p className="mt-6 text-base text-primary-foreground/80">Aylık ve yıllık sıralamalar tek yerde.</p>
      </div>
      <div className="bg-hero order-2 hidden flex-col justify-between p-16 text-primary-foreground lg:flex">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold">{region.data ?? ""}</p>
        <div>
          <h1 className="font-display text-6xl font-bold leading-tight">İmtihan ve<br />Sıralama Sistemi</h1>
          <p className="mt-6 max-w-lg text-lg text-primary-foreground/80">Kıraat, Ezber, İlmihal ve Siyer-i Nebi imtihanları; aylık ve yıllık sıralamalar.</p>
        </div>
        <p className="text-sm text-primary-foreground/60">Kurslar • Öğrenciler • İmtihanlar • Sıralamalar</p>
      </div>
      <div className="rounded-t-[2rem] bg-card px-6 pb-10 pt-9 lg:flex lg:items-center lg:justify-center lg:rounded-none lg:bg-transparent lg:px-5 lg:py-12">
        <form onSubmit={submit} className="w-full max-w-md space-y-5 lg:rounded-3xl lg:border lg:bg-card lg:p-10 lg:shadow-card">
          <div>
            <h2 className="text-3xl font-bold">{needsSetup ? "Yönetici hesabı oluştur" : "Giriş yap"}</h2>
            <p className="mt-1 hidden text-sm text-muted-foreground lg:block">
              {needsSetup
                ? "İlk kurulum: bu hesap bütün kursları ve puanları yönetir."
                : "Yönetici veya kurs sorumlusu hesabınızla girin."}
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">E-posta</Label>
            <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="h-13 rounded-2xl bg-background text-base lg:h-11 lg:rounded-md" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Şifre</Label>
            <Input id="password" type="password" required minLength={needsSetup ? 8 : 1} value={password} onChange={(e) => setPassword(e.target.value)} className="h-13 rounded-2xl bg-background text-base lg:h-11 lg:rounded-md" />
            {needsSetup && <p className="text-xs text-muted-foreground">En az 8 karakter.</p>}
          </div>
          <Button type="submit" className="h-14 w-full rounded-2xl text-base lg:h-11 lg:rounded-md" disabled={busy || setup.isLoading}>
            {busy ? "Lütfen bekleyin…" : needsSetup ? "Hesabı oluştur ve gir" : "Giriş yap"}
          </Button>
        </form>
      </div>
    </div>
  );
}

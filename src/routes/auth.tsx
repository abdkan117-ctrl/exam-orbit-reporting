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
import { lovable } from "@/integrations/lovable";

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
  const [googleBusy, setGoogleBusy] = useState(false);
  const needsSetup = setup.data?.needsSetup;

  async function signInWithGoogle() {
    setGoogleBusy(true);
    try {
      const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
      if (result.error) {
        toast.error("Google ile giriş yapılamadı. Lütfen tekrar deneyin.");
        return;
      }
      if (!result.redirected) navigate({ to: "/panel" });
    } catch {
      toast.error("Google ile giriş yapılamadı. Lütfen tekrar deneyin.");
    } finally {
      setGoogleBusy(false);
    }
  }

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
          <Button type="submit" className="h-14 w-full rounded-2xl text-base lg:h-11 lg:rounded-md" disabled={busy || googleBusy || setup.isLoading}>
            {busy ? "Lütfen bekleyin…" : needsSetup ? "Hesabı oluştur ve gir" : "Giriş yap"}
          </Button>
          {!needsSetup && (
            <>
              <div className="flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />veya<span className="h-px flex-1 bg-border" /></div>
              <Button
                type="button"
                onClick={signInWithGoogle}
                disabled={busy || googleBusy}
                className="h-14 w-full rounded-2xl border px-3 text-sm font-medium leading-5 shadow-sm lg:h-11 lg:rounded-md [&_svg]:size-[18px]"
                style={{ backgroundColor: "#FFFFFF", borderColor: "#747775", color: "#1F1F1F" }}
              >
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09C6.22 6.61 8.87 4.75 12 4.75z"/></svg>
                {googleBusy ? "Google açılıyor…" : "Google ile giriş yap"}
              </Button>
              <p className="text-center text-xs text-muted-foreground">Kurs sorumluları, yöneticinin kursuna tanımladığı Gmail adresiyle giriş yapar.</p>
            </>
          )}
        </form>
      </div>
    </div>
  );
}

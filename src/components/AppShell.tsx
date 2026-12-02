import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, type CSSProperties, type ReactNode } from "react";
import {
  BarChart3, BookOpen, ChevronRight, ClipboardList, FileDown, Home, LogOut, MoreHorizontal, Settings, Trophy, Users,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useMe } from "@/lib/data";
import { getRegionName } from "@/lib/app.functions";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export function useRegionName() {
  return useQuery({ queryKey: ["region-name"], queryFn: () => getRegionName(), staleTime: 300_000 }).data;
}

export function AppShell({ children, title, actions }: { children: ReactNode; title?: string; actions?: ReactNode }) {
  const { data: me } = useMe();
  const region = useRegionName();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    try {
      await supabase.auth.signOut();
      setMenuOpen(false);
      await navigate({ to: "/auth" });
    } finally {
      setSigningOut(false);
    }
  }

  const items = me?.isAdmin
    ? [
        { to: "/panel", label: "Ana Sayfa", icon: Home },
        { to: "/kurslar", label: "Kurslar", icon: BookOpen },
        { to: "/ogrenciler", label: "Öğrenciler", icon: Users },
        { to: "/imtihanlar", label: "İmtihanlar", icon: ClipboardList },
        { to: "/siralama", label: "Sıralama", icon: Trophy },
        { to: "/analiz", label: "Analiz", icon: BarChart3 },
        { to: "/pdf", label: "PDF", icon: FileDown },
        { to: "/ayarlar", label: "Ayarlar", icon: Settings },
      ] as const
    : [
        { to: "/panel", label: "Ana Sayfa", icon: Home },
        { to: "/siralama", label: "Sıralama", icon: Trophy },
        { to: "/analiz", label: "Analiz", icon: BarChart3 },
        { to: "/pdf", label: "PDF", icon: FileDown },
      ] as const;

  const tabs = me?.isAdmin
    ? items.filter((item) => ["/panel", "/kurslar", "/imtihanlar", "/siralama"].includes(item.to))
    : items;
  const secondaryItems = me?.isAdmin ? items.filter((item) => !tabs.some((tab) => tab.to === item.to)) : [];
  const secondaryActive = secondaryItems.some((item) => pathname === item.to || pathname.startsWith(`${item.to}/`));

  return (
    <div className="min-h-dvh pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:pb-0">
      <a href="#ana-icerik" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-card focus:p-3 focus:text-primary">İçeriğe geç</a>
      <header className="bg-hero text-primary-foreground">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 pb-5 pt-[max(1.5rem,env(safe-area-inset-top))] sm:px-6 sm:pb-4 sm:pt-6">
          <Link to="/panel" className="min-w-0">
            <p className="truncate text-[11px] font-semibold uppercase text-gold sm:text-xs">{region ?? "Mıntıka"}</p>
            <p className="mt-1 font-display text-xl font-bold leading-tight sm:text-3xl">İmtihan ve Sıralama</p>
          </Link>
          <Button
            variant="ghost"
            onClick={signOut}
            disabled={signingOut}
            aria-label="Çıkış yap"
            title="Çıkış yap"
            className="shrink-0 border border-primary-foreground/20 px-3 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
          >
            <LogOut className="size-5 sm:size-4" /> <span className="hidden sm:inline">Çıkış</span>
          </Button>
        </div>
        <nav className="mx-auto hidden max-w-7xl sm:block overflow-x-auto px-2 sm:px-4" aria-label="Ana menü">
          <ul className="flex gap-2 pb-4">
            {items.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <Button asChild variant="ghost" className="rounded-full px-4 text-primary-foreground/85 hover:bg-primary-foreground/10 hover:text-primary-foreground">
                <Link
                  to={to}
                  activeOptions={{ exact: to === "/panel" }}
                  activeProps={{ className: "bg-card !text-primary font-semibold hover:!bg-card" }}
                >
                  <Icon className="size-4" />
                  {label}
                </Link>
                </Button>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main id="ana-icerik" className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10">
        {(title || actions) && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            {title && <h1 className="min-w-0 break-words text-2xl font-bold sm:text-4xl">{title}</h1>}
            {actions && <div className="flex max-w-full flex-wrap gap-2">{actions}</div>}
          </div>
        )}
        {children}
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 px-2 pb-[env(safe-area-inset-bottom)] shadow-navigation backdrop-blur-xl sm:hidden" aria-label="Alt menü">
        <ul className="mx-auto flex max-w-lg">
          {tabs.map(({ to, label, icon: Icon }) => (
            <li key={to} className="flex-1">
              <Link to={to} activeOptions={{ exact: to === "/panel" }} className="group flex h-[4.5rem] touch-manipulation flex-col items-center justify-center gap-1 rounded-lg text-[10px] font-medium text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" activeProps={{ className: "!text-primary font-bold" }}>
                <span className="grid h-8 w-12 place-items-center rounded-full transition-colors group-aria-[current=page]:bg-primary-soft"><Icon className="size-[22px] group-aria-[current=page]:stroke-[2.5]" /></span>
                {to === "/imtihanlar" ? "İmtihan" : label}
              </Link>
            </li>
          ))}
          {secondaryItems.length > 0 && (
            <li className="flex-1">
              <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" aria-label="Diğer sayfalar" className={cn("h-[4.5rem] w-full flex-col gap-1 rounded-lg px-0 text-[10px] text-muted-foreground hover:bg-transparent", secondaryActive && "text-primary")}>
                    <span className={cn("grid h-8 w-12 place-items-center rounded-full", secondaryActive && "bg-primary-soft")}><MoreHorizontal className="size-[22px]!" /></span>
                    Diğer
                  </Button>
                </SheetTrigger>
                <SheetContent side="bottom" className="max-h-[85dvh] overflow-y-auto rounded-t-2xl bg-card px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6">
                  <SheetHeader className="mb-5 text-left">
                    <SheetTitle>Diğer</SheetTitle>
                    <SheetDescription>{region ?? "Mıntıka"}</SheetDescription>
                  </SheetHeader>
                  <div className="divide-y">
                    {secondaryItems.map(({ to, label, icon: Icon }) => (
                      <Button key={to} asChild variant="ghost" className="h-16 w-full justify-start px-2">
                        <Link to={to} onClick={() => setMenuOpen(false)} activeProps={{ className: "text-primary" }}>
                          <span className="grid size-10 place-items-center rounded-lg bg-muted text-primary"><Icon className="size-5!" /></span>
                          <span className="flex-1">{label}</span><ChevronRight className="text-muted-foreground" />
                        </Link>
                      </Button>
                    ))}
                  </div>
                </SheetContent>
              </Sheet>
            </li>
          )}
        </ul>
      </nav>
    </div>
  );
}

export function RankBadge({ rank }: { rank: number }) {
  return (
    <span
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold",
        rank === 1 && "bg-gold text-accent-foreground",
        rank === 2 && "bg-silver text-primary-foreground",
        rank === 3 && "bg-bronze text-primary-foreground",
        rank > 3 && "bg-muted text-muted-foreground",
      )}
    >
      {rank}
    </span>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed bg-card/60 px-6 py-12 text-center text-sm leading-relaxed text-muted-foreground" role="status">{children}</div>
  );
}

export function Card({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={cn("rounded-lg border bg-card shadow-xs", className)} style={style}>
      {children}
    </div>
  );
}

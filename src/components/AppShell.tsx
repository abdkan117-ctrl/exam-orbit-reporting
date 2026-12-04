import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, type CSSProperties, type ReactNode } from "react";
import {
  BarChart3, BookOpen, ChevronRight, ClipboardList, FileDown, Home, LogOut, MoreHorizontal, Plus, Settings, Trophy, Users,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { coursesQuery, useMe } from "@/lib/data";
import { getRegionName } from "@/lib/app.functions";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AddStudentForm } from "@/components/StudentManager";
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
  const [addOpen, setAddOpen] = useState(false);
  const { data: courses = [] } = useQuery({ ...coursesQuery, enabled: !!me?.isAdmin });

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
  const showMore = !!me;
  // Pathname switches the moment a tab is tapped, before the page finishes loading, so the highlight never lags.
  const isActive = (to: string) => (to === "/panel" ? pathname === to : pathname === to || pathname.startsWith(`${to}/`));
  const secondaryActive = secondaryItems.some((item) => isActive(item.to));

  return (
    <div className="min-h-dvh pb-[calc(5rem+env(safe-area-inset-bottom))] sm:pb-0">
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
            className="hidden shrink-0 border border-primary-foreground/20 px-3 sm:inline-flex text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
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
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] shadow-navigation backdrop-blur-xl sm:hidden" aria-label="Alt menü">
        <ul className="mx-auto flex max-w-md items-stretch">
          {tabs.map(({ to, label, icon: Icon }) => {
            const active = isActive(to);
            return (
              <li key={to} className="min-w-0 flex-1">
                <Link to={to} activeOptions={{ exact: to === "/panel" }} className="group flex h-16 touch-manipulation select-none flex-col items-center justify-center gap-1 focus-visible:outline-hidden">
                  <TabIcon active={active}><Icon className={cn("size-[22px]", active && "stroke-[2.3]")} /></TabIcon>
                  <span className={cn("max-w-full truncate px-1 text-[11px] leading-none", active ? "font-semibold text-primary" : "font-medium text-muted-foreground")}>{to === "/imtihanlar" ? "İmtihan" : label}</span>
                </Link>
              </li>
            );
          })}
          {showMore && (
            <li className="min-w-0 flex-1">
              <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
                <SheetTrigger asChild>
                  <button type="button" aria-label="Diğer sayfalar" className="group flex h-16 w-full touch-manipulation select-none flex-col items-center justify-center gap-1 focus-visible:outline-hidden">
                    <TabIcon active={secondaryActive || menuOpen}><MoreHorizontal className="size-[22px]" /></TabIcon>
                    <span className={cn("text-[11px] leading-none", secondaryActive || menuOpen ? "font-semibold text-primary" : "font-medium text-muted-foreground")}>Diğer</span>
                  </button>
                </SheetTrigger>
                <SheetContent side="bottom" className="max-h-[85dvh] overflow-y-auto rounded-t-3xl bg-card px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3">
                  <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-muted" aria-hidden />
                  <SheetHeader className="mb-4 p-0 text-left">
                    <SheetTitle>Diğer sayfalar</SheetTitle>
                    <SheetDescription>{region ?? "Mıntıka"}</SheetDescription>
                  </SheetHeader>
                  <div className="overflow-hidden rounded-2xl border bg-background">
                    {secondaryItems.map(({ to, label, icon: Icon }) => (
                      <Link key={to} to={to} onClick={() => setMenuOpen(false)} className="flex h-14 touch-manipulation items-center gap-3 border-b px-4 font-medium transition-colors last:border-b-0 active:bg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring aria-[current=page]:text-primary">
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-primary"><Icon className="size-[18px]" /></span>
                        <span className="min-w-0 flex-1 truncate">{label}</span>
                        <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                      </Link>
                    ))}
                  </div>
                  {me?.isAdmin && (
                    <Button
                      onClick={() => {
                        setMenuOpen(false);
                        // The sheet unmounts first; the dialog opens right after so both layers never fight for focus.
                        window.setTimeout(() => setAddOpen(true), 200);
                      }}
                      className="mt-4 h-12 w-full rounded-2xl"
                    >
                      <Plus /> Öğrenci ekle
                    </Button>
                  )}
                  <Button variant="outline" onClick={signOut} disabled={signingOut} className="mt-4 h-12 w-full rounded-2xl text-destructive hover:text-destructive">
                    <LogOut /> Çıkış yap
                  </Button>
                </SheetContent>
              </Sheet>
            </li>
          )}
        </ul>
      </nav>
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="rounded-lg">
          <DialogHeader>
            <DialogTitle>Yeni öğrenci</DialogTitle>
          </DialogHeader>
          <AddStudentForm courses={courses} onAdded={() => setAddOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TabIcon({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <span className={cn("grid h-8 w-14 place-items-center rounded-full transition-colors duration-150 group-active:bg-muted", active ? "bg-primary-soft text-primary group-active:bg-primary-soft" : "text-muted-foreground")}>
      {children}
    </span>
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

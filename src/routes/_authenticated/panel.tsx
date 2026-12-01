import { createFileRoute, Link, type LinkProps } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { BarChart3, BookOpen, ChevronRight, ClipboardList, FileDown, Share2, Trophy, Users, type LucideIcon } from "lucide-react";
import { AppShell, Card, RankBadge } from "@/components/AppShell";
import { ShareDialog } from "@/components/ShareDialog";
import { defaultPeriod, periodLabel } from "@/components/PeriodSelect";
import { useRankings } from "@/components/RankingsView";
import { rankingsQuery, useMe } from "@/lib/data";
import { courseColorVar, fmt, trUpper } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/panel")({
  head: () => ({
    meta: [
      { title: "Ana Sayfa — Mıntıka İmtihan Sistemi" },
      { name: "description", content: "Kurslar, öğrenciler, imtihanlar ve sıralamalar." },
      { property: "og:title", content: "Ana Sayfa — Mıntıka İmtihan Sistemi" },
      { property: "og:description", content: "Kurslar, öğrenciler, imtihanlar ve sıralamalar." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Panel,
});

function Tile({ to, icon: Icon, title, text }: { to: NonNullable<LinkProps["to"]>; icon: LucideIcon; title: string; text: string }) {
  return (
    <Link to={to} className="group flex items-center gap-4 rounded-2xl border bg-card p-4 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift sm:p-5">
      <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
        <Icon className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-lg font-semibold">{title}</span>
        <span className="block text-sm text-muted-foreground">{text}</span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
    </Link>
  );
}

function Panel() {
  const { data: me } = useMe();
  const { data } = useQuery(rankingsQuery);
  const empty = { courses: [], students: [], exams: [], results: [] };
  const period = data ? defaultPeriod(data.exams) : null;
  const r = useRankings(data ?? empty, period);
  const isAdmin = !!me?.isAdmin;
  const myStanding = me?.courseId ? r.courses.find((c) => c.course_id === me.courseId) : undefined;

  return (
    <AppShell
      title="Hoş geldiniz"
      actions={isAdmin && (
        <ShareDialog
          trigger={
            <button className="hidden items-center gap-2 rounded-xl bg-gold px-5 py-2.5 font-semibold text-accent-foreground shadow-card transition hover:brightness-95 sm:inline-flex">
              <Share2 className="size-4" /> Sıralamayı Paylaş
            </button>
          }
        />
      )}
    >
      <p className="-mt-4 mb-6 text-muted-foreground">İmtihan durumuna kısaca göz atın.</p>
      <section className="mb-5 grid grid-cols-3 gap-3 sm:gap-4">
        <Card className="p-4 sm:p-5">
          <p className="text-sm text-muted-foreground">Kurs</p>
          <p className="mt-1 text-3xl font-extrabold">{data?.courses.length ?? "—"}</p>
        </Card>
        <Card className="p-4 sm:p-5">
          <p className="text-sm text-muted-foreground">Öğrenci</p>
          <p className="mt-1 text-3xl font-extrabold">{data?.students.length ?? "—"}</p>
        </Card>
        <Card className="min-w-0 p-4 sm:p-5">
          <p className="truncate text-sm text-muted-foreground">Son imtihan</p>
          <p className="mt-1 truncate text-2xl font-extrabold sm:text-3xl">{data && period ? (() => { const l = periodLabel(period, data.exams).replace(" İmtihanı", ""); return <><span className="sm:hidden">{l.split(" ")[0]}</span><span className="hidden sm:inline">{l}</span></>; })() : "—"}</p>
        </Card>
      </section>
      {isAdmin && (
        <ShareDialog
          trigger={
            <button className="mb-8 flex w-full items-center justify-center gap-2 rounded-xl bg-gold py-3.5 font-semibold text-accent-foreground shadow-card sm:hidden">
              <Share2 className="size-5" /> Sıralamayı Paylaş
            </button>
          }
        />
      )}

      {!isAdmin && me?.courseId && (
        <Card className="course-stripe mb-8 p-5" style={courseColorVar(r.courseIds, me.courseId)}>
          <p className="text-sm text-muted-foreground">Kursunuz</p>
          <p className="font-display text-2xl font-semibold">{trUpper(r.courseName.get(me.courseId) ?? "")}</p>
          {myStanding ? (
            <p className="mt-2">Son imtihanda <b>{myStanding.rank}.</b> sırada • Ortalama <b>{fmt(myStanding.average)}</b>{myStanding.gapToFirst > 0 && <> • Birinciyle fark <b>−{fmt(myStanding.gapToFirst)}</b></>}</p>
          ) : (
            <p className="mt-2 text-muted-foreground">Son imtihan için sonuç yok.</p>
          )}
          <Link to="/kurslar/$courseId" params={{ courseId: me.courseId }} className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">Kursu ve öğrencileri gör →</Link>
        </Card>
      )}

      {isAdmin && (
        <section className="mb-8">
          <h2 className="mb-3 text-xl font-semibold">1. Hazırlık ve imtihan</h2>
          <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
            <Tile to="/kurslar" icon={BookOpen} title="Kurslar" text="Kurs ekle, sil, başarı durumunu gör." />
            <Tile to="/ogrenciler" icon={Users} title="Öğrenciler" text="Öğrenci ekle, sil, isim değiştir." />
            <Tile to="/imtihanlar" icon={ClipboardList} title="İmtihanlar" text="Cetvel fotoğrafından puan aktar." />
          </div>
        </section>
      )}
      <section>
        <h2 className="mb-3 text-xl font-semibold">{isAdmin ? "2. Sonuçlar" : "Sonuçlar"}</h2>
        <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
          <Tile to="/siralama" icon={Trophy} title="Sıralama" text="Öğrenci ve kurs sıralaması." />
          <Tile to="/analiz" icon={BarChart3} title="Eksik Analizi" text="Bölüm bazında başarı raporu." />
          <Tile to="/pdf" icon={FileDown} title="PDF" text="Cetvel, sıralama ve rapor indir." />
        </div>
      </section>

      {r.courses.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-semibold">İlk 3 kurs — {periodLabel(period, data?.exams ?? [])}</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {r.courses.slice(0, 3).map((c) => (
              <Card key={c.course_id} className="flex items-center gap-4 p-4">
                <span className="[&>span]:size-12 [&>span]:text-base"><RankBadge rank={c.rank} /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{r.courseName.get(c.course_id)}</p>
                  <p className="text-sm text-muted-foreground">Ortalama {fmt(c.average)}</p>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}
    </AppShell>
  );
}

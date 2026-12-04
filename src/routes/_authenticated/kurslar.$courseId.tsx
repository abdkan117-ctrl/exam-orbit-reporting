import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { AppShell, EmptyState } from "@/components/AppShell";
import { PeriodSelect, defaultPeriod, periodLabel } from "@/components/PeriodSelect";
import { useRankings } from "@/components/RankingsView";
import { AddStudentForm, StudentRow, sortStudents } from "@/components/StudentManager";
import { coursesQuery, examsQuery, rankingsQuery, resultsQuery, studentsQuery, useMe } from "@/lib/data";
import { fmt, fullName } from "@/lib/format";
import type { Period } from "@/lib/scoring";

export const Route = createFileRoute("/_authenticated/kurslar/$courseId")({
  head: () => ({
    meta: [
      { title: "Kurs — Mıntıka İmtihan Sistemi" },
      { name: "description", content: "Kursun öğrencileri, imtihan sonuçları, ortalaması ve sırası." },
      { property: "og:title", content: "Kurs — Mıntıka İmtihan Sistemi" },
      { property: "og:description", content: "Kursun öğrencileri, imtihan sonuçları, ortalaması ve sırası." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CoursePage,
});

function CoursePage() {
  const { courseId } = Route.useParams();
  const { data: me } = useMe();
  const { data: courses = [] } = useQuery(coursesQuery);
  const { data: students = [] } = useQuery(studentsQuery);
  const { data: exams = [] } = useQuery(examsQuery);
  const { data: results = [] } = useQuery(resultsQuery);
  const { data: rk } = useQuery(rankingsQuery);
  const [period, setPeriod] = useState<Period | null>(null);
  const activePeriod = period ?? defaultPeriod(exams);
  // Course rank needs every course → use the ranking data; section scores come from own results.
  const all = useRankings(rk ?? { courses: [], students: [], exams: [], results: [] }, activePeriod);
  const own = useRankings({ courses, students, exams, results }, activePeriod);

  const course = courses.find((c) => c.id === courseId);
  const list = sortStudents(students.filter((s) => s.course_id === courseId));
  const standing = all.courses.find((c) => c.course_id === courseId);
  const ranked = own.perCourse.get(courseId) ?? [];
  const isAdmin = !!me?.isAdmin;

  if (!course) return <AppShell><EmptyState>Kurs bulunamadı.</EmptyState></AppShell>;

  return (
    <AppShell>
      <section className="mb-8 border-b pb-7">
        <div className="grid min-w-0 gap-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <div className="min-w-0">
            {isAdmin && <Link to="/kurslar" className="text-sm text-muted-foreground hover:underline">← Kurslar</Link>}
            <h1 className="mt-3 text-2xl font-semibold [overflow-wrap:anywhere] sm:text-3xl">{course.name}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{list.length} öğrenci</p>
          </div>
          {standing && (
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-t pt-4 sm:border-0 sm:pt-0">
              <div className="min-w-0 sm:text-right">
                <p className="text-sm text-muted-foreground">Başarı ortalaması</p>
                <p className="mt-1 text-3xl font-semibold">{fmt(standing.average)}</p>
                <p className="text-xs text-muted-foreground">{standing.gapToFirst > 0 ? `Birinciyle fark −${fmt(standing.gapToFirst)}` : "Mıntıka birincisi"}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Genel sıra</p>
                <p className="mt-1 text-3xl font-semibold">{standing.rank}.</p>
              </div>
            </div>
          )}
        </div>
      </section>

      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-5 lg:gap-10">
        <section className="min-w-0 space-y-3 lg:col-span-2">
          <h2 className="text-xl font-semibold">Öğrenciler</h2>
          {isAdmin && <div className="hidden sm:block"><AddStudentForm courses={courses} fixedCourseId={courseId} /></div>}
          {list.length === 0 ? (
            <EmptyState>Bu kursta öğrenci yok.</EmptyState>
          ) : (
            <div className="divide-y border-y">
              {list.map((s) => <StudentRow key={s.id} student={s} editable={isAdmin} />)}
            </div>
          )}
        </section>

        <section className="min-w-0 space-y-3 lg:col-span-3">
          <div className="grid min-w-0 gap-3 sm:flex sm:items-center sm:justify-between">
            <h2 className="text-xl font-semibold">İmtihan sonuçları</h2>
            {exams.length > 0 && <PeriodSelect exams={exams} value={activePeriod} onChange={setPeriod} />}
          </div>
          <p className="text-sm text-muted-foreground">{periodLabel(activePeriod, exams)}</p>
          {ranked.length === 0 ? (
            <EmptyState>Bu dönem için sonuç yok.</EmptyState>
          ) : (
            <>
            <div className="divide-y border-y sm:hidden">
              {ranked.map((g) => {
                const s = own.studentMap.get(g.student_id);
                if (!s) return null;
                return (
                  <div key={g.student_id} className="py-4">
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                      <div className="flex min-w-0 items-start gap-2">
                        <span className="shrink-0 text-sm text-muted-foreground">{g.rank}.</span>
                        <span className="min-w-0 font-semibold [overflow-wrap:anywhere]">{fullName(s)}</span>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-xs text-muted-foreground">Ortalama</p>
                        <p className="text-lg font-bold tabular-nums">{fmt(g.total)}</p>
                      </div>
                    </div>
                    <dl className="mt-3 grid grid-cols-4 gap-2 text-center text-sm">
                      {([["Kıraat", g.kiraat], ["Ezber", g.ezber], ["İlmihal", g.ilmihal], ["Siyer", g.siyer]] as const).map(([label, score]) => (
                        <div key={label} className="min-w-0"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-1 font-medium tabular-nums">{fmt(score)}</dd></div>
                      ))}
                    </dl>
                  </div>
                );
              })}
            </div>
            <div className="hidden min-w-0 overflow-x-auto border-y sm:block">
              <table className="w-full min-w-[560px] text-sm">
                <thead className="text-left text-xs text-muted-foreground">
                  <tr>
                    <th className="px-3 py-3">Sıra</th>
                    <th className="px-3 py-3">Öğrenci</th>
                    <th className="px-2 py-3 text-center">Kıraat</th>
                    <th className="px-2 py-3 text-center">Ezber</th>
                    <th className="px-2 py-3 text-center">İlmihal</th>
                    <th className="px-2 py-3 text-center">Siyer</th>
                    <th className="px-3 py-3 text-center">Ortalama</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {ranked.map((g) => {
                    const s = own.studentMap.get(g.student_id);
                    if (!s) return null;
                    return (
                      <tr key={g.student_id}>
                        <td className="px-3 py-4 text-muted-foreground">{g.rank}.</td>
                        <td className="px-3 py-2.5"><span className="student-name">{fullName(s)}</span></td>
                        <td className="px-2 text-center">{fmt(g.kiraat)}</td>
                        <td className="px-2 text-center">{fmt(g.ezber)}</td>
                        <td className="px-2 text-center">{fmt(g.ilmihal)}</td>
                        <td className="px-2 text-center">{fmt(g.siyer)}</td>
                        <td className="px-3 text-center text-base font-extrabold">{fmt(g.total)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            </>
          )}
        </section>
      </div>
    </AppShell>
  );
}

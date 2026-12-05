import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, EmptyState, RankBadge } from "@/components/AppShell";
import { PeriodSelect, defaultPeriod, periodLabel } from "@/components/PeriodSelect";
import { cn } from "@/lib/utils";
import { courseColorVar, fmt, fullName, trUpper } from "@/lib/format";
import { rankCourses, rankStudents, studentScores, type Course, type Exam, type Period, type ResultRow, type Student } from "@/lib/scoring";

export interface RankingsInput {
  courses: Course[];
  students: Student[];
  exams: Exam[];
  results: ResultRow[];
  /** Set on a course's share link: only that course's students, other courses by rank only. */
  scopeCourseId?: string | null;
}

export function useRankings(data: RankingsInput, period: Period | null) {
  return useMemo(() => {
    const courseIds = data.courses.map((c) => c.id);
    const courseName = new Map(data.courses.map((c) => [c.id, c.name]));
    const studentMap = new Map(data.students.map((s) => [s.id, s]));
    if (!period) return { courseIds, courseName, studentMap, scores: [], general: [], courses: [], perCourse: new Map<string, ReturnType<typeof rankStudents>>() };
    const scores = studentScores(data.results, data.exams, period).filter((s) => studentMap.has(s.student_id));
    const general = rankStudents(scores);
    // A course link has only its own students; other courses rank from their anonymous totals.
    const courses = rankCourses(data.scopeCourseId ? studentScores(data.results, data.exams, period) : scores).filter((c) => courseName.has(c.course_id));
    const perCourse = new Map(data.courses.map((c) => [c.id, rankStudents(scores, c.id)]));
    return { courseIds, courseName, studentMap, scores, general, courses, perCourse };
  }, [data, period]);
}

export function RankingsView({ data, initialCourseId }: { data: RankingsInput; initialCourseId?: string | null }) {
  const [period, setPeriod] = useState<Period | null>(() => defaultPeriod(data.exams));
  const scope = data.scopeCourseId ?? null;
  const [courseTab, setCourseTab] = useState<string | null>(scope ?? initialCourseId ?? data.courses[0]?.id ?? null);
  const [q, setQ] = useState("");
  const r = useRankings(data, period);

  const courseRankOf = (studentId: string, courseId: string) =>
    r.perCourse.get(courseId)?.find((x: { student_id: string }) => x.student_id === studentId)?.rank;

  const found = q.trim().length >= 2
    ? r.general.filter((g) => {
        const s = r.studentMap.get(g.student_id);
        return s && fullName(s).toLocaleLowerCase("tr").includes(q.trim().toLocaleLowerCase("tr"));
      })
    : [];

  if (!data.exams.length) return <EmptyState>Henüz imtihan yapılmadı.</EmptyState>;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PeriodSelect exams={data.exams} value={period} onChange={setPeriod} />
        {!scope && <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Öğrenci adı ile sıranı bul" className="h-10 bg-card pl-9" />
        </div>}
      </div>

      {found.length > 0 && (
        <Card className="divide-y">
          {found.slice(0, 8).map((g) => {
            const s = r.studentMap.get(g.student_id);
            if (!s) return null;
            return (
              <div key={g.student_id} className="flex flex-wrap items-center gap-x-6 gap-y-1 px-4 py-3" style={courseColorVar(r.courseIds, g.course_id)}>
                <span className="student-name min-w-40 flex-1">{fullName(s)}</span>
                <span className="text-sm font-semibold course-text">{r.courseName.get(g.course_id)}</span>
                <span className="text-sm">Genel: <b>{g.rank}.</b></span>
                <span className="text-sm">Kurs içi: <b>{courseRankOf(g.student_id, g.course_id)}.</b></span>
                <span className="text-sm">Puan: <b>{fmt(g.total)}</b></span>
              </div>
            );
          })}
        </Card>
      )}

      <p className="text-sm font-medium text-muted-foreground">{periodLabel(period, data.exams)}</p>

      <Tabs defaultValue={scope ? "incourse" : "courses"}>
        <TabsList className={cn("grid h-auto w-full p-1 sm:inline-flex sm:w-auto", scope ? "grid-cols-2" : "grid-cols-3")}>
          <TabsTrigger value="courses" className="px-2 sm:px-4"><span className="sm:hidden">Kurslar</span><span className="hidden sm:inline">Kurs Sıralaması</span></TabsTrigger>
          {!scope && <TabsTrigger value="general" className="px-2 sm:px-4"><span className="sm:hidden">Öğrenciler</span><span className="hidden sm:inline">Genel Öğrenci Sıralaması</span></TabsTrigger>}
          <TabsTrigger value="incourse" className="px-2 sm:px-4"><span className="sm:hidden">{scope ? "Kursumuz" : "Kurs içi"}</span><span className="hidden sm:inline">{scope ? "Kursumuzun Sıralaması" : "Kurs İçi Sıralama"}</span></TabsTrigger>
        </TabsList>

        <TabsContent value="courses" className="mt-4 space-y-3">
          {r.courses.length === 0 && <EmptyState>Bu dönem için sonuç yok.</EmptyState>}
          {r.courses.map((c) => scope && c.course_id !== scope ? (
            <Card key={c.course_id} className="flex items-center gap-4 px-4 py-4 sm:px-5">
              <RankBadge rank={c.rank} />
              <p className="min-w-0 flex-1 truncate font-display text-lg font-semibold">{trUpper(r.courseName.get(c.course_id) ?? "")}</p>
            </Card>
          ) : (
            <Card key={c.course_id} className={cn("flex items-center gap-4 px-4 py-4 sm:px-5", scope && "border-primary ring-1 ring-primary")}>
              <RankBadge rank={c.rank} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-lg font-semibold">{trUpper(r.courseName.get(c.course_id) ?? "")}</p>
                <p className="text-sm text-muted-foreground">{c.studentCount} öğrenci</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-extrabold text-primary">{fmt(c.average)}</p>
                <p className="text-xs text-muted-foreground">{c.gapToFirst > 0 ? `Birinciyle fark: −${fmt(c.gapToFirst)}` : "Birinci"}</p>
              </div>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="general" className="mt-4">
          {r.general.length === 0 ? (
            <EmptyState>Bu dönem için sonuç yok.</EmptyState>
          ) : (
            <div className="space-y-3">
              {r.general.map((g) => {
                const s = r.studentMap.get(g.student_id);
                if (!s) return null;
                return (
                  <Card key={g.student_id} className="flex items-center gap-4 px-4 py-4 sm:px-5">
                    <span className="[&>span]:size-11 [&>span]:text-base"><RankBadge rank={g.rank} /></span>
                    <div className="min-w-0 flex-1">
                      <p className="break-words text-base font-semibold sm:text-lg">{fullName(s)}</p>
                      <p className="text-sm text-muted-foreground">
                        {r.courseName.get(g.course_id)} • Kıraat {fmt(g.kiraat)} &nbsp;Ezber {fmt(g.ezber)}
                        <br className="sm:hidden" /><span className="hidden sm:inline"> &nbsp;</span>İlmihal {fmt(g.ilmihal)} &nbsp;Siyer {fmt(g.siyer)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-2xl font-extrabold text-primary">{fmt(g.total)}</p>
                      <p className="text-xs text-muted-foreground">Toplam</p>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="incourse" className="mt-4 space-y-4">
          {!scope && <div className="flex flex-wrap gap-2">
            {data.courses.map((c) => (
              <Button variant={courseTab === c.id ? "default" : "outline"}
                key={c.id}
                onClick={() => setCourseTab(c.id)}
                aria-pressed={courseTab === c.id}
                className="h-auto min-h-11 whitespace-normal text-left"
              >
                {c.name}
              </Button>
            ))}
          </div>}
          {courseTab && (() => {
            const rows = r.perCourse.get(courseTab) ?? [];
            const standing = r.courses.find((c) => c.course_id === courseTab);
            return (
              <Card className="overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
                  <div className="flex min-w-0 items-center gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-lg font-bold text-primary-foreground">{trUpper(r.courseName.get(courseTab) ?? "?").charAt(0)}</span><p className="min-w-0 truncate font-display text-xl font-semibold">{trUpper(r.courseName.get(courseTab) ?? "")}</p></div>
                  {standing && (
                    <p className="text-sm text-muted-foreground">
                      Kurs sırası <b>{standing.rank}.</b> • Ortalama <b>{fmt(standing.average)}</b>
                      {standing.gapToFirst > 0 && <> • Birinciyle fark <b>−{fmt(standing.gapToFirst)}</b></>}
                    </p>
                  )}
                </div>
                {rows.length === 0 ? (
                  <p className="px-5 py-8 text-center text-muted-foreground">Bu dönem için sonuç yok.</p>
                ) : (
                  <div className="divide-y">
                    {rows.map((g: { student_id: string; rank: number; total: number }) => {
                      const s = r.studentMap.get(g.student_id);
                      if (!s) return null;
                      const gen = r.general.find((x) => x.student_id === g.student_id);
                      return (
                        <div key={g.student_id} className="flex items-center gap-3 px-5 py-3">
                          <RankBadge rank={g.rank} />
                          <div className="min-w-0 flex-1">
                            <p className="student-name truncate">{fullName(s)}</p>
                            {gen && !scope && <p className="text-sm text-muted-foreground">Genel sıra: {gen.rank}.</p>}
                          </div>
                          <span className="text-xl font-extrabold">{fmt(g.total)}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            );
          })()}
        </TabsContent>
      </Tabs>
    </div>
  );
}

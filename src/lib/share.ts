import type { RankingData } from "./app.functions";

/**
 * A course's share page: its own students with names and scores; other courses
 * keep only anonymous totals so the course ranking can still be computed.
 */
export function scopeRankingData(data: RankingData, courseId: string): RankingData & { scopeCourseId: string } {
  const anon = new Map<string, string>();
  return {
    ...data,
    scopeCourseId: courseId,
    students: data.students.filter((s) => s.course_id === courseId),
    results: data.results.map((r) => {
      if (r.course_id === courseId) return r;
      if (!anon.has(r.student_id)) anon.set(r.student_id, `x${anon.size}`);
      return { ...r, student_id: anon.get(r.student_id)!, kiraat: 0, ezber: 0, ilmihal: 0, siyer: 0, tecvid_deduction: 0 };
    }),
  };
}

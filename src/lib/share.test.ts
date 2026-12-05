import { describe, expect, it } from "vitest";
import { scopeRankingData } from "./share";

const base = {
  regionName: "M", courses: [{ id: "a", name: "A" }, { id: "b", name: "B" }], exams: [],
  students: [{ id: "s1", course_id: "a", first_name: "Ali", last_name: "" }, { id: "s2", course_id: "b", first_name: "Veli", last_name: "" }],
  results: [
    { exam_id: "e", student_id: "s1", course_id: "a", kiraat: 90, ezber: 80, ilmihal: 70, siyer: 60, total: 75, tecvid_deduction: 0, kiraat_errors: [] },
    { exam_id: "e", student_id: "s2", course_id: "b", kiraat: 90, ezber: 80, ilmihal: 70, siyer: 60, total: 75, tecvid_deduction: 0, kiraat_errors: [] },
  ],
};

describe("course share link", () => {
  it("shows only the course's own students", () => {
    const d = scopeRankingData(base, "a");
    expect(d.students.map((s) => s.first_name)).toEqual(["Ali"]);
  });
  it("hides other courses' student identities and subject scores but keeps totals for course ranking", () => {
    const other = scopeRankingData(base, "a").results.find((r) => r.course_id === "b")!;
    expect(other.student_id).not.toBe("s2");
    expect(other.kiraat).toBe(0);
    expect(other.total).toBe(75);
  });
});

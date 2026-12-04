import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { GraduationCap, User, ChevronLeft, ChevronRight, Plus, Search } from "lucide-react";
import { AppShell, EmptyState } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { AddStudentForm, StudentRow, sortStudents } from "@/components/StudentManager";
import { coursesQuery, studentsQuery } from "@/lib/data";
import { fullName } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/ogrenciler")({
  head: () => ({
    meta: [
      { title: "Öğrenciler — Mıntıka İmtihan Sistemi" },
      { name: "description", content: "Kurslara göre öğrenci listesi; ekleme, silme ve isim değiştirme." },
      { property: "og:title", content: "Öğrenciler — Mıntıka İmtihan Sistemi" },
      { property: "og:description", content: "Kurslara göre öğrenci listesi; ekleme, silme ve isim değiştirme." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: StudentsPage,
});

function StudentsPage() {
  const { data: courses = [] } = useQuery(coursesQuery);
  const { data: students = [] } = useQuery(studentsQuery);
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const needle = q.trim().toLocaleLowerCase("tr");
  const selected = courses.find((c) => c.id === openId);
  const selectedList = selected ? sortStudents(students.filter((s) => s.course_id === selected.id)) : [];
  const filtered = needle ? students.filter((s) => fullName(s).toLocaleLowerCase("tr").includes(needle)) : students;

  return (
    <AppShell title="Öğrenciler" actions={!selected && courses.length > 0 && <Dialog>
      <DialogTrigger asChild><Button className="hidden sm:inline-flex"><Plus /> Öğrenci ekle</Button></DialogTrigger>
      <DialogContent className="rounded-lg"><DialogHeader><DialogTitle>Yeni öğrenci</DialogTitle></DialogHeader><AddStudentForm courses={courses} /></DialogContent>
    </Dialog>}>
      {courses.length === 0 ? (
        <EmptyState>Önce Kurslar sayfasından kurs ekleyin.</EmptyState>
      ) : (
        selected ? (
          <div>
            <Button variant="ghost" type="button" onClick={() => setOpenId(null)} className="mb-5 -ml-2 gap-1 px-2 text-muted-foreground hover:text-primary">
              <ChevronLeft className="size-5" /> Kurslar
            </Button>
            <div className="mb-6 flex items-center gap-4">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary/10 text-xl font-bold text-primary">{selected.name.charAt(0).toLocaleUpperCase("tr-TR")}</span>
              <div className="min-w-0">
                <h2 className="break-words text-2xl font-bold">{selected.name}</h2>
                <p className="mt-0.5 text-sm text-muted-foreground">{selectedList.length} öğrenci</p>
              </div>
            </div>
            <div className="overflow-hidden rounded-2xl border bg-card shadow-xs">
              <div className="flex items-center justify-between border-b bg-primary/10 px-4 py-3 text-sm font-medium text-primary sm:px-5"><span className="inline-flex items-center gap-2"><User className="size-4" /> Adı Soyadı</span><span className="inline-flex items-center gap-2"><GraduationCap className="size-4" /> Düzenle</span></div>
              {selectedList.length === 0 ? (
                <p className="py-10 text-center text-sm text-muted-foreground">Bu kursta henüz öğrenci yok.</p>
              ) : (
                <div className="divide-y">{selectedList.map((s, i) => <StudentRow key={s.id} student={s} editable index={i + 1} subtitle={selected.name} />)}</div>
              )}
            </div>
          </div>
        ) : (
        <>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">{students.length} öğrenci · {courses.length} kurs</p>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input aria-label="Öğrenci ara" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Öğrenci ara" className="h-11 rounded-md bg-card pl-9 shadow-none" />
            </div>
          </div>
          {needle ? (
            filtered.length === 0 ? <EmptyState>Aramanızla eşleşen öğrenci bulunamadı.</EmptyState> : (
              <div className="overflow-hidden rounded-2xl border bg-card shadow-xs">
                <div className="flex items-center justify-between border-b bg-primary/10 px-4 py-3 text-sm font-medium text-primary sm:px-5"><span className="inline-flex items-center gap-2"><User className="size-4" /> Adı Soyadı</span><span className="inline-flex items-center gap-2"><GraduationCap className="size-4" /> Düzenle</span></div>
                <div className="divide-y">
                  {sortStudents(filtered).map((s, i) => (
                    <StudentRow key={s.id} student={s} editable index={i + 1} subtitle={courses.find((c) => c.id === s.course_id)?.name} />
                  ))}
                </div>
              </div>
            )
          ) : (
            <div className="divide-y overflow-hidden rounded-2xl border bg-card shadow-xs">
              {courses.map((c) => {
                const count = students.filter((s) => s.course_id === c.id).length;
                return (
                  <Button variant="ghost" key={c.id} type="button" onClick={() => setOpenId(c.id)} className="group h-auto min-h-[4.5rem] w-full justify-start gap-4 whitespace-normal rounded-none px-4 py-4 text-left hover:bg-muted/40 sm:px-6">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 font-bold text-primary">{c.name.charAt(0).toLocaleUpperCase("tr-TR")}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block break-words text-base font-semibold sm:text-lg">{c.name}</span>
                      <span className="block text-sm text-muted-foreground">{count} öğrenci</span>
                    </span>
                    <ChevronRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                  </Button>
                );
              })}
            </div>
          )}
        </>
        )
      )}
    </AppShell>
  );
}

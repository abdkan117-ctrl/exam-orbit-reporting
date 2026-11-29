import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ChevronDown, Plus, Search } from "lucide-react";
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
  const filtered = needle ? students.filter((s) => fullName(s).toLocaleLowerCase("tr").includes(needle)) : students;

  return (
    <AppShell title="Öğrenciler" actions={courses.length > 0 && <Dialog>
      <DialogTrigger asChild><Button><Plus /> Öğrenci ekle</Button></DialogTrigger>
      <DialogContent className="rounded-lg"><DialogHeader><DialogTitle>Yeni öğrenci</DialogTitle></DialogHeader><AddStudentForm courses={courses} /></DialogContent>
    </Dialog>}>
      {courses.length === 0 ? (
        <EmptyState>Önce Kurslar sayfasından kurs ekleyin.</EmptyState>
      ) : (
        <>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">{students.length} öğrenci · {courses.length} kurs</p>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input aria-label="Öğrenci ara" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Öğrenci ara" className="h-11 rounded-md bg-card pl-9 shadow-none" />
          </div>
          </div>
          {needle && filtered.length === 0 && <EmptyState>Aramanızla eşleşen öğrenci bulunamadı.</EmptyState>}
          <div className="overflow-hidden rounded-2xl border bg-card shadow-xs divide-y">
            {courses.map((c) => {
              const list = sortStudents(filtered.filter((s) => s.course_id === c.id));
              if (needle && !list.length) return null;
              const open = !!needle || openId === c.id;
              return (
                <section key={c.id}>
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenId(open && !needle ? null : c.id)}
                    className="flex min-h-[4.5rem] w-full items-center gap-4 px-4 py-4 text-left transition-colors hover:bg-muted/40 sm:px-6"
                  >
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 font-bold text-primary">{c.name.charAt(0).toLocaleUpperCase("tr-TR")}</span>
                    <h2 className="min-w-0 flex-1 break-words text-base font-semibold sm:text-lg">{c.name}</h2>
                    <span className="shrink-0 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">{list.length} öğrenci</span>
                    <ChevronDown className={`size-5 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
                  </button>
                  {open && (
                    <div className="divide-y bg-background/50 px-4 sm:px-6">
                      {list.length === 0 && <p className="py-5 text-sm text-muted-foreground">Öğrenci yok.</p>}
                      {list.map((s) => <StudentRow key={s.id} student={s} editable />)}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </>
      )}
    </AppShell>
  );
}

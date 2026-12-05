import { useQuery } from "@tanstack/react-query";
import { Copy, MessageCircle, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { coursesQuery, settingsQuery } from "@/lib/data";
import { getCourseShareToken } from "@/lib/app.functions";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";

export function ShareDialog({ trigger }: { trigger?: React.ReactNode }) {
  const { data } = useQuery(settingsQuery);
  const { data: courses = [] } = useQuery(coursesQuery);
  const [courseId, setCourseId] = useState("");
  const courseToken = useServerFn(getCourseShareToken);
  const { data: course } = useQuery({
    queryKey: ["course-share", courseId, data?.share_token],
    queryFn: () => courseToken({ data: { courseId } }),
    enabled: !!courseId,
  });
  const token = courseId ? course?.token : data?.share_token;
  const url = token && typeof window !== "undefined" ? `${window.location.origin}/s/${token}` : "";
  const courseName = courses.find((c) => c.id === courseId)?.name;
  const text = `${courseName ?? data?.region_name ?? ""} imtihan sıralaması: ${url}`;

  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="default"><Share2 /> Sıralamayı Paylaş</Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Sıralamayı Paylaş</DialogTitle>
          <DialogDescription>
            {courseId
              ? "Bu kurs yalnız kendi öğrencilerini ve puanlarını görür; diğer kursları sadece kurs sıralamasında kaçıncı olduklarıyla görür."
              : "Bu bağlantıyı açan herkes bütün sıralamaları görür. Kimse puan değiştiremez."}
          </DialogDescription>
        </DialogHeader>
        <label className="grid gap-1.5 text-sm font-medium">
          Kime gönderilecek?
          <select value={courseId} onChange={(e) => setCourseId(e.target.value)} className="h-11 rounded-lg border bg-card px-3 text-base sm:h-10 sm:text-sm">
            <option value="">Herkes (bütün sıralama)</option>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.name} kursuna</option>)}
          </select>
        </label>
        <div className="flex gap-2">
          <Input readOnly value={url} onFocus={(e) => e.currentTarget.select()} />
          <Button
            variant="outline"
            onClick={async () => {
              await navigator.clipboard.writeText(url);
              toast.success("Bağlantı kopyalandı");
            }}
          >
            <Copy /> Kopyala
          </Button>
        </div>
        <Button asChild variant="success" className="h-11">
          <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer">
            <MessageCircle /> WhatsApp ile gönder
          </a>
        </Button>
      </DialogContent>
    </Dialog>
  );
}

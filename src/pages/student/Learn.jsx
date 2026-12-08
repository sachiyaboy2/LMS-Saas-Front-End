import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, ChevronDown, LockKeyhole, PlayCircle } from "lucide-react";
import { useI18n } from "../../lib/i18n.jsx";
import { api } from "../../lib/api.js";
import { useResource } from "../../lib/hooks.js";
import { Button, PageHeader } from "../../components/Primitives.jsx";
import { ErrorState, LoadingBlock, Notice } from "../../components/States.jsx";
import { categoryLabel } from "../../lib/format.js";
import { LessonCategories, lessonCategories } from "../../components/LessonCategories.jsx";

function videoAddress(value, type) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
    if (type === "zoom" && (url.hostname === "zoom.us" || url.hostname.endsWith(".zoom.us"))) return url.href;
    if (type !== "youtube") return null;
    const [, route, segment] = url.pathname.split("/");
    let id;
    if (url.hostname === "youtu.be") id = route;
    if (["youtube.com", "www.youtube.com", "m.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com"].includes(url.hostname)) {
      id = route === "watch" ? url.searchParams.get("v") : ["shorts", "live", "embed"].includes(route) ? segment : null;
    }
    return /^[A-Za-z0-9_-]{11}$/.test(id || "") ? "https://www.youtube-nocookie.com/embed/" + id + "?playsinline=1" : null;
  } catch {
    return null;
  }
}

function LessonPlayer({ id }) {
  const { t } = useI18n();
  const lesson = useResource(() => api.get("/student/lessons/" + id), [id]);
  const [videoIndex, setVideoIndex] = useState(0);
  if (lesson.loading) return <LoadingBlock rows={3} />;
  if (lesson.error) return <ErrorState error={lesson.error} onRetry={lesson.reload} />;
  const { title, description, videos } = lesson.data;
  const video = videos[videoIndex];
  const address = video && videoAddress(video.url, video.type);
  return (
    <section className="section-card section-card-body stack">
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      {!video && <Notice>No recordings have been added to this lesson yet.</Notice>}
      {video && !address && <Notice tone="warning">This video link is unavailable. Ask your teacher to check it.</Notice>}
      {address && video.type === "youtube" && (
        <div className="learn-player">
          <iframe key={address} title={video.title} src={address} referrerPolicy="strict-origin-when-cross-origin"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen />
        </div>
      )}
      {address && video.type === "zoom" && <Button as="a" href={address} target="_blank" rel="noopener noreferrer">{t("student.lesson.join")}</Button>}
      {video?.description && <p>{video.description}</p>}
      {videos.length > 1 && (
        <div className="grid gap-2" aria-label={t("student.lesson.video")} role="group">
          {videos.map((item, index) => (
            <button key={item.id} type="button" onClick={() => setVideoIndex(index)} aria-pressed={index === videoIndex}
              className={`flex min-w-0 items-center gap-3 rounded-xl border p-3 text-left ${index === videoIndex ? "border-violet-300 bg-violet-50" : "border-slate-200 bg-white"}`}>
              <PlayCircle className="shrink-0 text-violet-700" size={19} />
              <span className="min-w-0 wrap-break-word text-sm font-semibold">{item.title}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

function LearningCourse({ courseId }) {
  const { t, lang } = useI18n();
  const learning = useResource(() => api.get("/student/learning/" + courseId), [courseId]);
  const [selection, setSelection] = useState(null);
  const [term, setTerm] = useState("");
  const [search, setSearch] = useSearchParams();
  const category = lessonCategories.includes(search.get("category")) ? search.get("category") : "";
  if (learning.loading) return <LoadingBlock rows={5} />;
  if (learning.error) return <ErrorState error={learning.error} onRetry={learning.reload} />;
  const { course, access, lessons } = learning.data;
  const visible = lessons.filter((lesson) =>
    (!term || String(lesson.term) === term) && (!category || lesson.category === category),
  );
  const selected = visible.find((lesson) => lesson.id === selection && !lesson.locked);
  const groups = new Map();
  for (const lesson of visible) {
    const name = `${t("grade.n", { grade: lesson.grade })} · ${t("term")} ${lesson.term}${lesson.topic ? " · " + lesson.topic : ""}`;
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(lesson);
  }
  return (
    <div className="stack">
      <Link to="/student/learning" className="row"><ArrowLeft size={16} /> {t("student.learning.title")}</Link>
      <PageHeader title={course.title} subtitle={course.subject} />
      {!access.available ? <Notice tone="warning" icon={LockKeyhole}>
        {access.reason === "ACCESS_REVOKED" ? "Your teacher removed access to this course. Contact your academy." : t("student.learning.unavailable")}
      </Notice> : (
        <>
        <LessonCategories value={category} onChange={(value) => setSearch(value ? { category: value } : {}, { replace: true })} />
        <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(15rem,.75fr)_minmax(0,1.6fr)]">
          <aside className="section-card min-w-0 self-start">
            <div className="border-b border-slate-200 p-4">
              <label className="grid gap-2">
                <span className="text-sm font-semibold text-slate-700">{t("term")}</span>
                <span className="relative block">
                  <CalendarDays
                    size={18}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-violet-700"
                  />
                  <select
                    className="min-h-11 w-full cursor-pointer appearance-none rounded-xl border border-violet-200 bg-violet-50/60 py-2 pr-10 pl-10 text-sm font-semibold text-slate-900 transition-colors hover:border-violet-400 focus-visible:border-violet-600 focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
                    value={term}
                    onChange={(event) => setTerm(event.target.value)}
                  >
                    <option value="">{lang === "si" ? "සියලු වාර" : "All terms"}</option>
                    {[1, 2, 3].map((value) => (
                      <option key={value} value={value}>{t("term")} {value}</option>
                    ))}
                  </select>
                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-violet-700"
                  />
                </span>
              </label>
            </div>
            <div className="grid gap-3 p-3">
              {!visible.length && <p>{t("student.lesson.empty")}</p>}
              {[...groups].map(([name, entries]) => <section key={name} className="grid gap-2">
                <h3 className="px-2 text-sm font-semibold text-slate-600">{name}</h3>
                {entries.map((lesson) => (
                <button key={lesson.id} type="button" className={`rounded-lg border p-3 text-left ${selected?.id === lesson.id ? "border-violet-300 bg-violet-50" : "border-slate-200 bg-white"} disabled:opacity-60`}
                  aria-pressed={selected?.id === lesson.id} disabled={lesson.locked} onClick={() => setSelection(lesson.id)}>
                  <strong className="block wrap-break-word text-sm">{lesson.title}</strong>
                  <small>{categoryLabel(lesson.category)} · {lesson.videoCount} videos</small>
                  {lesson.locked && <small className="block text-rose-700">{lesson.lockReason}</small>}
                </button>
                ))}
              </section>)}
            </div>
          </aside>
          {selected ? <LessonPlayer key={selected.id} id={selected.id} /> : <Notice>Select an available lesson to watch its videos.</Notice>}
        </div>
        </>
      )}
    </div>
  );
}

export default function StudentLearn() {
  const { courseId } = useParams();
  return <LearningCourse key={courseId} courseId={courseId} />;
}


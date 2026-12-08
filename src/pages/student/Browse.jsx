import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Compass, Search, SlidersHorizontal } from "lucide-react";
import { api } from "../../lib/api.js";
import { useResource } from "../../lib/hooks.js";
import { useI18n } from "../../lib/i18n.jsx";
import { PageHeader } from "../../components/Primitives.jsx";
import { EmptyState, ErrorState, LoadingBlock } from "../../components/States.jsx";
import { CourseCard } from "../../components/CourseUI.jsx";

export default function StudentBrowse() {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState("");
  const courses = useResource(() => api.get("/student/courses"), []);

  const subjects = useMemo(
    () => [...new Set((courses.data || []).map((course) => course.subject).filter(Boolean))].sort(),
    [courses.data],
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return (courses.data || []).filter((course) => {
      const matchesTerm =
        !term ||
        course.title.toLowerCase().includes(term) ||
        course.subject.toLowerCase().includes(term) ||
        course.description?.toLowerCase().includes(term);
      const matchesSubject = !subject || course.subject === subject;
      return matchesTerm && matchesSubject;
    });
  }, [courses.data, query, subject]);

  return (
    <div className="stack" style={{ gap: 24 }}>
      <PageHeader
        eyebrow={t("nav.teaching")}
        title={t("student.browse.title")}
        subtitle={t("student.browse.subtitle")}
      />

      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-inline">
            <Search />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("student.browse.search")}
              aria-label={t("student.browse.search")}
            />
          </div>
        </div>
        <div className="toolbar-right">
          <span className="count-pill">
            <Compass size={13} /> {filtered.length} {t("common.results")}
          </span>
        </div>
      </div>

      {subjects.length > 1 ? (
        <div className="filter-chips" style={{ marginTop: -8 }}>
          <button type="button" className={`chip ${subject === "" ? "active" : ""}`} onClick={() => setSubject("")}>
            <SlidersHorizontal size={13} /> {t("common.all")}
          </button>
          {subjects.map((item) => (
            <button
              key={item}
              type="button"
              className={`chip ${subject === item ? "active" : ""}`}
              onClick={() => setSubject(item)}
            >
              {item}
            </button>
          ))}
        </div>
      ) : null}

      {courses.error ? <ErrorState error={courses.error} onRetry={courses.reload} /> : null}

      {courses.loading ? (
        <LoadingBlock rows={4} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={query || subject ? BookOpen : Compass}
          title={query || subject ? t("common.noResults") : t("student.browse.empty")}
          message={query || subject ? t("common.tryDifferent") : t("student.browse.emptyHint")}
          action={query || subject ? () => { setQuery(""); setSubject(""); } : undefined}
          actionLabel={query || subject ? t("common.reset") : undefined}
        />
      ) : (
        <div className="course-grid">
          {filtered.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              to={`/student/browse/${course.id}`}
              badges={
                course.enrolled ? (
                  <span className="badge badge-success">{t("student.course.enrolled")}</span>
                ) : course.enrollmentStatus === "pending" ? (
                  <span className="badge badge-warning">{t("student.course.pending")}</span>
                ) : course.enrollmentStatus === "rejected" ? (
                  <span className="badge badge-danger">{t("status.rejected")}</span>
                ) : null
              }
              footer={
                <span className="link-btn">
                  {course.enrolled ? t("common.open") : t("common.view")}
                </span>
              }
            />
          ))}
        </div>
      )}

      <p className="tiny muted">
        Only published courses for your exam and exam year appear here. If a course is missing, your
        academy may still be preparing it.
      </p>
    </div>
  );
}

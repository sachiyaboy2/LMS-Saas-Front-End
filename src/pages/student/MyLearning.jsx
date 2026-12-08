import { Link, useSearchParams } from "react-router-dom";
import { Compass, BookOpen } from "lucide-react";
import { useI18n } from "../../lib/i18n.jsx";
import { api } from "../../lib/api.js";
import { useResource } from "../../lib/hooks.js";
import { EmptyState, ErrorState, LoadingBlock } from "../../components/States.jsx";
import { Button, PageHeader } from "../../components/Primitives.jsx";
import { CourseCover } from "../../components/CourseUI.jsx";
import { LessonCategories, lessonCategories } from "../../components/LessonCategories.jsx";

export default function StudentMyLearning() {
  const { t } = useI18n();
  const learning = useResource(() => api.get("/student/learning"));
  const [search, setSearch] = useSearchParams();
  const category = lessonCategories.includes(search.get("category")) ? search.get("category") : "";
  if (learning.loading) return <LoadingBlock rows={5} />;
  if (learning.error) return <ErrorState error={learning.error} onRetry={learning.reload} />;
  const courses = learning.data.filter((course) => !category || course.categoryCounts?.[category]);
  return (
    <div className="stack">
      <PageHeader title={t("student.learning.title")} subtitle={t("student.learning.subtitle")}
        actions={<Button as={Link} to="/student/browse" icon={Compass}>{t("student.learning.findCourse")}</Button>} />
      <LessonCategories value={category} onChange={(value) => setSearch(value ? { category: value } : {}, { replace: true })} />
      {courses.length ? (
        <div className="course-grid">
          {courses.map((course) => (
            <article key={course.enrollmentId} className="course-card card">
              <CourseCover course={course} badges={false} />
              <div className="course-body">
                <h3>{course.title}</h3>
                <p>{t("student.course.lessons", {count: category ? course.categoryCounts[category] : course.lessonCount})}</p>
                {course.accessAvailable
                  ? <Button as={Link} to={`/student/learning/${course.courseId}${category ? "?category=" + category : ""}`} icon={BookOpen}>{t("common.open")}</Button>
                  : <p className="muted">{course.unavailableReason === "ACCESS_REVOKED" ? "Access removed. Contact your academy." : t("student.learning.unavailable")}</p>}
              </div>
            </article>
          ))}
        </div>
      ) : <EmptyState title={category ? "No lessons in this category" : t("student.learning.empty")} />}
    </div>
  );
}


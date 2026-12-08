import { Link } from "react-router-dom";
import { BookOpen, GraduationCap } from "lucide-react";
import { coverTone, examLabel, money } from "../lib/format.js";
import { Badge, StatusBadge } from "./Primitives.jsx";
import { useI18n } from "../lib/i18n.jsx";

export const COURSE_TONES = ["violet", "ocean", "sunset", "forest", "rose", "slate"];

/** Brand-safe illustrated cover, no stock photography. */
export function CourseCover({ course, badges = true, className = "" }) {
  const tone = coverTone(course);
  const letter = (course?.subject || course?.title || "Z").trim().charAt(0).toUpperCase();
  return (
    <div className={`course-cover tone-${tone} ${className}`} aria-hidden="true">
      <span className="cover-letter">{letter}</span>
      <div className="cover-top">
        <div className="cover-badges">
          {badges ? (
            <>
              <span className="badge">{examLabel(course?.exam)}</span>
              {course?.examYear ? <span className="badge">{course.examYear}</span> : null}
            </>
          ) : null}
        </div>
      </div>
      <span className="cover-subject">{course?.subject || course?.title || ""}</span>
    </div>
  );
}

/** Course card used by student browse and teacher lists. */
export function CourseCard({ course, to, badges, footer, children }) {
  const { t } = useI18n();
  const body = (
    <>
      <CourseCover course={course} />
      <div className="course-body">
        <div className="row-between" style={{ gap: 8, alignItems: "flex-start" }}>
          <div>
            <h3 className="course-title">{course.title}</h3>
            <div className="course-meta">
              <span>{examLabel(course.exam)} · {course.examYear}</span>
              {course.lessonCount !== undefined ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{t("student.course.lessons", { count: course.lessonCount })}</span>
                </>
              ) : null}
            </div>
          </div>
          {course.status ? <StatusBadge status={course.status} dot={false} /> : null}
        </div>
        {badges ? <div className="pill-row" style={{ marginTop: 6 }}>{badges}</div> : null}
        <div className="course-foot">
          <span className="course-fee">
            {Number(course.fee) > 0 ? (
              <>
                {money(course.fee, course.currency)}
                <small>{t("common.oneTime")}</small>
              </>
            ) : (
              <Badge tone="success">{t("common.free")}</Badge>
            )}
          </span>
          {footer || (
            <span className="link-btn">
              {t("common.view")}
            </span>
          )}
        </div>
      </div>
    </>
  );

  if (to) {
    return (
      <Link to={to} className="course-card card card-hover">
        {body}
      </Link>
    );
  }
  return <article className="course-card card">{body}</article>;
}

/** Small stat pair used above course detail. */
export function CourseSummaryStats({ course }) {
  const { t } = useI18n();
  return (
    <div className="course-hero-stats">
      <div>
        <strong>{course?.lessonCount ?? 0}</strong>
        <span>{t("teacher.course.lessons")}</span>
      </div>
      <div>
        <strong>{course?.classCount ?? course?.classes?.length ?? 0}</strong>
        <span>{t("teacher.course.classes")}</span>
      </div>
      <div>
        <strong>{examLabel(course?.exam)}</strong>
        <span>{t("exam")}</span>
      </div>
    </div>
  );
}

export function CourseEmptyIcon() {
  return <BookOpen />;
}

export function LearningIcon() {
  return <GraduationCap />;
}

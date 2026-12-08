import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  GraduationCap,
  Layers,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import { api } from "../../lib/api.js";
import { useAction, useResource } from "../../lib/hooks.js";
import { useI18n } from "../../lib/i18n.jsx";
import { categoryLabel, examLabel, money } from "../../lib/format.js";
import {
  Badge,
  Button,
  PageHeader,
  StatusBadge,
} from "../../components/Primitives.jsx";
import { ErrorState, LoadingBlock, Notice } from "../../components/States.jsx";
import { CourseCover, CourseSummaryStats } from "../../components/CourseUI.jsx";
import { useToast } from "../../context/ToastProvider.jsx";

export default function StudentCourseDetail() {
  const { courseId } = useParams();
  const { t } = useI18n();
  const navigate = useNavigate();
  const toast = useToast();
  const course = useResource(
    () => api.get(`/student/courses/${courseId}`),
    [courseId],
  );
  const enroll = useAction();
  const data = course.data;

  const onEnroll = async () => {
    const result = await enroll.run(() =>
      api.post("/student/enrollments", { courseId }),
    );
    if (result?.status === "approved") {
      navigate(`/student/learning/${courseId}`);
      return;
    }
    if (result) {
      toast.toast.success("Enrollment requested", t("student.course.pending"));
      navigate("/student/payments");
    }
  };

  if (course.loading) return <LoadingBlock rows={5} />;
  if (course.error) {
    return (
      <div className="stack">
        <Link
          to="/student/browse"
          className="row tiny muted"
          style={{ gap: 5 }}
        >
          <ArrowLeft size={14} /> {t("student.lesson.back")}
        </Link>
        <ErrorState error={course.error} onRetry={course.reload} />
      </div>
    );
  }
  if (!data) return null;

  const pending = data.enrollmentStatus === "pending";
  const rejected = data.enrollmentStatus === "rejected";
  const approved = data.enrolled;
  const free = Number(data.fee) === 0;
  const classCount = data.classes?.length ?? 0;
  const classesLabel = t(
    classCount === 1 ? "student.course.oneClass" : "student.course.classes",
    { count: classCount },
  );

  return (
    <div className="stack" style={{ gap: 24 }}>
      <Link to="/student/browse" className="row tiny muted" style={{ gap: 5 }}>
        <ArrowLeft size={14} /> {t("student.lesson.back")}
      </Link>

      <div className="course-hero">
        <div className="course-hero-main">
          <div className="row" style={{ gap: 8 }}>
            <Badge tone="accent">
              {examLabel(data.exam)} · {data.examYear}
            </Badge>
            {data.enrollmentStatus ? (
              <StatusBadge status={data.enrollmentStatus} />
            ) : null}
          </div>
          <h1>{data.title}</h1>
          <p>
            {data.description ||
              "Course details will be shared by your academy."}
          </p>
          <CourseSummaryStats course={{ ...data, classCount }} />
        </div>

        <aside className="course-buy">
          <CourseCover course={data} badges={false} />
          <div className="row-between" style={{ paddingTop: 16 }}>
            <span className="tiny muted">{t("student.course.fee")}</span>
            <span className={`price ${Number(data.fee) === 0 ? "free" : ""}`}>
              {Number(data.fee) > 0
                ? money(data.fee, data.currency)
                : t("common.free")}
              <small>{Number(data.fee) > 0 ? "one-time" : ""}</small>
            </span>
          </div>

          <div className="course-buy-list">
            <div>
              <BookOpen />{" "}
              {t("student.course.lessons", { count: data.lessonCount ?? 0 })}
            </div>
            <div>
              <Layers /> {classesLabel}
            </div>
            <div>
              <ShieldCheck />{" "}
              {t(
                approved
                  ? "student.course.enrolled"
                  : "student.course.notEnrolled",
              )}
            </div>
          </div>

          {enroll.error ? <ErrorState error={enroll.error} compact /> : null}

          {approved ? (
            <>
              <Button
                as={Link}
                to={`/student/learning/${data.id}`}
                icon={GraduationCap}
                className="btn-block"
              >
                {t("common.open")} course
              </Button>
              <p className="tiny muted center">
                <CheckCircle2 size={13} /> {t("student.course.enrolled")}
              </p>
            </>
          ) : data.enrollmentStatus === "revoked" ? (
            <Notice tone="warning">
              Your teacher removed access to this course. Contact your academy.
            </Notice>
          ) : data.enrollmentStatus === "expired" ? (
            <Notice>Course access has expired. Contact your teacher.</Notice>
          ) : free ? (
            <Button
              onClick={onEnroll}
              loading={enroll.pending}
              icon={GraduationCap}
              className="btn-block"
            >
              Start free course
            </Button>
          ) : pending ? (
            <>
              <Button
                as={Link}
                to="/student/payments"
                icon={CreditCard}
                className="btn-block"
              >
                {t("student.course.viewPayment")}
              </Button>
              <p className="tiny muted center">{t("student.course.pending")}</p>
            </>
          ) : rejected ? (
            <>
              <Button
                as={Link}
                to="/student/payments"
                variant="secondary"
                icon={CreditCard}
                className="btn-block"
              >
                {t("student.payments.resubmit")}
              </Button>
              <p className="tiny muted center">
                {t("student.payments.rejected")}
              </p>
            </>
          ) : (
            <>
              <Button
                onClick={onEnroll}
                loading={enroll.pending}
                icon={ArrowRight}
                className="btn-block"
              >
                {t("student.course.enroll")}
              </Button>
              <p className="tiny muted center">
                {Number(data.fee) > 0
                  ? "Your teacher verifies the bank slip before lessons unlock."
                  : "Contact your teacher if access to this course has expired."}
              </p>
            </>
          )}
        </aside>
      </div>

      <div className="split-2">
        <section className="section-card">
          <div className="section-card-head">
            <h2>{t("student.course.syllabus")}</h2>
            <span className="count-pill">{data.lessonCount ?? 0}</span>
          </div>
          <div className="section-card-body">
            {data.lessonSummary?.length ? (
              <div className="syllabus-grid">
                {data.lessonSummary.map((row) => (
                  <div
                    key={`${row.grade}-${row.term}-${row.category}`}
                    className="syllabus-item"
                  >
                    <strong>
                      {t("grade.n", { grade: row.grade })} · {t("term")}{" "}
                      {row.term}
                    </strong>
                    <span>
                      {categoryLabel(row.category)} ·{" "}
                      {t("student.course.lessons", { count: row.count })}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="small muted">{t("student.lesson.empty")}</p>
            )}
          </div>
        </section>

        <div className="stack" style={{ gap: 18 }}>
          <section className="section-card">
            <div className="section-card-head">
              <h2>{classesLabel}</h2>
            </div>
            <div className="section-card-body flush">
              {data.classes?.length ? (
                <div className="stack" style={{ gap: 0 }}>
                  {data.classes.map((batch) => (
                    <div
                      key={batch.id}
                      className="lesson-row"
                      style={{
                        borderRadius: 0,
                        border: 0,
                        borderBottom: "1px solid var(--line)",
                      }}
                    >
                      <span className="lesson-num">
                        <CalendarClock size={15} />
                      </span>
                      <div className="lesson-row-main">
                        <strong className="lesson-row-title">
                          {batch.name}
                        </strong>
                        <span className="lesson-row-meta">
                          {batch.schedule || "Schedule shared by your academy"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="small muted" style={{ padding: "18px 20px" }}>
                  {t("teacher.classes.empty")}
                </p>
              )}
            </div>
          </section>

          <Notice icon={LockKeyhole}>
            Lesson videos never load on this page. They unlock only through an
            approved enrollment and the server checks every access rule before
            returning a URL.
          </Notice>
        </div>
      </div>

      <div className="row" style={{ gap: 10, flexWrap: "wrap" }}>
        <Badge tone="outline">
          <BadgeCheck size={12} /> Published for your cohort
        </Badge>
        <Badge tone="outline">
          <GraduationCap size={12} /> {t("grade")} aware
        </Badge>
        <Badge tone="outline">
          <ShieldCheck size={12} /> {t("auth.login.secure")}
        </Badge>
      </div>
    </div>
  );
}

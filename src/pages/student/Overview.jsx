import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CircleAlert,
  Compass,
  GraduationCap,
  ReceiptText,
  Wallet,
} from "lucide-react";
import { useAuth } from "../../context/AuthProvider.jsx";
import { useI18n } from "../../lib/i18n.jsx";
import { api } from "../../lib/api.js";
import { useResource } from "../../lib/hooks.js";
import { date, greetingKey } from "../../lib/format.js";
import { Badge, Button, PageHeader } from "../../components/Primitives.jsx";
import { ErrorState, LoadingBlock, Notice, StatCard } from "../../components/States.jsx";
import { CourseCover } from "../../components/CourseUI.jsx";

export default function StudentOverview() {
  const { user, academy } = useAuth();
  const { t } = useI18n();
  const overview = useResource(() => api.get("/student/overview"), []);
  const data = overview.data;

  const firstName = user?.name?.split(/\s+/)[0] || "";

  return (
    <div className="stack" style={{ gap: 26 }}>
      <PageHeader
        eyebrow={`${t(greetingKey())}${firstName ? `, ${firstName}` : ""}`}
        title={t("student.overview.title")}
        subtitle={t("student.overview.subtitle")}
        actions={
          <Button as={Link} to="/student/browse" icon={Compass}>
            {t("nav.browse")}
          </Button>
        }
      />

      {overview.error ? <ErrorState error={overview.error} onRetry={overview.reload} /> : null}

      {overview.loading ? (
        <LoadingBlock rows={4} />
      ) : data ? (
        <>
          {data.alerts?.length ? (
            <div className="stack" style={{ gap: 10 }}>
              {data.alerts.map((alert) => (
                <Notice key={alert.message} tone={alert.tone === "danger" ? "danger" : "warning"} icon={CircleAlert}>
                  {alert.message}
                </Notice>
              ))}
            </div>
          ) : null}

          <div className="stack" style={{ gap: 20 }}>
            <div className="stat-grid three">
              <StatCard
                icon={<BookOpen />}
                label={t("student.stats.available")}
                value={data.stats.availableCourses}
                hint={t("student.stats.availableHint")}
                to="/student/browse"
                tone=""
              />
              <StatCard
                icon={<GraduationCap />}
                label={t("student.stats.enrolled")}
                value={data.stats.enrolledCourses}
                hint={t("student.stats.enrolledHint")}
                to="/student/learning"
                tone="green"
              />
              <StatCard
                icon={<ReceiptText />}
                label={t("student.stats.pending")}
                value={data.stats.pendingEnrollments}
                hint={t("student.stats.pendingHint")}
                to="/student/payments"
                tone="amber"
              />
            </div>

            <section className="student-cohort flex flex-wrap items-center justify-between gap-5 rounded-3xl p-5 text-white sm:p-7">
                <div className="min-w-0">
                  <p className="mb-1 break-words text-sm font-semibold text-slate-200">{academy?.name}</p>
                  <h2 className="text-2xl font-semibold text-white">
                    {data.access?.exam === "AL" ? t("exam.AL.long") : t("exam.OL.long")} · {data.access?.examYear}
                  </h2>
                  <p className="mt-1 text-sm text-slate-200">
                    {t("grade.n", { grade: data.access?.grade })} · {t("student.profile.accessUntil")}{" "}
                    {data.access?.expiresAt ? date(data.access.expiresAt) : t("common.notSet")}
                  </p>
                </div>
                <Button as={Link} to="/student/academies" variant="outline-light" size="sm">{t("nav.myAcademies")}</Button>
            </section>

            <div className="dash-grid">
              <section className="dash-main">
                <div className="row-between section-header" style={{ marginTop: 4 }}>
                  <div>
                    <h2 className="section-title">{t("student.continue.title")}</h2>
                    <p className="section-sub">{t("student.continue.subtitle")}</p>
                  </div>
                  <Link to="/student/learning" className="link-btn">
                    {t("common.viewAll")} <ArrowRight size={14} />
                  </Link>
                </div>

                {data.continue?.length ? (
                  <div className="course-grid">
                    {data.continue.map((item) => (
                      <Link key={item.enrollmentId} to={`/student/learning/${item.courseId}`} className="continue-card card card-hover">
                        <CourseCover course={item} badges={false} />
                        <div className="stack" style={{ gap: 4 }}>
                          <h3 className="course-title">{item.title}</h3>
                          <p className="course-meta">{item.subject}</p>
                          <div className="row-between" style={{ paddingTop: 12 }}>
                            <Badge tone="success">
                              <GraduationCap size={12} /> {t("status.approved")}
                            </Badge>
                            <span className="link-btn">{t("student.continue.openCourse")} <ArrowRight size={13} /></span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="card card-pad">
                    <p className="muted small">{t("student.continue.empty")}</p>
                    <Button as={Link} to="/student/browse" variant="secondary" size="sm" style={{ marginTop: 14 }}>
                      <Compass size={15} /> {t("student.learning.findCourse")}
                    </Button>
                  </div>
                )}
              </section>

              <aside className="dash-side">
                <div className="section-card">
                  <div className="section-card-head">
                    <h2>{t("teacher.overview.quick")}</h2>
                  </div>
                  <div className="section-card-body">
                    <div className="quick-grid" style={{ gridTemplateColumns: "1fr" }}>
                      <Link to="/student/browse" className="quick-action">
                        <span className="icon-tile">
                          <Compass />
                        </span>
                        <div>
                          <strong>{t("nav.browse")}</strong>
                          <span>{t("student.browse.subtitle")}</span>
                        </div>
                      </Link>
                      <Link to="/student/payments" className="quick-action">
                        <span className="icon-tile amber">
                          <Wallet />
                        </span>
                        <div>
                          <strong>{t("nav.payments")}</strong>
                          <span>{t("student.payments.subtitle")}</span>
                        </div>
                      </Link>
                      <Link to="/student/profile" className="quick-action">
                        <span className="icon-tile green">
                          <CalendarDays />
                        </span>
                        <div>
                          <strong>{t("nav.profile")}</strong>
                          <span>{t("student.profile.subtitle")}</span>
                        </div>
                      </Link>
                    </div>
                  </div>
                </div>

                <div className="section-card" style={{ marginTop: 18 }}>
                  <div className="section-card-head">
                    <h2>{t("teacher.overview.recent")}</h2>
                  </div>
                  <div className="section-card-body flush">
                    {data.recent?.length ? (
                      <div className="timeline" style={{ padding: "16px 20px" }}>
                        {data.recent.slice(0, 5).map((item) => (
                          <div key={item.id} className="timeline-item">
                            <span className={`timeline-dot ${item.status === "approved" ? "green" : item.status === "rejected" ? "red" : ""}`}>
                              <ReceiptText />
                            </span>
                            <div>
                              <div className="timeline-title">{item.title}</div>
                              <div className="timeline-meta">
                                <span className="badge badge-outline">{t(`status.${item.status}`)}</span>
                                <span>{date(item.createdAt)}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="small muted" style={{ padding: "18px 20px" }}>
                        {t("student.payments.empty")}
                      </p>
                    )}
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}

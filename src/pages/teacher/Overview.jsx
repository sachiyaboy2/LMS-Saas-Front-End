import { BookOpen, CalendarClock, GraduationCap, Wallet, UserRoundCheck } from "lucide-react";
import { useI18n } from "../../lib/i18n.jsx";
import { api } from "../../lib/api.js";
import { useResource } from "../../lib/hooks.js";
import { ErrorState, LoadingBlock, Notice, StatCard } from "../../components/States.jsx";
import { PageHeader } from "../../components/Primitives.jsx";

export default function TeacherOverview() {
  const { t } = useI18n();
  const overview = useResource(() => api.get("/teacher/overview"));
  if (overview.loading) return <LoadingBlock rows={5} />;
  if (overview.error) return <ErrorState error={overview.error} onRetry={overview.reload} />;
  const { stats, alerts } = overview.data;
  const cards = [
    ["publishedCourses", BookOpen, "/teacher/courses"],
    ["activeStudents", GraduationCap, "/teacher/students"],
    ["pendingStudents", UserRoundCheck, "/teacher/students"],
    ["pendingPayments", Wallet, "/teacher/enrollments"],
    ["upcomingClasses", CalendarClock, "/teacher/courses", "upcoming"],
  ];
  return (
    <div className="stack">
      <PageHeader title={t("teacher.overview.title")} subtitle={t("teacher.overview.subtitle")} />
      {alerts.map((alert) => <Notice key={alert.message} tone={alert.tone}>{alert.message}</Notice>)}
      <div className="stat-grid three">
        {cards.map(([key, Icon, to, label]) => (
          <StatCard key={key} icon={<Icon />} label={t("teacher.stats." + (label || key))} value={stats[key]} to={to} />
        ))}
      </div>
    </div>
  );
}


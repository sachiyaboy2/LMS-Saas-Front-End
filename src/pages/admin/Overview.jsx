import { BookOpen, Users, AlertCircle, ShieldCheck } from "lucide-react";
import { useResource } from "../../lib/hooks.js";
import { useAuth } from "../../context/AuthProvider.jsx";
import { useI18n } from "../../lib/i18n.jsx";
import { api } from "../../lib/api.js";
import { LoadingBlock, ErrorState } from "../../components/States.jsx";
import { Badge, Button, PageHeader } from "../../components/Primitives.jsx";
import { StatCard } from "../../components/States.jsx";

export default function AdminOverview() {
  const { user } = useAuth();
  const { t } = useI18n();

  const overview = useResource(() => api.get("/admin/overview"), []);

  if (overview.loading) return <LoadingBlock rows={5} />;
  if (overview.error) return <ErrorState error={overview.error} onRetry={overview.reload} />;

  const data = overview.data || {};

  const stats = data.stats ? {
    pending: data.stats.pendingApplications,
    active: data.stats.activeAcademies,
    expiring: data.stats.expiringSoon,
    suspended: data.stats.suspended,
  } : null;

  const recentApps = data.recentApplications ? data.recentApplications.length : 0;
  const upcomingExpirations = data.upcomingExpirations ? data.upcomingExpirations.length : 0;

  return (
    <div className="stack" style={{ gap: 24 }}><PageHeader
      eyebrow={t("admin.overview.subtitle")}
      title={t("admin.overview.title")}
      subtitle={t("admin.overview.subtitle")}
    />
      {stats ? (
        <div className="stat-grid four">
          <StatCard icon={<BookOpen />} label={t("admin.stats.pending")} value={stats.pending} tone="" />
          <StatCard icon={<Users />} label={t("admin.stats.active")} value={stats.active} tone="success" />
          <StatCard icon={<AlertCircle />} label={t("admin.stats.expiring")} value={stats.expiring} tone="warning" />
          <StatCard icon={<ShieldCheck />} label={t("admin.stats.suspended")} value={stats.suspended} tone="danger" />
        </div> ) : null}

      {recentApps ? (
        <div><strong>{t("admin.overview.applications")}</strong> {recentApps}</div> ) : null}

      {upcomingExpirations ? (
        <div><strong>{t("admin.overview.expirations")}</strong> {upcomingExpirations}</div> ) : null}</div>
  );
}
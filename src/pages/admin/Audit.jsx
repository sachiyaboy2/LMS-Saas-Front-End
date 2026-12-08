import { useAuth } from "../../context/AuthProvider.jsx";
import { useI18n } from "../../lib/i18n.jsx";
import { api } from "../../lib/api.js";
import { useResource } from "../../lib/hooks.js";
import { ErrorState, LoadingBlock, Notice } from "../../components/States.jsx";
import { Badge, Button, PageHeader } from "../../components/Primitives.jsx";
import { Clock } from "lucide-react";
import { date } from "../../lib/format.js";

export default function AdminAudit() {
  const { user } = useAuth();
  const { t } = useI18n();
  const audit = useResource(() => api.get("/admin/audit"), []);

  if (audit.loading) return <LoadingBlock rows={4} />;
  if (audit.error)
    return <ErrorState error={audit.error} onRetry={audit.reload} />;

  const data = audit.data || [];

  const auditItems = data.map((event) => (
    <div key={event.id} className="audit-item">
      <span className="audit-icon">
        <Clock size={16} />
      </span>
      <div>
        <strong>{event.action.replaceAll(".", " ")}</strong>
        <p>
          {event.actorRole} · {date(event.createdAt)}
        </p>
      </div>
    </div>
  ));

  return (
    <div className="stack" style={{ gap: 24 }}>
      <PageHeader
        title={t("admin.audit.title")}
        subtitle="Platform subscription payments, activations, renewals and plan pricing. Events expire after 90 days."
      />
      {data.length ? (
        <div>{auditItems}</div>
      ) : (
        <p className="small muted">{t("admin.audit.empty")}</p>
      )}
    </div>
  );
}

import api from "../../lib/api.js";
import { useResource } from "../../lib/hooks.js";
import { date, money } from "../../lib/format.js";
import { PageHeader, StatusBadge } from "../../components/Primitives.jsx";
import { ErrorState, LoadingBlock, Notice } from "../../components/States.jsx";

export default function TeacherSubscription() {
  const subscription = useResource(() => api.get("/teacher/subscription"));
  if (subscription.loading) return <LoadingBlock />;
  if (subscription.error) return <ErrorState error={subscription.error} onRetry={subscription.reload} />;
  const data = subscription.data;
  return <div className="stack">
    <PageHeader title="Academy subscription" />
    <section className="section-card section-card-body stack">
      <div className="row-between task-actions"><h2>{data.planName || "No active plan"}</h2><StatusBadge status={data.status} /></div>
      <p>Annual fee {money(data.annualPrice, data.currency)}</p>
      <p>Expires {data.expiresAt ? date(data.expiresAt) : "—"}</p>
      <Notice>Contact the platform administrator to renew your plan.</Notice>
    </section>
    <section className="section-card section-card-body stack">
      <h2>Renewal history</h2>
      {!data.renewals.length && <p>No renewals recorded.</p>}
      {data.renewals.map((renewal, index) => <p key={index}>{date(renewal.recordedAt)} · {renewal.reference || "No reference"} · Valid until {date(renewal.expiresAt)}</p>)}
    </section>
  </div>;
}

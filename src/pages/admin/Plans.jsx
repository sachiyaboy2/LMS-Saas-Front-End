import { useState } from "react";
import api from "../../lib/api.js";
import { useResource } from "../../lib/hooks.js";
import { money } from "../../lib/format.js";
import { PageHeader, StatusBadge } from "../../components/Primitives.jsx";
import {
  EmptyState,
  ErrorState,
  LoadingBlock,
  Notice,
} from "../../components/States.jsx";
import { RecordForm } from "../../components/RecordForm.jsx";

const fields = [
  { name: "name", label: "Plan name", required: true, maxLength: 120 },
  {
    name: "annualPrice",
    label: "Annual price",
    type: "number",
    min: 0,
    step: "0.01",
    required: true,
  },
  { name: "currency", label: "Currency", required: true, maxLength: 10 },
  {
    name: "maxStudents",
    label: "Student account limit (blank = unlimited)",
    type: "number",
    min: 0,
    max: 1000000,
  },
  {
    name: "maxCourses",
    label: "Course limit (blank = unlimited)",
    type: "number",
    min: 0,
    max: 1000000,
  },
  {
    name: "maxAssistants",
    label: "Active assistant limit (blank = unlimited)",
    type: "number",
    min: 0,
    max: 1000000,
  },
  { name: "features", label: "Features (one per line)", multiline: true },
  {
    name: "active",
    label: "Status",
    options: [
      ["true", "Active"],
      ["false", "Inactive"],
    ],
  },
];

function planBody(values) {
  const limits = Object.fromEntries(
    ["maxStudents", "maxCourses", "maxAssistants"].map((key) => [
      key,
      values[key] === "" ? null : Number(values[key]),
    ]),
  );
  return {
    ...values,
    ...limits,
    active: values.active === "true",
    features: values.features
      .split(/\r?\n/)
      .map((item) => item.trim())
      .filter(Boolean),
  };
}

export default function AdminPlans() {
  const plans = useResource(() => api.get("/admin/plans"));
  const [saved, setSaved] = useState(false);
  const reload = () => {
    setSaved(true);
    plans.reload();
  };
  if (plans.loading) return <LoadingBlock />;
  if (plans.error)
    return <ErrorState error={plans.error} onRetry={plans.reload} />;
  return (
    <div className="stack">
      <PageHeader
        title="Plans & pricing"
        subtitle="Set limits for registrations, draft and published courses, and active assistants. Features are shown as descriptions."
      />
      {saved && <Notice tone="success">Plan saved.</Notice>}
      <details className="section-card section-card-body">
        <summary>Create plan</summary>
        <RecordForm
          fields={fields}
          values={{ currency: "LKR", active: "true" }}
          submit={(values) => api.post("/admin/plans", planBody(values))}
          onSaved={reload}
        />
      </details>
      {!plans.data.length && <EmptyState title="No plans yet" />}
      {plans.data.map((plan) => (
        <details key={plan.id} className="section-card section-card-body">
          <summary>
            {plan.name} · {money(plan.annualPrice, plan.currency)} ·{" "}
            <StatusBadge status={plan.active ? "active" : "inactive"} />
          </summary>
          <RecordForm
            fields={fields}
            values={{
              ...plan,
              active: String(plan.active),
              features: plan.features.join("\n"),
            }}
            submit={(values) =>
              api.patch("/admin/plans/" + plan.id, planBody(values))
            }
            onSaved={reload}
          />
        </details>
      ))}
    </div>
  );
}

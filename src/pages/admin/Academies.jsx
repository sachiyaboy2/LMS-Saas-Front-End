import { useRef, useState } from "react";
import api from "../../lib/api.js";
import { date, money } from "../../lib/format.js";
import { useResource } from "../../lib/hooks.js";
import { PageHeader, StatusBadge } from "../../components/Primitives.jsx";
import {
  EmptyState,
  ErrorState,
  LoadingBlock,
  Notice,
} from "../../components/States.jsx";
import { RecordForm } from "../../components/RecordForm.jsx";

export default function AdminAcademies() {
  const academies = useResource(async () => {
    const [rows, plans] = await Promise.all([
      api.get("/admin/academies"),
      api.get("/admin/plans"),
    ]);
    return { rows, plans: plans.filter((plan) => plan.active) };
  });
  const [notice, setNotice] = useState("");
  const renewalKeys = useRef(new Map());
  const saved = () => {
    setNotice("Academy changes saved.");
    academies.reload();
  };
  if (academies.loading) return <LoadingBlock />;
  if (academies.error)
    return <ErrorState error={academies.error} onRetry={academies.reload} />;
  return (
    <div className="stack">
      <PageHeader
        title="Academies"
        subtitle="Manage academy subscriptions and access."
      />
      {notice && <Notice tone="success">{notice}</Notice>}
      {!academies.data.rows.length && <EmptyState title="No academies yet" />}
      {academies.data.rows.map((academy) => {
        const path = "/admin/academies/" + academy.id;
        return (
          <section
            key={academy.id}
            className="section-card section-card-body stack"
          >
            <div className="row-between task-actions">
              <div>
                <h3>{academy.name}</h3>
                <p>/a/{academy.slug}</p>
              </div>
              <StatusBadge
                status={
                  academy.suspended ? "suspended" : academy.applicationStatus
                }
              />
            </div>
            <dl className="form-grid academy-facts">
              <div>
                <dt>Owner</dt>
                <dd>{academy.owner?.name || "—"}</dd>
                <dd>{academy.owner?.email}</dd>
                <dd>{academy.owner?.phone}</dd>
              </div>
              <div>
                <dt>Owner status</dt>
                <dd>
                  {academy.owner?.status || "—"} · Last sign-in{" "}
                  {date(academy.owner?.lastLoginAt)}
                </dd>
              </div>
              <div>
                <dt>Plan</dt>
                <dd>
                  {academy.subscription.planName || "No plan"} ·{" "}
                  {academy.subscription.status}
                </dd>
                <dd>
                  {money(
                    academy.subscription.annualPrice,
                    academy.subscription.currency,
                  )}{" "}
                  per year
                </dd>
              </div>
              <div>
                <dt>Subscription dates</dt>
                <dd>Starts {date(academy.subscription.startsAt)}</dd>
                <dd>Expires {date(academy.subscription.expiresAt)}</dd>
              </div>
              <div>
                <dt>Plan usage</dt>
                <dd>
                  {academy.studentCount} /{" "}
                  {academy.limits.maxStudents ?? "unlimited"} students
                </dd>
                <dd>
                  {academy.courseCount} /{" "}
                  {academy.limits.maxCourses ?? "unlimited"} courses
                </dd>
                <dd>
                  {academy.assistantCount} /{" "}
                  {academy.limits.maxAssistants ?? "unlimited"} active
                  assistants
                </dd>
              </div>
            </dl>
            {academy.applicationStatus === "approved" && (
              <>
                <details>
                  <summary>Renew subscription</summary>
                  <RecordForm
                    fields={[
                      {
                        name: "reference",
                        label: "Payment reference",
                        required: true,
                        maxLength: 200,
                      },
                      {
                        name: "planId",
                        label: "Plan for this renewal",
                        options: [
                          ["", "Keep current plan"],
                          ...academies.data.plans.map((plan) => [
                            plan.id,
                            plan.name,
                          ]),
                        ],
                      },
                    ]}
                    submit={(body) => {
                      const reference = path + ":" + body.reference.trim();
                      if (!renewalKeys.current.has(reference))
                        renewalKeys.current.set(reference, crypto.randomUUID());
                      return api.post(
                        path + "/subscription/renew",
                        {
                          reference: body.reference,
                          ...(body.planId ? { planId: body.planId } : {}),
                        },
                        {
                          "Idempotency-Key": renewalKeys.current.get(reference),
                        },
                      );
                    }}
                    onSaved={saved}
                    label="Renew for one year"
                  />
                </details>
                <details>
                  <summary>Academy access</summary>
                  <RecordForm
                    values={{
                      suspended: String(academy.suspended),
                      reason: academy.suspensionReason,
                    }}
                    fields={[
                      {
                        name: "suspended",
                        label: "Access",
                        options: [
                          ["false", "Active"],
                          ["true", "Suspended"],
                        ],
                      },
                      {
                        name: "reason",
                        label: "Reason for access change",
                        required: true,
                        maxLength: 1000,
                      },
                    ]}
                    submit={(values) =>
                      api.patch(path + "/suspension", {
                        ...values,
                        suspended: values.suspended === "true",
                      })
                    }
                    onSaved={saved}
                  />
                </details>
              </>
            )}
          </section>
        );
      })}
    </div>
  );
}

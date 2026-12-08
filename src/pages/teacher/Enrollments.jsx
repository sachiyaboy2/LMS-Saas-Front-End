import { useState } from "react";
import api from "../../lib/api.js";
import { useAction, useResource } from "../../lib/hooks.js";
import { money } from "../../lib/format.js";
import {
  Button,
  PageHeader,
  StatusBadge,
} from "../../components/Primitives.jsx";
import {
  EmptyState,
  ErrorState,
  LoadingBlock,
  Notice,
} from "../../components/States.jsx";
import { RecordForm } from "../../components/RecordForm.jsx";

function Review({ id, onReviewed }) {
  const path = "/teacher/enrollments/" + id;
  const detail = useResource(() => api.get(path), [id]);
  const approval = useAction();
  if (detail.loading) return <LoadingBlock />;
  if (detail.error)
    return <ErrorState error={detail.error} onRetry={detail.reload} />;
  const { status, payments, expectedFee, rejectionReason } = detail.data;
  const canApprove =
    expectedFee <= 0 ||
    payments.some((payment) =>
      ["approved", "submitted"].includes(payment.status),
    );
  return (
    <div className="stack">
      <p>Course fee {money(expectedFee)}</p>
      {payments.map((payment) => (
        <div key={payment.id} className="row-between task-actions">
          <span>
            {money(payment.amount, payment.currency)} ·{" "}
            {payment.reference || "No reference"}
          </span>
          <StatusBadge status={payment.status} />
          {payment.receiptUrl && (
            <Button
              as="a"
              href={payment.receiptUrl}
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
            >
              Open bank slip
            </Button>
          )}
        </div>
      ))}
      {status === "pending" && (
        <>
          {!canApprove && <Notice>Waiting for the student's bank slip.</Notice>}
          {canApprove && (
            <div className="row">
              <Button
                loading={approval.pending}
                onClick={async () => {
                  if (await approval.run(() => api.post(path + "/approve", {})))
                    onReviewed();
                }}
              >
                Approve enrollment
              </Button>
            </div>
          )}
          {approval.error && <ErrorState error={approval.error} compact />}
          <RecordForm
            fields={[
              {
                name: "reason",
                label: "Rejection reason",
                required: true,
                maxLength: 1000,
              },
            ]}
            submit={(values) => api.post(path + "/reject", values)}
            label="Reject enrollment"
            onSaved={onReviewed}
          />
        </>
      )}
      {status === "approved" && <RecordForm fields={[
        { name: "reason", label: "Reason for removing access", required: true, maxLength: 1000 },
      ]} submit={({ reason }) => api.patch(path + "/access", { enabled: false, reason })}
        label="Remove course access" onSaved={onReviewed} />}
      {status === "revoked" && <div className="grid gap-3">
        <Notice tone="warning">{rejectionReason || "Course access was removed."} The payment record is retained.</Notice>
        <div><Button loading={approval.pending} onClick={async () => {
          if (await approval.run(() => api.patch(path + "/access", { enabled: true }))) onReviewed();
        }}>Restore course access</Button></div>
        {approval.error && <ErrorState error={approval.error} compact />}
      </div>}
    </div>
  );
}

export default function TeacherEnrollments() {
  const rows = useResource(() => api.get("/teacher/enrollments"));
  const [selected, setSelected] = useState(null);
  const [saved, setSaved] = useState(false);
  if (rows.loading) return <LoadingBlock />;
  if (rows.error)
    return <ErrorState error={rows.error} onRetry={rows.reload} />;
  return (
    <div className="stack">
      <PageHeader
        title="Enrollments & payments"
        subtitle="Review requests and their bank slips."
      />
      {saved && <Notice tone="success">Review saved.</Notice>}
      {!rows.data.length && <EmptyState title="No enrollment requests yet" />}
      {rows.data.map((row) => (
        <section key={row.id} className="section-card section-card-body stack">
          <div className="row-between task-actions">
            <div>
              <h3>{row.student?.name || "Student"}</h3>
              <p>{row.course?.title || "Unavailable course"}</p>
            </div>
            <StatusBadge status={row.status} />
            {row.accessSource === "waiver" && <span>Payment waived</span>}
            <Button
              variant="secondary"
              aria-expanded={selected === row.id}
              onClick={() => setSelected(selected === row.id ? null : row.id)}
            >
              {selected === row.id ? "Close review" : "Review"}
            </Button>
          </div>
          {selected === row.id && (
            <Review
              id={row.id}
              onReviewed={() => {
                setSelected(null);
                setSaved(true);
                rows.reload();
              }}
            />
          )}
        </section>
      ))}
    </div>
  );
}

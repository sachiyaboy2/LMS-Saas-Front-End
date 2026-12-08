import api from "../../lib/api.js";
import { useAuth } from "../../context/AuthProvider.jsx";
import { useAction, useResource } from "../../lib/hooks.js";
import { date, money } from "../../lib/format.js";
import {
  Button,
  PageHeader,
  StatusBadge,
  TextInput,
} from "../../components/Primitives.jsx";
import {
  EmptyState,
  ErrorState,
  LoadingBlock,
  Notice,
} from "../../components/States.jsx";

function ReceiptForm({ enrollment, reload }) {
  const upload = useAction();
  return (
    <form
      className="stack"
      onSubmit={async (event) => {
        event.preventDefault();
        const result = await upload.run(() =>
          api.upload(
            "/student/enrollments/" + enrollment.id + "/payments",
            new FormData(event.currentTarget),
          ),
        );
        if (result) reload();
      }}
    >
      <div className="form-grid">
        <TextInput
          label="Bank slip"
          name="receipt"
          type="file"
          accept="image/png,image/jpeg,application/pdf"
          required
        />
        <TextInput
          label="Amount paid (LKR)"
          name="amount"
          type="number"
          defaultValue={enrollment.course.fee}
          min={0}
          step="0.01"
          required
        />
        <TextInput
          label="Transfer reference"
          name="reference"
          maxLength={200}
        />
      </div>
      <div className="row">
        <Button type="submit" loading={upload.pending}>
          Submit bank slip
        </Button>
      </div>
      {upload.error && <ErrorState error={upload.error} compact />}
    </form>
  );
}

export default function StudentPayments() {
  const { academy } = useAuth();
  const records = useResource(async () => {
    const [enrollments, history] = await Promise.all([
      api.get("/student/enrollments"),
      api.get("/student/payments"),
    ]);
    return { enrollments, history };
  });
  if (records.loading) return <LoadingBlock />;
  if (records.error)
    return <ErrorState error={records.error} onRetry={records.reload} />;
  const { enrollments, history } = records.data;
  return (
    <div className="stack">
      <PageHeader
        title="Enrollments & payments"
        subtitle="Check approval and submit a bank slip for paid courses."
      />
      {academy?.bankInstructions && (
        <Notice>
          <span className="bank-instructions">{academy.bankInstructions}</span>
        </Notice>
      )}
      {!enrollments.length && <EmptyState title="No enrollment requests yet" />}
      {enrollments.map((enrollment) => (
        <section
          key={enrollment.id}
          className="section-card section-card-body stack"
        >
          <div className="row-between task-actions">
            <h2>{enrollment.course?.title || "Unavailable course"}</h2>
            <StatusBadge status={enrollment.status} />
          </div>
          {enrollment.accessSource === "waiver" && (
            <p>Your teacher granted access without payment.</p>
          )}
          {enrollment.accessSource === "free" && (
            <p>Free course · no payment due.</p>
          )}
          {enrollment.rejectionReason && <p>{enrollment.rejectionReason}</p>}
          {enrollment.payment && (
            <p>
              Latest receipt · {money(enrollment.payment.amount)} ·{" "}
              <StatusBadge status={enrollment.payment.status} />
            </p>
          )}
          {enrollment.course?.publicationState === "published" &&
            enrollment.course?.fee > 0 &&
            ["pending", "rejected"].includes(enrollment.status) &&
            enrollment.payment?.status !== "submitted" && (
              <ReceiptForm enrollment={enrollment} reload={records.reload} />
            )}
        </section>
      ))}
      {history.length > 0 && (
        <section className="section-card section-card-body stack">
          <h2>Receipt history</h2>
          {history.map((receipt) => (
            <div key={receipt.id} className="row-between task-actions">
              <span>
                {receipt.courseTitle || "Course"} ·{" "}
                {money(receipt.amount, receipt.currency)} ·{" "}
                {date(receipt.submittedAt)}
              </span>
              <StatusBadge status={receipt.status} />
              {receipt.reviewReason && <span>{receipt.reviewReason}</span>}
            </div>
          ))}
        </section>
      )}
    </div>
  );
}

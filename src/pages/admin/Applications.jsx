import { useState } from "react";
import api from "../../lib/api.js";
import { money } from "../../lib/format.js";
import { useAction, useResource } from "../../lib/hooks.js";
import { Button, PageHeader, StatusBadge, TextArea } from "../../components/Primitives.jsx";
import { EmptyState, ErrorState, LoadingBlock, Notice } from "../../components/States.jsx";
import { DeleteRecord } from "../../components/DeleteRecord.jsx";

const checkoutLabels = {
  awaiting_payment: "Awaiting payment proof",
  pending_review: "Ready for review",
  needs_correction: "Correction requested",
  activating: "Activation in progress",
  approved: "Subscription approved",
};

function ApplicationCard({ academy, onSaved }) {
  const { checkout } = academy;
  const decision = useAction();
  const receipt = useAction();
  const [url, setUrl] = useState("");
  const [verified, setVerified] = useState(false);
  const [decisionForm, setDecisionForm] = useState("");
  const path = "/admin/applications/" + academy.id;
  const canReview = academy.applicationStatus === "pending" &&
    (!checkout || ["pending_review", "activating"].includes(checkout.status));
  const mustVerify = checkout?.status === "pending_review" && checkout.annualPrice > 0;
  const canReject = academy.applicationStatus === "pending" && checkout?.status !== "activating";

  async function save(choice, reason, final = false) {
    const result = await decision.run(() => api.post(path + "/decision", {
      decision: choice, reason, final, reviewId: checkout?.reviewId, paymentVerified: verified,
    }));
    if (result) onSaved();
  }

  return (
    <article className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl">{academy.name}</h2>
          {academy.owner && <p className="m-0 wrap-break-word text-slate-700">{academy.owner.name} · {academy.owner.email}</p>}
          {academy.owner?.phone && <p className="m-0 text-sm text-slate-600">{academy.owner.phone}</p>}
        </div>
        {checkout && academy.applicationStatus !== "rejected"
          ? <span className="badge badge-neutral">{checkoutLabels[checkout.status]}</span>
          : <StatusBadge status={academy.applicationStatus} />}
      </div>
      {academy.subjects.length > 0 && <p className="m-0 text-sm text-slate-600">{academy.subjects.join(", ")}</p>}
      {academy.description && <p className="m-0 text-sm">{academy.description}</p>}
      {checkout && <div className="grid gap-2 rounded-xl bg-slate-50 p-4">
        <p className="m-0 font-semibold">{checkout.planName} · {money(checkout.annualPrice, checkout.currency)} / year</p>
        {checkout.reference && <p className="m-0 wrap-break-word text-sm">Transfer reference · {checkout.reference}</p>}
        {checkout.hasReceipt && (
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" loading={receipt.pending} onClick={async () => {
              setUrl("");
              const result = await receipt.run(() => api.get(path + "/receipt?reviewId=" + encodeURIComponent(checkout.reviewId)));
              if (result) setUrl(result.url);
            }}>
              {url ? "Refresh receipt link" : "Get receipt link"}
            </Button>
            {url && <a className="btn btn-secondary btn-sm" href={url} target="_blank" rel="noopener noreferrer">Open receipt · expires in 2 minutes</a>}
          </div>
        )}
        {receipt.error && <ErrorState error={receipt.error} compact />}
      </div>}
      {(checkout?.reviewNote || academy.rejectionReason) &&
        <Notice tone="warning">{checkout?.reviewNote || academy.rejectionReason}</Notice>}
      {(canReview || canReject) && (
        <div className="grid gap-3">
          {!checkout && <p className="m-0 text-sm text-slate-600">This application predates online plan selection. Review its subscription separately.</p>}
          {mustVerify && <label className="flex items-start gap-2">
            <input type="checkbox" className="mt-1 accent-violet-700" checked={verified}
              onChange={(event) => setVerified(event.target.checked)} />
            I verified the bank transfer and the subscription amount.
          </label>}
          <div className="flex flex-wrap gap-2">
            {canReview && <Button loading={decision.pending} disabled={mustVerify && !verified} onClick={() => save("approved")}>
              {checkout?.status === "activating" ? "Retry activation" : checkout ? "Approve and activate" : "Approve application"}
            </Button>}
            {checkout?.status === "pending_review" &&
              <Button variant="secondary" disabled={decision.pending} onClick={() => setDecisionForm(decisionForm === "correction" ? "" : "correction")}>
                Request correction
              </Button>}
            {canReject && <Button variant="danger" disabled={decision.pending}
              onClick={() => setDecisionForm(decisionForm === "reject" ? "" : "reject")}>Reject application</Button>}
          </div>
          {decisionForm && (
            <form className="grid gap-3" onSubmit={(event) => {
              event.preventDefault();
              save("rejected", String(new FormData(event.currentTarget).get("reason") || ""), decisionForm === "reject");
            }}>
              <TextArea label={decisionForm === "correction" ? "What should the applicant correct?" : "Reason for rejection"} name="reason" required maxLength={1000} />
              <Button type="submit" variant={decisionForm === "reject" ? "danger" : "secondary"} loading={decision.pending}>
                {decisionForm === "reject" ? "Confirm rejection" : "Send correction request"}
              </Button>
            </form>
          )}
          {decision.error && <ErrorState error={decision.error} compact />}
        </div>
      )}
      {academy.applicationStatus === "rejected" && <DeleteRecord path={path} label="Permanently delete academy"
        message={`Delete ${academy.name}, its owner account, uploads and associated records? This action cannot be undone.`}
        onDeleted={onSaved} />}
    </article>
  );
}

export default function AdminApplications() {
  const [status, setStatus] = useState("pending");
  const rows = useResource(() => api.get("/admin/applications?status=" + status), [status]);
  const [saved, setSaved] = useState(false);

  return (
    <div className="grid gap-4">
      <PageHeader title="Academy applications" subtitle="Review academy details and subscription payment proof." />
      <label className="flex w-fit items-center gap-3">
        <span>Application status</span>
        <select className="select" value={status} onChange={(event) => { setSaved(false); setStatus(event.target.value); }}>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </label>
      {saved && <Notice tone="success">Application decision saved.</Notice>}
      {rows.loading ? <LoadingBlock /> : rows.error ? <ErrorState error={rows.error} onRetry={rows.reload} /> :
        rows.data?.length ? rows.data.map((academy) => (
          <ApplicationCard key={academy.id + (academy.checkout?.reviewId || "")} academy={academy}
            onSaved={() => { setSaved(true); rows.reload(); }} />
        )) : <EmptyState title="No academy applications in this status" />}
    </div>
  );
}

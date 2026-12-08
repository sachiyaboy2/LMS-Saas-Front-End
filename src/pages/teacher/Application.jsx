import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthShell } from "../../components/AuthShell.jsx";
import { SupportLinks } from "../../components/SupportLinks.jsx";
import { AcademyPlanPicker, canSelectPlan, quoteFor } from "../../components/AcademyPlanPicker.jsx";
import { Button, Field, TextInput } from "../../components/Primitives.jsx";
import { ErrorState, LoadingBlock, Notice } from "../../components/States.jsx";
import { useAuth } from "../../context/AuthProvider.jsx";
import { api } from "../../lib/api.js";
import { money } from "../../lib/format.js";
import { useAction, useResource } from "../../lib/hooks.js";

function ChoosePlan({ onSaved }) {
  const plans = useResource(() => api.get("/public/academy-checkout"));
  const action = useAction();
  const [selectedId, setSelectedId] = useState("");
  const selected = plans.data?.plans.find((plan) => plan.id === selectedId);

  return (
    <div className="grid gap-4">
      <AcademyPlanPicker plans={plans} selectedId={selectedId} onSelect={setSelectedId} />
      {action.error && <ErrorState error={action.error} compact onRetry={() => { setSelectedId(""); plans.reload(); }} />}
      <Button loading={action.pending} disabled={!canSelectPlan(selected, plans.data) || plans.loading}
        onClick={async () => {
          const data = await action.run(() => api.post("/teacher/application/plan", quoteFor(selected)));
          if (data) onSaved(data);
        }}>
        Save plan and continue
      </Button>
    </div>
  );
}

function SubmitProof({ checkout, onSaved, onRefresh }) {
  const action = useAction();
  const [progress, setProgress] = useState(null);
  const requiresPayment = checkout.annualPrice > 0;

  async function submit(event) {
    event.preventDefault();
    if (action.pending) return;
    const data = new FormData(event.currentTarget);
    const file = data.get("receipt");
    const result = await action.run(() => {
      if (requiresPayment && file?.size > 5 * 1024 * 1024) {
        throw new Error("Choose a receipt that is 5 MB or smaller.");
      }
      setProgress(requiresPayment ? 0 : null);
      return requiresPayment
        ? api.upload("/teacher/application/submit", data, setProgress)
        : api.post("/teacher/application/submit", {});
    });
    if (result) onSaved(result);
  }

  return (
    <form className="grid gap-4" onSubmit={submit}>
      {requiresPayment && <>
        <section className="rounded-2xl border border-violet-200 bg-violet-50 p-4">
          <h2 className="text-lg">Bank transfer details</h2>
          <p className="my-2 break-words whitespace-pre-wrap">{checkout.paymentInstructions}</p>
          <p className="m-0 text-sm text-slate-700">Transfer the amount shown above and keep the receipt showing the reference and amount.</p>
        </section>
        <fieldset disabled={action.pending} className="m-0 grid gap-4 border-0 p-0">
          <TextInput name="reference" label="Bank transfer reference" minLength={2} maxLength={120}
            error={action.error?.fields?.reference} required />
          <Field label="Receipt or payment screenshot" htmlFor="academy-receipt" hint="PNG, JPEG or PDF, up to 5 MB." error={action.error?.fields?.file} required>
            <input className="input min-w-0" id="academy-receipt" name="receipt" type="file" accept=".png,.jpg,.jpeg,.pdf" required />
          </Field>
        </fieldset>
      </>}
      {action.pending && progress !== null && <progress max={100} value={progress} aria-label="Receipt upload progress" className="w-full" />}
      {action.error && <ErrorState error={action.error} compact onRetry={onRefresh} />}
      <Button type="submit" loading={action.pending}>{requiresPayment ? "Submit payment for review" : "Resubmit application"}</Button>
    </form>
  );
}

export default function AcademyApplication() {
  const application = useResource(() => api.get("/teacher/application"));
  const { refresh, logout } = useAuth();
  const navigate = useNavigate();
  const action = useAction();
  const data = application.data;
  const checkout = data?.checkout;
  const approved = data?.applicationStatus === "approved";
  const rejected = data?.applicationStatus === "rejected";
  const readyToSubmit = ["awaiting_payment", "needs_correction"].includes(checkout?.status);

  return (
    <AuthShell backTo="/" wide>
      {application.loading ? <LoadingBlock /> : application.error ? (
        <ErrorState error={application.error} onRetry={application.reload} />
      ) : data && (
        <div className="grid gap-5">
          <div className="auth-form-head">
            <h1>Academy application</h1>
            <p>{data.academyName}</p>
          </div>
          {checkout && <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="m-0 font-semibold">{checkout.planName}</p>
            <p className="m-0 text-slate-700">{money(checkout.annualPrice, checkout.currency)} per year</p>
          </div>}
          {approved ? (
            <Notice tone="success">Your academy application is approved.</Notice>
          ) : rejected ? (
            <Notice tone="danger">{data.rejectionReason || "Your application was rejected. Contact platform support for details."}</Notice>
          ) : !checkout ? (
            <ChoosePlan onSaved={application.setData} />
          ) : readyToSubmit ? (
            <>
              {checkout.reviewNote && <Notice tone="warning">{checkout.reviewNote}</Notice>}
              <SubmitProof key={checkout.status} checkout={checkout} onSaved={application.setData} onRefresh={application.reload} />
            </>
          ) : (
            <Notice>
              {checkout.annualPrice > 0
                ? "Payment proof received. The platform team will verify your transfer before activating the subscription."
                : "Your application is waiting for platform approval."}
            </Notice>
          )}
          {action.error && <ErrorState error={action.error} compact />}
          <div className="flex flex-wrap gap-3">
            {approved ? <Button loading={action.pending} onClick={async () => {
              const session = await action.run(refresh);
              if (session) navigate("/teacher", { replace: true });
            }}>Open teacher portal</Button> : (
              <Button variant="secondary" onClick={application.reload}>Refresh status</Button>
            )}
            <Button variant="ghost" onClick={async () => {
              await action.run(logout);
              navigate("/login", { replace: true });
            }}>Sign out</Button>
          </div>
        </div>
      )}
      <section className="mt-5 grid gap-2 rounded-xl bg-slate-50 p-4">
        <h2 className="m-0 text-base">Contact ZAVLEA support</h2>
        <SupportLinks />
      </section>
    </AuthShell>
  );
}

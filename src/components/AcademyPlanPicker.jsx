import { money } from "../lib/format.js";
import { ErrorState, LoadingBlock } from "./States.jsx";

export function canSelectPlan(plan, catalog) {
  return Boolean(plan && (plan.annualPrice === 0 || catalog?.paidCheckoutAvailable));
}

export function quoteFor(plan) {
  return { planId: plan.id, annualPrice: plan.annualPrice, currency: plan.currency };
}

export function AcademyPlanPicker({ plans, selectedId, onSelect }) {
  if (plans.loading) return <LoadingBlock rows={2} />;
  if (plans.error) return <ErrorState error={plans.error} onRetry={plans.reload} />;
  const catalog = plans.data;
  if (!catalog?.plans.length) return <p>No annual plans are available. Contact ZAVLEA support.</p>;
  return (
    <fieldset className="m-0 grid min-w-0 gap-3 border-0 p-0">
      <legend className="mb-2 text-lg font-semibold">Choose an annual subscription</legend>
      {catalog.plans.map((plan) => {
        const enabled = canSelectPlan(plan, catalog);
        return (
          <label key={plan.id} className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 has-checked:border-violet-500 has-checked:bg-violet-50 has-disabled:opacity-60">
            <input type="radio" name="academy-plan" value={plan.id} checked={selectedId === plan.id}
              disabled={!enabled} onChange={() => onSelect(plan.id)} className="mt-1 shrink-0 accent-violet-700" />
            <span className="min-w-0">
              <strong className="block">{plan.name} · {money(plan.annualPrice, plan.currency)} / year</strong>
              <span className="block text-sm text-slate-600">
                {plan.maxStudents ?? "Unlimited"} students · {plan.maxCourses ?? "Unlimited"} courses · {plan.maxAssistants ?? "Unlimited"} assistants
              </span>
              {!enabled && <span className="mt-1 block text-sm text-slate-600">Bank transfer instructions are unavailable. Contact ZAVLEA support.</span>}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}

import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  GraduationCap,
  Link2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { AuthShell } from "../../components/AuthShell.jsx";
import { SupportLinks } from "../../components/SupportLinks.jsx";
import { Button, Field, PasswordInput, TextArea, TextInput } from "../../components/Primitives.jsx";
import { ErrorState, Notice } from "../../components/States.jsx";
import { api } from "../../lib/api.js";
import { useI18n } from "../../lib/i18n.jsx";
import { useAuth } from "../../context/AuthProvider.jsx";
import { useResource } from "../../lib/hooks.js";
import { AcademyPlanPicker, canSelectPlan, quoteFor } from "../../components/AcademyPlanPicker.jsx";

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);

const emptyForm = {
  name: "",
  email: "",
  password: "",
  passwordConfirm: "",
  phone: "",
  academyName: "",
  slug: "",
  subjects: "",
  description: "",
};

export default function TeacherRegister() {
  const { t } = useI18n();
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const plans = useResource(() => api.get("/public/academy-checkout"));
  const [planId, setPlanId] = useState("");
  const plan = plans.data?.plans.find((item) => item.id === planId);
  const [form, setForm] = useState(emptyForm);
  const [slugTouched, setSlugTouched] = useState(false);
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(null);

  const slug = slugTouched ? form.slug : slugify(form.academyName);
  const subjects = useMemo(
    () =>
      form.subjects
        .split(",")
        .map((subject) => subject.trim())
        .filter(Boolean),
    [form.subjects],
  );

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    if (pending || !canSelectPlan(plan, plans.data)) return;
    setError(null);
    setPending(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        passwordConfirm: form.passwordConfirm,
        phone: form.phone.trim(),
        academyName: form.academyName.trim(),
        slug: slugify(slug),
        subjects,
        description: form.description.trim(),
        plan: quoteFor(plan),
      };
      const data = await api.post("/auth/register/teacher", payload);
      setDone(data);
      setForm((current) => ({ ...current, password: "", passwordConfirm: "" }));
      try {
        await login(payload.email, payload.password);
        navigate("/teacher/application", { replace: true });
      } catch {
        // The account exists even if the connection was interrupted at sign-in.
        window.scrollTo({ top: 0 });
      }
    } catch (err) {
      setError(err);
      if (err.code === "PLAN_CHANGED" || err.code === "PAYMENT_SETUP_REQUIRED") {
        setPlanId("");
        plans.reload();
      }
    } finally {
      setPending(false);
    }
  };

  if (user) {
    return <AuthShell>
      <h1>You are signed in</h1>
      <p>Open your portal to continue with this account.</p>
      <Button as={Link} to={user.role === "owner" ? "/teacher/application" : "/app"}>Open portal</Button>
    </AuthShell>;
  }

  if (done) {
    return (
      <AuthShell
        backTo="/"
        aside={{
          content: (
            <>
              <span className="eyebrow">Application received</span>
              <h2>
                Your academy is in <em>good hands.</em>
              </h2>
              <p className="auth-lede">
                Review is a deliberate step. You will see the decision when you sign in, and nothing
                public changes until the platform team approves the academy.
              </p>
            </>
          ),
        }}
      >
        <div className="auth-success">
          <span className="success-icon">
            <CheckCircle2 />
          </span>
          <span className="eyebrow">{t("auth.register.teacher.step")}</span>
          <h2>{t("auth.register.teacher.successTitle")}</h2>
          <p>{done.message || t("auth.register.teacher.successBody")}</p>
          <div className="card card-pad" style={{ textAlign: "left", marginTop: 10 }}>
            <div className="info-list">
              <div>
                <dt>Academy</dt>
                <dd>{form.academyName}</dd>
              </div>
              <div>
                <dt>Application link</dt>
                <dd className="mono">/a/{slug}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>
                  <span className="badge badge-warning">Application started</span>
                </dd>
              </div>
            </div>
          </div>
          <Button as={Link} to="/login" state={{ from: "/teacher/application" }} size="lg">
            Sign in to continue
          </Button>
          <Button as={Link} to="/" variant="ghost">
            {t("common.backHome")}
          </Button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      backTo="/"
      wide
      aside={{
        content: (
          <>
            <span className="eyebrow">
              <Sparkles size={12} /> For academy owners
            </span>
            <h2>
              A serious portal. <em>Your name on the door.</em>
            </h2>
            <p className="auth-lede">
              ZAVLEA handles the structure - cohorts, approvals, lessons and payments - while your
              academy keeps its own identity.
            </p>
            <div className="auth-points">
              <div className="auth-point">
                <span className="check">
                  <Building2 />
                </span>
                <div>
                  Your brand leads
                  <small>Logo, colour, tagline and a registration link that is yours.</small>
                </div>
              </div>
              <div className="auth-point">
                <span className="check">
                  <GraduationCap />
                </span>
                <div>
                  Cohorts, not chaos
                  <small>Exam, year, grade, term and class decide what unlocks.</small>
                </div>
              </div>
              <div className="auth-point">
                <span className="check">
                  <ShieldCheck />
                </span>
                <div>
                  Private by default
                  <small>Students, receipts and records never cross academies.</small>
                </div>
              </div>
            </div>
            <div className="auth-preview">
              <div className="auth-preview-head">
                <span>Onboarding</span>
                <strong>4 steps</strong>
              </div>
              <div className="auth-preview-row">
                <span className="mini-icon">
                  <BadgeCheck />
                </span>
                <div>
                  <strong>Apply</strong>
                  <small>Academy details, subjects and link</small>
                </div>
              </div>
              <div className="auth-preview-row">
                <span className="mini-icon">
                  <Link2 />
                </span>
                <div>
                  <strong>Get approved &amp; activated</strong>
                  <small>Then your teaching workspace opens</small>
                </div>
              </div>
            </div>
          </>
        ),
      }}
    >
      <div className="auth-form-head">
        <span className="eyebrow">{t("auth.register.teacher.step")}</span>
        <h1>{t("auth.register.teacher.title")}</h1>
        <p>{t("auth.register.teacher.subtitle")}</p>
      </div>

      {error ? (
        <div style={{ marginBottom: 16 }}>
          <ErrorState error={error} compact />
        </div>
      ) : null}

      <form className="auth-form" onSubmit={submit} noValidate>
        <section className="reg-section">
          <div className="reg-section-head">
            <span className="reg-step">1</span>
            <div>
              <h3>{t("auth.register.teacher.personal")}</h3>
              <p>Who should the platform team contact?</p>
            </div>
          </div>
          <div className="form-grid">
            <TextInput
              label={t("common.fullName")}
              name="name"
              autoComplete="name"
              value={form.name}
              onChange={set("name")}
              error={error?.fields?.name}
              required
            />
            <TextInput
              label={t("common.email")}
              type="email"
              name="email"
              autoComplete="email"
              value={form.email}
              onChange={set("email")}
              error={error?.fields?.email}
              required
            />
            <TextInput
              label={t("common.phone")}
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="07X XXX XXXX"
              value={form.phone}
              onChange={set("phone")}
              error={error?.fields?.phone}
              required
            />
            <div />
            <PasswordInput
              label={t("common.password")}
              name="password"
              autoComplete="new-password"
              value={form.password}
              onChange={set("password")}
              error={error?.fields?.password}
              hint="At least 8 characters."
              required
            />
            <PasswordInput
              label={t("common.confirmPassword")}
              name="passwordConfirm"
              autoComplete="new-password"
              value={form.passwordConfirm}
              onChange={set("passwordConfirm")}
              error={error?.fields?.passwordConfirm}
              required
            />
          </div>
        </section>

        <section className="reg-section">
          <div className="reg-section-head">
            <span className="reg-step">2</span>
            <div>
              <h3>{t("auth.register.teacher.academy")}</h3>
              <p>This is what students will see.</p>
            </div>
          </div>
          <div className="form-grid">
            <TextInput
              label={t("auth.register.teacher.academyName")}
              name="academyName"
              value={form.academyName}
              onChange={(event) => {
                setForm((current) => ({ ...current, academyName: event.target.value }));
              }}
              error={error?.fields?.academyName}
              className="span-2"
              required
            />
            <Field
              label={t("auth.register.teacher.slug")}
              htmlFor="academy-slug"
              hint={t("auth.register.teacher.slugHint")}
              error={error?.fields?.slug}
              required
              className="span-2"
            >
              <div className="slug-input">
                <span>/a/</span>
                <input
                  id="academy-slug"
                  name="slug"
                  value={slug}
                  onChange={(event) => {
                    setSlugTouched(true);
                    setForm((current) => ({ ...current, slug: slugify(event.target.value) }));
                  }}
                  placeholder="your-academy"
                  pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                  minLength={3}
                  maxLength={40}
                  required
                />
              </div>
            </Field>
            <TextInput
              label={t("auth.register.teacher.subjects")}
              name="subjects"
              value={form.subjects}
              onChange={set("subjects")}
              hint={t("auth.register.teacher.subjectsHint")}
              error={error?.fields?.subjects}
              placeholder="Combined Maths, Physics"
              className="span-2"
              required
            />
            <TextArea
              label={t("auth.register.teacher.description")}
              name="description"
              value={form.description}
              onChange={set("description")}
              hint={t("auth.register.teacher.descriptionHint")}
              error={error?.fields?.description}
              rows={3}
              className="span-2"
            />
          </div>
        </section>

        <AcademyPlanPicker plans={plans} selectedId={planId} onSelect={setPlanId} />
        <Notice icon={ShieldCheck}>Your academy opens after the platform team approves your application.</Notice>

        <div className="auth-submit">
          <Button type="submit" size="lg" loading={pending} disabled={pending || plans.loading || !canSelectPlan(plan, plans.data)}>
            {pending ? t("common.sending") : plan?.annualPrice === 0 ? "Continue to review" : "Continue to payment"}
          </Button>
        </div>
      </form>

      <div className="auth-foot">
        {t("auth.register.teacher.haveAccount")} <Link to="/login">{t("common.signIn")}</Link>
      </div>
      <section className="mt-5 grid gap-2 rounded-xl bg-slate-50 p-4">
        <h2 className="m-0 text-base">Need help registering?</h2>
        <SupportLinks />
      </section>
    </AuthShell>
  );
}

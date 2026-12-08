import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  UserRoundCheck,
} from "lucide-react";
import { AuthShell } from "../../components/AuthShell.jsx";
import { AcademyMark } from "../../components/Brand.jsx";
import { Button, PasswordInput, Select, TextInput } from "../../components/Primitives.jsx";
import { EmptyState, ErrorState, LoadingBlock, Notice } from "../../components/States.jsx";
import { api } from "../../lib/api.js";
import { useResource } from "../../lib/hooks.js";
import { brandVars } from "../../lib/format.js";
import { useI18n } from "../../lib/i18n.jsx";
import { useAuth } from "../../context/AuthProvider.jsx";

export default function StudentRegister() {
  const { slug } = useParams();
  const { t } = useI18n();
  const { user, status } = useAuth();
  const { pathname } = useLocation();
  const joining = user?.role === "student";
  const academy = useResource(() => api.get(`/public/academies/${slug}`), [slug]);
  const data = academy.data?.available ? academy.data : null;
  const minYear = data?.registration?.examYearMin ?? 2024;
  const maxYear = data?.registration?.examYearMax ?? 2035;
  const examYears = Array.from({ length: Math.max(0, maxYear - minYear + 1) }, (_, index) => minYear + index);

  const [form, setForm] = useState({
    name: joining ? user.name : "",
    email: "",
    password: "",
    passwordConfirm: "",
    phone: "",
    school: "",
    exam: "AL",
    examYear: String(Math.max(2026, new Date().getFullYear() + 1)),
    grade: "12",
    ageAtRegistration: "17",
    identityNumber: "",
  });
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(null);

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  useEffect(() => {
    setForm((current) => {
      const year = Number(current.examYear);
      const validYear = String(Math.max(minYear, Math.min(maxYear, year)));
      return current.examYear === validYear ? current : { ...current, examYear: validYear };
    });
  }, [minYear, maxYear]);

  useEffect(() => {
    setForm((current) => ({
      ...current,
      grade: current.exam === "AL" ? "12" : "10",
    }));
  }, [form.exam]);

  const submit = async (event) => {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      const payload = {
        name: form.name.trim(),
        ...(joining ? {} : {
          email: form.email.trim(),
          password: form.password,
          passwordConfirm: form.passwordConfirm,
        }),
        phone: form.phone.trim(),
        school: form.school.trim(),
        exam: form.exam,
        examYear: Number(form.examYear),
        grade: Number(form.grade),
        ageAtRegistration: Number(form.ageAtRegistration),
        academySlug: slug,
      };
      if (form.identityNumber.trim()) payload.identityNumber = form.identityNumber.trim();
      const result = await api.post(joining ? "/auth/register/membership" : "/auth/register/student", payload);
      setDone(result);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err);
    } finally {
      setPending(false);
    }
  };

  if (academy.loading || status === "loading") {
    return (
      <AuthShell backTo="/academies" backLabel={t("auth.login.findAcademy")}>
        <LoadingBlock rows={5} />
      </AuthShell>
    );
  }

  if (academy.error && academy.error.code !== "ACADEMY_NOT_FOUND") {
    return (
      <AuthShell backTo="/academies" backLabel={t("auth.login.findAcademy")}>
        <ErrorState error={academy.error} onRetry={academy.reload} />
      </AuthShell>
    );
  }

  if (!data) {
    return (
      <AuthShell backTo="/academies" backLabel={t("auth.login.findAcademy")}>
        <EmptyState
          icon={GraduationCap}
          title={t("auth.register.student.noAcademy")}
          message={
            academy.error?.code === "ACADEMY_NOT_FOUND"
              ? "This registration link is not active. Ask your academy for the current link."
              : academy.data?.message || academy.error?.message
          }
          actionLabel={t("auth.login.findAcademy")}
          to="/academies"
        />
      </AuthShell>
    );
  }

  if (user && !joining) {
    return (
      <AuthShell backTo={`/a/${slug}`} backLabel={data.name}>
        <EmptyState icon={GraduationCap} title="Student registration"
          message="You are signed in as staff. Open your workspace to sign out before registering a student."
          to="/app" actionLabel="Open workspace" />
      </AuthShell>
    );
  }

  if (done) {
    return (
      <AuthShell
        backTo={`/a/${slug}`}
        backLabel={data.name}
        aside={{
          style: brandVars(data.primaryColor),
          content: (
            <>
              <div className="auth-academy">
                <AcademyMark academy={data} size={48} />
                <div>
                  <strong>{data.name}</strong>
                  <span>{t("auth.register.student.step")}</span>
                </div>
              </div>
              <span className="eyebrow" style={{ marginTop: 22 }}>
                Almost there
              </span>
              <h2>
                One approval away from <em>your first lesson.</em>
              </h2>
              <p className="auth-lede">
                Your academy checks every registration. You can sign in while you wait to see the
                decision and any note from your teacher.
              </p>
            </>
          ),
        }}
      >
        <div className="auth-success">
          <span className="success-icon">
            <CheckCircle2 />
          </span>
          <span className="eyebrow">{t("auth.register.student.step")}</span>
          <h2>{t("auth.register.student.successTitle")}</h2>
          <p>{done.message || t("auth.register.student.successBody")}</p>
          <div className="card card-pad" style={{ textAlign: "left", marginTop: 10 }}>
            <div className="info-list">
              <div>
                <dt>Academy</dt>
                <dd>{data.name}</dd>
              </div>
              <div>
                <dt>{t("exam")}</dt>
                <dd>{form.exam === "AL" ? t("exam.AL.long") : t("exam.OL.long")}</dd>
              </div>
              <div>
                <dt>{t("grade")}</dt>
                <dd>{form.grade}</dd>
              </div>
              <div>
                <dt>{t("common.status")}</dt>
                <dd>
                  <span className="badge badge-warning">Pending teacher approval</span>
                </dd>
              </div>
            </div>
          </div>
          <Button as={Link} to={joining ? "/student/academies" : `/a/${slug}/login`} size="lg">
            {joining ? t("nav.myAcademies") : `${t("common.signIn")} to check status`}
          </Button>
          <Button as={Link} to={`/a/${slug}`} variant="ghost">
            {data.name} home
          </Button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      backTo={`/a/${slug}`}
      backLabel={data.name}
      wide
      aside={{
        style: brandVars(data.primaryColor),
        content: (
          <>
            <div className="auth-academy">
              <AcademyMark academy={data} size={48} />
              <div>
                <strong>{data.name}</strong>
                <span>{data.tagline || t("app.platform")}</span>
              </div>
            </div>
            <span className="eyebrow" style={{ marginTop: 22 }}>
              <Sparkles size={12} /> Student registration
            </span>
            <h2>
              Learn with your academy, <em>on your academy's terms.</em>
            </h2>
            <p className="auth-lede">
              Your teacher approves your account and your course enrollments. Lessons unlock only
              when everything genuinely lines up.
            </p>
            <div className="auth-points">
              <div className="auth-point">
                <span className="check">
                  <UserRoundCheck />
                </span>
                <div>
                  Teacher-approved
                  <small>No anonymous access to your cohort's lessons.</small>
                </div>
              </div>
              <div className="auth-point">
                <span className="check">
                  <GraduationCap />
                </span>
                <div>
                  Matched to your exam
                  <small>Courses for your exam and exam year, nothing else.</small>
                </div>
              </div>
              <div className="auth-point">
                <span className="check">
                  <ShieldCheck />
                </span>
                <div>
                  Your identity stays private
                  <small>Identity numbers are only visible to your academy owner.</small>
                </div>
              </div>
            </div>
          </>
        ),
      }}
    >
      <div className="auth-form-head">
        <span className="eyebrow">{data.name}</span>
        <h1>{joining ? `Join ${data.name}` : t("auth.register.student.title", { academy: data.name })}</h1>
        <p>{joining ? `Request membership using ${user.email}.` : t("auth.register.student.subtitle")}</p>
      </div>

      {!joining && (
        <div className="mb-5 rounded-xl border border-violet-200 bg-violet-50 p-4 text-sm text-slate-800">
          Already have a ZAVLEA account?{" "}
          <Link className="font-semibold text-violet-800 underline underline-offset-4" to="/login" state={{ from: pathname }}>
            Sign in to join this academy
          </Link>
        </div>
      )}

      {error ? (
        <div style={{ marginBottom: 16 }}>
          <ErrorState error={error} compact />
          {error.code === "ACADEMY_ALREADY_JOINED" && (
            <Link className="btn btn-secondary btn-sm mt-3" to="/student/academies">{t("nav.myAcademies")}</Link>
          )}
        </div>
      ) : null}

      <form className="auth-form" onSubmit={submit} noValidate>
        <section className="reg-section">
          <div className="reg-section-head">
            <span className="reg-step">1</span>
            <div>
              <h3>{joining ? "Your details for this academy" : "Your account"}</h3>
              <p>{joining ? "Your teacher uses these details to review your request." : "Use an email you check regularly."}</p>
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
            {!joining && <TextInput
              label={t("common.email")}
              type="email"
              name="email"
              autoComplete="email"
              value={form.email}
              onChange={set("email")}
              error={error?.fields?.email}
              required
            />}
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
            <TextInput
              label={t("auth.register.student.school")}
              name="school"
              value={form.school}
              onChange={set("school")}
              error={error?.fields?.school}
              required
            />
            {!joining && <>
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
            </>}
          </div>
        </section>

        <section className="reg-section">
          <div className="reg-section-head">
            <span className="reg-step">2</span>
            <div>
              <h3>{t("student.profile.academic")}</h3>
              <p>Your teacher uses this to match you to the right cohort.</p>
            </div>
          </div>

          <div className="exam-toggle" role="radiogroup" aria-label={t("exam")}>
            {[
              { value: "AL", title: t("exam.AL.long"), sub: "Grades 12 and 13" },
              { value: "OL", title: t("exam.OL.long"), sub: "Grades 10 and 11" },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={form.exam === option.value}
                className={`exam-option ${form.exam === option.value ? "active" : ""}`}
                onClick={() => {
                  setForm((current) => ({ ...current, exam: option.value }));
                  setError(null);
                }}
              >
                <div>
                  <strong>{option.title}</strong>
                  <span>{option.sub}</span>
                </div>
                <span className="exam-tick">
                  <CheckCircle2 />
                </span>
              </button>
            ))}
          </div>

          <div className="form-grid" style={{ marginTop: 16 }}>
            <Select
              label={t("grade")}
              name="grade"
              value={form.grade}
              onChange={set("grade")}
              error={error?.fields?.grade}
              required
            >
              {(form.exam === "AL" ? [12, 13] : [10, 11]).map((grade) => (
                <option key={grade} value={grade}>
                  {t("grade.n", { grade })}
                </option>
              ))}
            </Select>
            <Select
              label={t("auth.register.student.examYear")}
              name="examYear"
              value={form.examYear}
              onChange={set("examYear")}
              error={error?.fields?.examYear}
              required
            >
              {examYears.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </Select>
            <TextInput
              label={t("auth.register.student.age")}
              name="ageAtRegistration"
              type="number"
              min={5}
              max={100}
              value={form.ageAtRegistration}
              onChange={set("ageAtRegistration")}
              error={error?.fields?.ageAtRegistration}
              required
            />
            <TextInput
              label={t("auth.register.student.identity")}
              name="identityNumber"
              value={form.identityNumber}
              onChange={set("identityNumber")}
              hint={form.exam === "AL" ? t("auth.register.student.identityHint") : t("auth.register.student.identityHintOL")}
              error={error?.fields?.identityNumber}
              required={form.exam === "AL"}
            />
          </div>
        </section>

        <Notice icon={BadgeCheck}>
          Your academy reviews this registration before any course or lesson unlocks. The identity
          number is for your academy's records and is never shown in lists.
        </Notice>

        <div className="auth-submit">
          <Button type="submit" size="lg" loading={pending} iconRight={pending ? undefined : ArrowRight}>
            {pending ? t("common.sending") : joining ? "Request access" : `${t("common.create")} account`}
          </Button>
        </div>
      </form>

    </AuthShell>
  );
}

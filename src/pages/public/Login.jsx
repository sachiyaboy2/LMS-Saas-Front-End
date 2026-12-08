import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  GraduationCap,
  LockKeyhole,
  ReceiptText,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../../context/AuthProvider.jsx";
import { useI18n } from "../../lib/i18n.jsx";
import { api } from "../../lib/api.js";
import { homeFor } from "../../routes/guards.jsx";
import { AcademyLockup, Brand } from "../../components/Brand.jsx";
import { LanguageToggle } from "../../components/AppShell.jsx";
import { Button, PasswordInput, TextInput } from "../../components/Primitives.jsx";
import { ErrorState } from "../../components/States.jsx";

const demoAccounts = [
  { role: "Super Admin", email: "admin@zavlea.test", password: "Admin#2026" },
  { role: "Academy owner", email: "nimal@sunrise.test", password: "Teacher#2026" },
  { role: "Student", email: "kavindu@sunrise.test", password: "Student#2026" },
];

export default function Login() {
  const { slug } = useParams();
  const { user, login } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const next = location.state?.from;
  const returnPath = typeof next === "string" && /^\/(?!\/)[^\\\u0000-\u001f]*$/.test(next)
    && next !== location.pathname ? next : null;

  const [academy, setAcademy] = useState(null);
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);
  const showDemo = import.meta.env.DEV && ["localhost", "127.0.0.1"].includes(window.location.hostname);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    api
      .get(`/public/academies/${slug}`)
      .then((data) => {
        if (active) setAcademy(data);
      })
      .catch(() => {
        if (active) setAcademy(null);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (user) return <Navigate to={returnPath || homeFor(user.role)} replace />;

  const submit = async (event) => {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      const session = await login(form.email.trim(), form.password, slug);
      const fallback = homeFor(session.user.role);
      navigate(returnPath || fallback, { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setPending(false);
    }
  };

  const fillDemo = (account) => {
    setForm({ email: account.email, password: account.password });
    setError(null);
  };

  return (
    <div className="auth-page">
      <aside
        className="auth-aside"
        style={
          academy?.primaryColor
            ? {
                background: `radial-gradient(circle at 78% 12%, ${academy.primaryColor}88, transparent 38%), linear-gradient(150deg, #070b1e 0%, #0e1535 48%, ${academy.primaryColor} 130%)`,
              }
            : undefined
        }
      >
        <div className="auth-aside-top">
          <Brand light />
          <LanguageToggle dark />
        </div>

        <div className="auth-aside-body">
          <span className="eyebrow">
            <Sparkles size={12} /> {academy ? t("app.platform") : "ZAVLEA for Sri Lankan academies"}
          </span>
          {academy ? (
            <>
              <div className="auth-academy">
                <AcademyLockup academy={academy} size={44} subtitle={t("app.platform")} light />
              </div>
              <h2>{academy.tagline || t("app.tagline")}</h2>
              <p className="auth-lede">
                {academy.description ||
                  "Sign in to your academy portal for courses, recordings and payments, all in one place."}
              </p>
            </>
          ) : (
            <>
              <h2>
                Your academy. Your identity. <em>Your next level.</em>
              </h2>
              <p className="auth-lede">
                A private-branded learning platform built for Sri Lankan tuition teachers and academies.
              </p>
            </>
          )}

          <div className="auth-points">
            <div className="auth-point">
              <span className="check">
                <BadgeCheck />
              </span>
              <div>
                The academy leads the brand
                <small>Students see your logo, name and colours, not a generic dashboard.</small>
              </div>
            </div>
            <div className="auth-point">
              <span className="check">
                <GraduationCap />
              </span>
              <div>
                Lessons organised the way you teach
                <small>Grade, term and category, with recordings and live classes.</small>
              </div>
            </div>
            <div className="auth-point">
              <span className="check">
                <ReceiptText />
              </span>
              <div>
                Bank slips, verified properly
                <small>Manual review with a clear history for every student.</small>
              </div>
            </div>
          </div>

          <div className="auth-preview" aria-hidden="true">
            <div className="auth-preview-head">
              <span>Inside the portal</span>
              <strong>Preview</strong>
            </div>
            <div className="auth-preview-row">
              <span className="mini-icon">
                <CalendarCheck />
              </span>
              <div>
                <strong>Grade 13 · Theory</strong>
                <small>Saturday 8.00 a.m. · Live class</small>
              </div>
              <span className="mini-badge">Unlocked</span>
            </div>
            <div className="auth-preview-row">
              <span className="mini-icon">
                <LockKeyhole />
              </span>
              <div>
                <strong>Revision paper discussion</strong>
                <small>Available for your grade</small>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-aside-foot">
          <span>© 2026 ZAVLEA</span>
          <span>Secure sessions · LKR · Asia/Colombo</span>
        </div>
      </aside>

      <main className="auth-main">
        <div className="auth-main-top">
          <Link to={slug ? `/a/${slug}` : "/"} className="back-link">
            <ArrowLeft size={15} /> {t("common.backHome")}
          </Link>
          <span className="mobile-brand">
            <Brand size={30} />
          </span>
        </div>

        <div className="auth-form-wrap">
          <div className="auth-form-head">
            <span className="eyebrow">{academy ? t("role.student") + " · " + t("common.signIn") : t("auth.login.secure")}</span>
            <h1>{academy ? t("auth.login.academyBranded", { academy: academy.name }) : t("auth.login.title")}</h1>
            <p>{t("auth.login.subtitle")}</p>
          </div>

          {error ? (
            <div className="mb-4">
              <ErrorState error={error} compact />
              {error.code === "ACADEMY_LOGIN_MISMATCH" && slug && (
                <Link to={`/a/${slug}/register`} className="btn btn-secondary btn-sm mt-3">Join this academy</Link>
              )}
            </div>
          ) : null}

          <form className="auth-form" onSubmit={submit} noValidate>
            <TextInput
              label={t("auth.login.email")}
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              required
              error={error?.fields?.email}
            />
            <PasswordInput
              label={t("auth.login.password")}
              name="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              required
              error={error?.fields?.password}
            />
            <div className="row-between">
              <span className="field-hint">{t("auth.login.forgotHint")}</span>
            </div>
            <div className="auth-submit">
              <Button type="submit" size="lg" loading={pending} iconRight={pending ? undefined : ArrowRight}>
                {pending ? t("auth.login.submitting") : t("auth.login.submit")}
              </Button>
            </div>
          </form>

          {showDemo ? (
            <details className="auth-demo">
              <summary>
                <ShieldCheck size={14} /> {t("auth.login.demoTitle")}
              </summary>
              <div className="auth-demo-body">
                <p className="tiny muted" style={{ marginBottom: 4 }}>{t("auth.login.demoHint")}</p>
                {demoAccounts.map((account) => (
                  <button key={account.email} type="button" className="demo-account" onClick={() => fillDemo(account)}>
                    <strong>{account.role}</strong>
                    <code>{account.email}</code>
                  </button>
                ))}
              </div>
            </details>
          ) : null}

          <div className="auth-foot">
            {t("auth.login.noAccount")}{" "}
            <Link to="/register/teacher">{t("auth.login.createTeacher")}</Link>
          </div>
          <div className="auth-foot" style={{ marginTop: 10 }}>
            <Link to="/academies">{t("auth.login.findAcademy")}</Link>
          </div>
          <p className="auth-legal">
            Sessions are secured with an HttpOnly cookie. Your academy only sees its own students and records.
          </p>
        </div>
      </main>
    </div>
  );
}

import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  GraduationCap,
  Mail,
  Phone,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { PublicFooter, PublicNav } from "../../components/PublicLayout.jsx";
import { AcademyMark } from "../../components/Brand.jsx";
import { Badge, Button } from "../../components/Primitives.jsx";
import { ErrorState, LoadingBlock } from "../../components/States.jsx";
import { api } from "../../lib/api.js";
import { useResource } from "../../lib/hooks.js";
import { brandVars } from "../../lib/format.js";
import { useI18n } from "../../lib/i18n.jsx";

export default function AcademyHome() {
  const { slug } = useParams();
  const { t } = useI18n();
  const academy = useResource(() => api.get(`/public/academies/${slug}`), [slug]);
  const data = academy.data;

  if (academy.loading) {
    return (
      <div className="landing">
        <div className="landing-hero-wrap">
          <PublicNav />
          <div className="container-wide" style={{ padding: "60px 0 100px" }}>
            <LoadingBlock rows={5} />
          </div>
        </div>
      </div>
    );
  }

  if (academy.error) {
    return (
      <div className="landing">
        <div className="landing-hero-wrap">
          <PublicNav />
          <div className="container-wide" style={{ padding: "60px 0 100px" }}>
            <div className="card card-pad" style={{ maxWidth: 600 }}>
              <span className="icon-tile red" style={{ marginBottom: 16 }}>
                <ShieldAlert />
              </span>
              <h1 className="h2">We could not open this academy</h1>
              <p className="muted" style={{ marginTop: 8 }}>
                {academy.error.code === "ACADEMY_NOT_FOUND"
                  ? "This link is not active. The academy may still be in review, or the link may have changed."
                  : academy.error.message}
              </p>
              <div className="row" style={{ gap: 10, marginTop: 20 }}>
                <Button as={Link} to="/academies" variant="secondary">
                  Browse academies
                </Button>
                <Button as={Link} to="/" variant="ghost">
                  ZAVLEA home
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (data && data.available === false) {
    return (
      <div className="landing">
        <div className="landing-hero-wrap">
          <PublicNav />
          <div className="container-wide" style={{ padding: "70px 0 120px" }}>
            <div className="status-card" style={{ margin: "0 auto" }}>
              <span className="status-icon pending">
                <ShieldAlert />
              </span>
              <h1>This academy is taking a pause</h1>
              <p>{data.message || "This academy is not accepting visitors right now."}</p>
              <div className="status-actions">
                <Button as={Link} to="/academies">
                  Browse other academies
                </Button>
                <Button as={Link} to="/" variant="ghost">
                  ZAVLEA home
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="landing" style={brandVars(data.primaryColor)}>
      <div
        className="landing-hero-wrap"
        style={{
          background: `radial-gradient(ellipse at 74% 8%, ${data.primaryColor}55, transparent 48%), radial-gradient(ellipse at 12% 92%, rgba(23,184,144,.08), transparent 42%), #070b1e`,
        }}
      >
        <div className="landing-bg" aria-hidden="true">
          <div className="grid-lines" />
          <div className="noise" />
        </div>
        <PublicNav />
        <main className="container-wide" style={{ position: "relative", zIndex: 2, padding: "24px 0 80px" }}>
          <Link to="/academies" className="row tiny" style={{ color: "rgba(255,255,255,.55)", gap: 6, display: "inline-flex", marginBottom: 30 }}>
            <ArrowLeft size={14} /> All academies
          </Link>

          <div className="hero-grid" style={{ alignItems: "start" }}>
            <div>
              <div className="row" style={{ gap: 16, marginBottom: 22 }}>
                <AcademyMark academy={data} size={72} radius={20} />
                <div>
                  <span className="hero-eyebrow" style={{ marginBottom: 8 }}>
                    <span className="pill-dot">
                      <Sparkles />
                    </span>
                    Academy portal
                  </span>
                  <h1 style={{ fontSize: "clamp(2.1rem, 4vw, 3.4rem)", marginTop: 8 }}>{data.name}</h1>
                </div>
              </div>
              <p className="hero-sub" style={{ maxWidth: 600 }}>
                {data.tagline || "A dedicated learning space for this academy's students."}
              </p>
              {data.description ? (
                <p className="small" style={{ marginTop: 16, maxWidth: 600, color: "rgba(255,255,255,.5)", lineHeight: 1.75 }}>
                  {data.description}
                </p>
              ) : null}

              <div className="hero-actions">
                <Link to={`/a/${data.slug}/register`} className="btn btn-primary btn-lg">
                  Register as a student <ArrowRight size={17} />
                </Link>
                <Link to={`/a/${data.slug}/login`} className="btn btn-outline-light btn-lg">
                  {t("common.signIn")}
                </Link>
              </div>

              {data.subjects?.length ? (
                <div className="pill-row" style={{ marginTop: 26 }}>
                  {data.subjects.map((subject) => (
                    <span key={subject} className="badge badge-outline-light">
                      {subject}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="hero-visual" style={{ perspective: "none" }}>
              <div className="card card-pad" style={{ background: "rgba(255,255,255,.055)", borderColor: "rgba(255,255,255,.12)", color: "#fff" }}>
                <div className="row" style={{ gap: 10, marginBottom: 18 }}>
                  <span className="icon-tile" style={{ background: "rgba(255,255,255,.1)", color: "#fff" }}>
                    <GraduationCap />
                  </span>
                  <div>
                    <strong>Your learning home</strong>
                    <p className="tiny" style={{ color: "rgba(255,255,255,.45)" }}>
                      Approved students only
                    </p>
                  </div>
                </div>
                <div className="stack" style={{ gap: 12 }}>
                  {[
                    ["Courses for your exam cohort", "Only your exam and exam year"],
                    ["Grade-aware lessons", "Unlocked as your teacher approves"],
                    ["Payments with a clear history", "Slip upload and review notes"],
                  ].map(([title, sub]) => (
                    <div key={title} className="row" style={{ gap: 10, alignItems: "flex-start" }}>
                      <span className="check" style={{ marginTop: 2 }}>
                        <BookOpen size={13} />
                      </span>
                      <div>
                        <strong className="small">{title}</strong>
                        <p className="tiny" style={{ color: "rgba(255,255,255,.42)" }}>{sub}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="divider" style={{ borderColor: "rgba(255,255,255,.1)", margin: "20px 0" }} />

                <div className="stack" style={{ gap: 10 }}>
                  {data.contactPhone ? (
                    <a href={`tel:${data.contactPhone}`} className="row small" style={{ color: "rgba(255,255,255,.75)", gap: 8 }}>
                      <Phone size={15} /> {data.contactPhone}
                    </a>
                  ) : null}
                  {data.contactEmail ? (
                    <a href={`mailto:${data.contactEmail}`} className="row small" style={{ color: "rgba(255,255,255,.75)", gap: 8 }}>
                      <Mail size={15} /> {data.contactEmail}
                    </a>
                  ) : null}
                  {!data.contactPhone && !data.contactEmail ? (
                    <span className="tiny" style={{ color: "rgba(255,255,255,.4)" }}>
                      Contact details are provided after registration.
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      <section className="section" style={{ paddingTop: 56 }}>
        <div className="container-wide">
          <div className="section-head center">
            <span className="section-kicker" style={{ color: "#bcaaff" }}>How this portal works</span>
            <h2>Register, get approved, then learn.</h2>
            <p style={{ color: "rgba(255,255,255,.5)" }}>
              This academy reviews every student account. Nothing is auto-approved, and no payment
              unlocks lessons until the academy verifies it.
            </p>
          </div>
          <div className="steps">
            <article className="step">
              <h3>Create your account</h3>
              <p>Use the registration link above. A/L students need their identity number for the academy's records.</p>
            </article>
            <article className="step">
              <h3>Wait for approval</h3>
              <p>Your teacher checks your exam, grade and details. You can sign in to see the decision.</p>
            </article>
            <article className="step">
              <h3>Join a course</h3>
              <p>Request enrollment. For a paid course, upload the bank slip shown by the academy.</p>
            </article>
            <article className="step">
              <h3>Start learning</h3>
              <p>Once the payment and enrollment are approved, your lessons and recordings unlock.</p>
            </article>
          </div>

          <div className="center" style={{ marginTop: 44 }}>
            <Button as={Link} to={`/a/${data.slug}/register`} size="lg">
              Join {data.name} <ArrowRight size={17} />
            </Button>
            <p className="tiny" style={{ marginTop: 12, color: "rgba(255,255,255,.4)" }}>
              Already registered? <Link to={`/a/${data.slug}/login`} style={{ color: "#bcaaff" }}>Sign in</Link>
            </p>
          </div>
        </div>
      </section>

      <PublicFooter academy={data} />
    </div>
  );
}

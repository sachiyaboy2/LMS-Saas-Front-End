import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Building2, MapPin, Search, Sparkles } from "lucide-react";
import { PublicFooter, PublicNav } from "../../components/PublicLayout.jsx";
import { AcademyMark } from "../../components/Brand.jsx";
import { Button, TextInput } from "../../components/Primitives.jsx";
import { EmptyState, ErrorState, LoadingBlock } from "../../components/States.jsx";
import { api } from "../../lib/api.js";
import { useResource } from "../../lib/hooks.js";
import { useI18n } from "../../lib/i18n.jsx";

export default function AcademyDirectory() {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const academies = useResource(() => api.get("/public/academies"), []);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return academies.data || [];
    return (academies.data || []).filter(
      (academy) =>
        academy.name.toLowerCase().includes(term) ||
        academy.tagline?.toLowerCase().includes(term) ||
        academy.subjects?.some((subject) => subject.toLowerCase().includes(term)),
    );
  }, [academies.data, query]);

  return (
    <div className="landing">
      <div className="landing-hero-wrap" style={{ paddingBottom: 40 }}>
        <div className="landing-bg" aria-hidden="true">
          <div className="aurora" />
          <div className="grid-lines" />
        </div>
        <PublicNav />
        <main className="container-wide" style={{ position: "relative", zIndex: 2, paddingTop: 24 }}>
          <span className="hero-eyebrow">
            <span className="pill-dot">
              <Building2 />
            </span>
            ZAVLEA academy directory
          </span>
          <h1 style={{ fontSize: "clamp(2.4rem, 4.6vw, 4rem)", maxWidth: 780, marginTop: 22 }}>
            Find your academy, then sign in on <em>its</em> front door.
          </h1>
          <p className="hero-sub" style={{ maxWidth: 620 }}>
            Only approved academies with a live subscription appear here. Open an academy to see its
            registration link, subjects and contact details.
          </p>
          <div style={{ maxWidth: 440, marginTop: 26 }}>
            <div className="search-inline" style={{ background: "rgba(255,255,255,.08)", borderColor: "rgba(255,255,255,.16)" }}>
              <Search />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search academy or subject"
                aria-label="Search academies"
                style={{ color: "#fff" }}
              />
            </div>
          </div>
        </main>
      </div>

      <section className="section" style={{ paddingTop: 48 }}>
        <div className="container-wide">
          {academies.loading ? (
            <div className="stack">
              <LoadingBlock rows={4} />
            </div>
          ) : academies.error ? (
            <ErrorState error={academies.error} onRetry={academies.reload} />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={Building2}
              title={query ? t("common.noResults") : "No academies are listed yet"}
              message={
                query
                  ? t("common.tryDifferent")
                  : "Academies appear here after platform approval and subscription activation. If you are a teacher, you can apply now."
              }
              actionLabel="Create an academy"
              to="/register/teacher"
            />
          ) : (
            <div className="course-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
              {filtered.map((academy) => (
                <Link
                  key={academy.id}
                  to={`/a/${academy.slug}`}
                  className="card card-hover"
                  style={{ overflow: "hidden", display: "flex", flexDirection: "column" }}
                >
                  <div
                    style={{
                      height: 104,
                      background: `radial-gradient(circle at 82% 20%, ${academy.primaryColor}cc, transparent 46%), linear-gradient(130deg, #101736, #1c2550)`,
                      position: "relative",
                    }}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        position: "absolute",
                        right: -20,
                        bottom: -38,
                        width: 150,
                        height: 150,
                        borderRadius: "50%",
                        border: "26px solid rgba(255,255,255,.12)",
                      }}
                    />
                  </div>
                  <div style={{ padding: "0 18px 18px", marginTop: -26, position: "relative", flex: 1, display: "flex", flexDirection: "column" }}>
                    <AcademyMark academy={academy} size={52} />
                    <h3 style={{ marginTop: 10, fontSize: "1.05rem" }}>{academy.name}</h3>
                    <p className="small muted clamp-2" style={{ marginTop: 3, minHeight: 34 }}>
                      {academy.tagline || "Academy learning portal"}
                    </p>
                    {academy.subjects?.length ? (
                      <div className="pill-row" style={{ marginTop: 10 }}>
                        {academy.subjects.slice(0, 3).map((subject) => (
                          <span key={subject} className="badge badge-outline">
                            {subject}
                          </span>
                        ))}
                      </div>
                    ) : null}
                    <div className="row-between" style={{ marginTop: "auto", paddingTop: 16 }}>
                      <span className="tiny muted row" style={{ gap: 5 }}>
                        <MapPin size={13} /> Sri Lanka
                      </span>
                      <span className="link-btn">
                        Open <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className="card card-pad mt-5" style={{ marginTop: 32, display: "flex", flexWrap: "wrap", gap: 18, alignItems: "center", justifyContent: "space-between" }}>
            <div className="row" style={{ gap: 12 }}>
              <span className="icon-tile">
                <Sparkles />
              </span>
              <div>
                <strong>Own or teach at an academy?</strong>
                <p className="small muted" style={{ marginTop: 2 }}>
                  Apply to bring it onto ZAVLEA with its own brand, link and student portal.
                </p>
              </div>
            </div>
            <Button as={Link} to="/register/teacher" variant="secondary">
              Create an academy <ArrowRight size={15} />
            </Button>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}

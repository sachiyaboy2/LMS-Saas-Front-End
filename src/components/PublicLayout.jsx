import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ArrowRight, Menu, X } from "lucide-react";
import { Brand, LogoMark } from "./Brand.jsx";
import { Button } from "./Primitives.jsx";
import { LanguageToggle } from "./AppShell.jsx";
import { useI18n } from "../lib/i18n.jsx";

const publicLinks = [
  { to: "/#capabilities", label: "Platform" },
  { to: "/academies", label: "Academies" },
  { to: "/#pricing", label: "Pricing" },
  { to: "/#how", label: "How it works" },
  { to: "/#contact", label: "Contact" },
];

export function PublicNav({ minimal = false }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <header className="site-nav">
      <div className="container-wide site-nav-inner">
        <Brand light />
        {minimal ? null : (
          <nav
            className="nav-links desktop-only"
            aria-label="Public navigation"
          >
            {publicLinks.map((link) =>
              link.to.includes("#") ? (
                <a key={link.to} href={link.to}>
                  {link.label}
                </a>
              ) : (
                <NavLink key={link.to} to={link.to}>
                  {link.label}
                </NavLink>
              ),
            )}
          </nav>
        )}
        <div className="site-nav-right">
          <LanguageToggle dark />
          <Link to="/academies" className="nav-signin desktop-only">
            {t("auth.login.findAcademy")}
          </Link>
          <Link
            to="/login"
            className="btn btn-outline-light btn-sm desktop-only"
          >
            {t("common.signIn")}
          </Link>
          {minimal ? null : (
            <button
              type="button"
              className="icon-btn bare mobile-only"
              style={{ color: "#fff" }}
              onClick={() => setOpen((value) => !value)}
              aria-label={open ? t("common.close") : "Menu"}
              aria-expanded={open}
            >
              {open ? <X /> : <Menu />}
            </button>
          )}
        </div>
      </div>
      {open ? (
        <div className="container-wide" style={{ paddingTop: 16 }}>
          <div
            className="card"
            style={{
              background: "rgba(255,255,255,.06)",
              borderColor: "rgba(255,255,255,.12)",
              padding: 16,
            }}
          >
            <div className="stack" style={{ gap: 4 }}>
              {publicLinks.map((link) => (
                <a
                  key={link.to}
                  href={link.to}
                  style={{ color: "rgba(255,255,255,.78)", padding: "9px 6px" }}
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </a>
              ))}
              <Link
                to="/login"
                className="btn btn-white btn-sm"
                style={{ marginTop: 8 }}
                onClick={() => setOpen(false)}
              >
                {t("common.signIn")} <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}

export function PublicFooter({ academy }) {
  const { t } = useI18n();
  return (
    <footer className="site-footer">
      <div className="container-wide">
        <div className="footer-grid">
          <div className="footer-brand">
            <Brand light />
            <p>
              A private-branded learning platform for Sri Lankan tuition
              academies. Your academy leads, ZAVLEA provides the structure.
            </p>
            <div className="footer-lang">
              <LanguageToggle dark />
            </div>
          </div>
          <div className="footer-col">
            <h4>Platform</h4>
            <Link to="/#capabilities">Capabilities</Link>
            <Link to="/#roles">For every role</Link>
            <Link to="/academies">Find an academy</Link>
            <Link to="/#pricing">Pricing</Link>
          </div>
          <div className="footer-col">
            <h4>For teachers</h4>
            <Link to="/register/teacher">Create an academy</Link>
            <Link to="/login">Teacher sign in</Link>
            <Link to="/#how">How onboarding works</Link>
          </div>
          <div className="footer-col">
            <h4>{academy?.name || "Academy access"}</h4>
            {academy ? (
              <>
                <Link to={`/a/${academy.slug}`}>Academy home</Link>
                <Link to={`/a/${academy.slug}/login`}>
                  {t("common.signIn")}
                </Link>
                <Link to={`/a/${academy.slug}/register`}>
                  Student registration
                </Link>
              </>
            ) : (
              <>
                <Link to="/academies">Browse academies</Link>
                <Link to="/login">Student sign in</Link>
                <Link to="/register/teacher">List your academy</Link>
              </>
            )}
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 ZAVLEA · Built for Sri Lankan education</span>
          <span className="footer-note">
            <LogoMark size={16} muted /> Sessions secured · Asia/Colombo · LKR
          </span>
        </div>
      </div>
    </footer>
  );
}

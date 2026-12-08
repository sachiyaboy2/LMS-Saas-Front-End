import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Brand } from "./Brand.jsx";
import { LanguageToggle } from "./AppShell.jsx";
import { useI18n } from "../lib/i18n.jsx";

/**
 * Shared split layout for registration and account-recovery-style pages.
 * The aside stays branding-led; the form column stays calm and readable.
 */
export function AuthShell({ children, backTo = "/", backLabel, aside, wide = false }) {
  const { t } = useI18n();
  return (
    <div className="auth-page">
      <aside className="auth-aside" style={aside?.style}>
        <div className="auth-aside-top">
          <Brand light />
          <LanguageToggle dark />
        </div>
        <div className="auth-aside-body">{aside?.content || (
          <>
            <span className="eyebrow">ZAVLEA for Sri Lankan academies</span>
            <h2>
              Your academy. Your identity. <em>Your next level.</em>
            </h2>
            <p className="auth-lede">
              One private portal for courses, approvals, bank-slip payments and the people who keep
              your academy moving.
            </p>
          </>
        )}</div>
        <div className="auth-aside-foot">
          <span>© 2026 ZAVLEA</span>
          <span>LKR · Asia/Colombo</span>
        </div>
      </aside>
      <main className="auth-main">
        <div className="auth-main-top">
          <Link to={backTo} className="back-link">
            <ArrowLeft size={15} /> {backLabel || t("common.backHome")}
          </Link>
          <span className="mobile-brand">
            <Brand size={30} />
          </span>
        </div>
        <div className={`auth-form-wrap ${wide ? "wide" : ""}`}>{children}</div>
      </main>
    </div>
  );
}

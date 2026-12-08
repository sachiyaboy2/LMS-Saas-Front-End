import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  Clock3,
  LogOut,
  Mail,
  RefreshCw,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { useAuth } from "../context/AuthProvider.jsx";
import { useI18n } from "../lib/i18n.jsx";
import { date } from "../lib/format.js";
import { AcademyLockup, Brand } from "./Brand.jsx";
import { Button } from "./Primitives.jsx";
import { LanguageToggle } from "./AppShell.jsx";

/**
 * Full-page status wall for accounts that cannot use the portal yet.
 * It explains exactly why, never shows a fake empty dashboard, and lets the
 * person re-check their status after the academy or platform team acts.
 */
export function StatusWall({ kind, reason, details = [] }) {
  const { academy, user, refresh, logout } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [refreshing, setRefreshing] = useState(false);
  const [refreshed, setRefreshed] = useState(false);

  const copy = {
    pending: {
      icon: Clock3,
      tone: "pending",
      title: t("student.pending.title"),
      body: t("student.pending.body"),
    },
    rejected: {
      icon: XCircle,
      tone: "rejected",
      title: t("student.rejected.title"),
      body: t("student.rejected.body"),
    },
    expired: {
      icon: ShieldAlert,
      tone: "expired",
      title: t("student.expired.title"),
      body: t("student.expired.body"),
    },
    academyReview: {
      icon: Clock3,
      tone: "pending",
      title: t("academy.review.title"),
      body: t("academy.review.body"),
    },
    academyRejected: {
      icon: XCircle,
      tone: "rejected",
      title: t("academy.rejected.title"),
      body: t("academy.rejected.body"),
    },
    academySuspended: {
      icon: ShieldAlert,
      tone: "expired",
      title: t("academy.suspended.title"),
      body: t("academy.suspended.body"),
    },
    subscription: {
      icon: ShieldAlert,
      tone: "expired",
      title: t("academy.subscription.title"),
      body: t("academy.subscription.contact"),
    },
  }[kind] || {
    icon: ShieldAlert,
    tone: "expired",
    title: t("common.somethingWrong"),
    body: "",
  };

  const Icon = copy.icon;

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
    setRefreshed(true);
    window.setTimeout(() => setRefreshed(false), 2500);
  };

  const onLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="status-page" style={academy?.primaryColor ? { "--accent": academy.primaryColor } : undefined}>
      <div className="status-aurora" aria-hidden="true" />
      <header className="status-top">
        <Brand light />
        <LanguageToggle dark />
      </header>
      <main className="status-card">
        <div className="status-academy">
          {academy ? <AcademyLockup academy={academy} size={48} subtitle={t("app.platform")} /> : null}
        </div>
        <span className={`status-icon ${copy.tone}`}>
          <Icon />
        </span>
        <h1>{copy.title}</h1>
        <p>{copy.body}</p>

        {reason ? (
          <div className="status-reason">
            <strong>{t("status.reason")}</strong>
            <span>{reason}</span>
          </div>
        ) : null}

        {details.length ? (
          <dl className="status-details">
            {details.map((row) => (
              <div key={row.label}>
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}

        <div className="status-actions">
          <Button onClick={onRefresh} loading={refreshing} icon={RefreshCw}>
            {refreshed ? t("common.updated") : t("status.refresh")}
          </Button>
          {academy?.contactEmail ? (
            <Button as="a" href={`mailto:${academy.contactEmail}`} variant="secondary" icon={Mail}>
              {t("status.contactOwner")}
            </Button>
          ) : null}
          {user?.role === "student" && (
            <Button as={Link} to="/student/academies" variant="secondary">{t("nav.myAcademies")}</Button>
          )}
          {user?.role === "owner" && (kind === "academyReview" || kind === "academyRejected") && (
            <Button as={Link} to="/teacher/application" variant="secondary">Open academy application</Button>
          )}
          <Button variant="ghost" onClick={onLogout} icon={LogOut}>
            {t("common.signOut")}
          </Button>
        </div>

        <div className="status-foot">
          <CheckCircle2 size={14} />
          <span>{date(new Date())}</span>
          <span aria-hidden="true">·</span>
          <span>Your account and payment history stay safe.</span>
        </div>
      </main>
    </div>
  );
}

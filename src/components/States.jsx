import { AlertCircle, ArrowRight, Inbox, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import { useI18n } from "../lib/i18n.jsx";
import { Button } from "./Primitives.jsx";

export function Spinner() {
  return <span className="spinner" aria-label="Loading" />;
}

export function LoadingBlock({ label, rows = 3 }) {
  const { t } = useI18n();
  return (
    <div className="card card-pad" role="status" aria-live="polite" aria-label={label || t("common.loading")}>
      <div className="skeleton title" style={{ marginBottom: 18 }} />
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="row" style={{ marginBottom: 14 }}>
          <div className="skeleton circle" style={{ width: 42, height: 42, flex: "none" }} />
          <div className="grow">
            <div className="skeleton" style={{ height: 12, width: "44%" }} />
            <div className="skeleton" style={{ height: 10, width: "68%", marginTop: 8 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function CardsSkeleton({ count = 4 }) {
  return (
    <div className="stat-grid" aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="card card-pad">
          <div className="skeleton circle" style={{ width: 42, height: 42 }} />
          <div className="skeleton title" style={{ width: "45%", marginTop: 18 }} />
          <div className="skeleton" style={{ width: "65%", height: 26, marginTop: 10 }} />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, message, action, actionLabel, to }) {
  return (
    <div className="empty">
      <span className="empty-icon">
        <Icon />
      </span>
      <h3>{title}</h3>
      {message ? <p>{message}</p> : null}
      {(to || action) && actionLabel ? (
        to ? (
          <Link to={to} className="btn btn-primary btn-sm">
            {actionLabel}
            <ArrowRight size={15} />
          </Link>
        ) : (
          <Button size="sm" onClick={action}>
            {actionLabel}
          </Button>
        )
      ) : null}
    </div>
  );
}

const friendlyCodes = {
  ACADEMY_SUBSCRIPTION_EXPIRED: "error.ACADEMY_SUBSCRIPTION_EXPIRED",
  ACADEMY_SUSPENDED: "error.ACADEMY_SUSPENDED",
  STUDENT_APPROVAL_PENDING: "error.STUDENT_APPROVAL_PENDING",
  STUDENT_ACCESS_EXPIRED: "error.STUDENT_ACCESS_EXPIRED",
  PROFILE_INCOMPLETE: "error.PROFILE_INCOMPLETE",
  COHORT_MISMATCH: "error.COHORT_MISMATCH",
  ENROLLMENT_PENDING: "error.ENROLLMENT_PENDING",
  GRADE_LOCKED: "error.GRADE_LOCKED",
  SLUG_ALREADY_EXISTS: "error.SLUG_ALREADY_EXISTS",
  STORAGE_NOT_CONFIGURED: "error.STORAGE_NOT_CONFIGURED",
  PAYMENT_REQUIRED: "error.PAYMENT_REQUIRED",
  NOT_READY: "error.NOT_READY",
};

export function ErrorState({ error, onRetry, compact = false }) {
  const { t } = useI18n();
  const key = friendlyCodes[error?.code];
  const message = key ? t(key) : error?.message || t("common.somethingWrong");
  return (
    <div className="error-state" role="alert" style={compact ? { padding: "14px 16px" } : undefined}>
      <span className="icon-tile">
        <AlertCircle />
      </span>
      <div className="grow">
        <strong>{t("common.somethingWrong")}</strong>
        <span>{message}</span>
      </div>
      {onRetry ? (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
          <RefreshCw size={14} />
          {t("common.retry")}
        </button>
      ) : null}
    </div>
  );
}

export function Notice({ tone = "info", icon: Icon = AlertCircle, children }) {
  return (
    <div className={`notice ${tone === "info" ? "" : tone}`}>
      {Icon ? <Icon /> : null}
      <div>{children}</div>
    </div>
  );
}

export function StatCard({ icon, label, value, hint, tone = "", to, loading = false }) {
  const content = (
    <>
      <div className="stat-top">
        <span className={`icon-tile ${tone}`}>{icon}</span>
        {to ? (
          <span className="stat-arrow" aria-hidden="true">
            <ArrowRight size={16} />
          </span>
        ) : null}
      </div>
      <div className="stat-value">{loading ? <span className="skeleton" style={{ width: 48, height: 30, display: "inline-block" }} /> : value}</div>
      <div className="stat-label">{label}</div>
      {hint ? <div className="stat-hint">{hint}</div> : null}
    </>
  );
  if (to) {
    return (
      <Link to={to} className="stat-card card card-hover">
        {content}
      </Link>
    );
  }
  return <div className="stat-card card">{content}</div>;
}

export function HealthBanner({ error, onRetry }) {
  const { t } = useI18n();
  return (
    <div className="health-banner">
      <span className="pulse-dot" />
      <div className="grow">
        <strong>{t("common.loading")}</strong>
        <p>{error?.message || t("error.NOT_READY")}</p>
      </div>
      {onRetry ? (
        <Button size="sm" variant="secondary" onClick={onRetry}>
          {t("common.retry")}
        </Button>
      ) : null}
    </div>
  );
}

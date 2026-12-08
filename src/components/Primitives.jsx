import { forwardRef, useId, useState } from "react";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { statusKey, useI18n } from "../lib/i18n.jsx";

/* Button ----------------------------------------------------------------- */
export function Button({
  children,
  variant = "primary",
  size,
  loading = false,
  icon: Icon,
  iconRight: IconRight,
  className = "",
  as: Component = "button",
  ...props
}) {
  const classes = [
    "btn",
    `btn-${variant}`,
    size === "lg" ? "btn-lg" : size === "sm" ? "btn-sm" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Component className={classes} aria-busy={loading || undefined} {...props}>
      {loading ? <span className="btn-spinner" aria-hidden="true" /> : Icon ? <Icon /> : null}
      {children}
      {IconRight && !loading ? <IconRight /> : null}
    </Component>
  );
}

/* Badge ------------------------------------------------------------------ */
const statusTones = {
  approved: "success",
  active: "success",
  published: "success",
  paid: "success",
  available: "success",
  pending: "warning",
  submitted: "warning",
  under_review: "warning",
  draft: "outline",
  none: "outline",
  rejected: "danger",
  suspended: "danger",
  expired: "danger",
  disabled: "danger",
  archived: "outline",
  locked: "outline",
  unavailable: "danger",
};

export function StatusBadge({ status, label, tone, className = "", dot = true }) {
  const { t } = useI18n();
  const resolvedTone = tone || statusTones[status] || "outline";
  return (
    <span className={`badge badge-${resolvedTone} ${className}`}>
      {dot ? <span className="badge-dot" /> : null}
      {label || t(statusKey(status))}
    </span>
  );
}

export function Badge({ children, tone = "outline", className = "", icon: Icon }) {
  return (
    <span className={`badge badge-${tone} ${className}`}>
      {Icon ? <Icon /> : null}
      {children}
    </span>
  );
}

/* Avatars ---------------------------------------------------------------- */
export function Avatar({ name = "", src, size = "md", className = "" }) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
  const sizeClass = size === "sm" ? "sm" : size === "lg" ? "lg" : size === "xl" ? "xl" : "";
  return (
    <span className={`avatar ${sizeClass} ${className}`} title={name}>
      {src ? <img src={src} alt="" /> : initials || "?"}
    </span>
  );
}

/* Form field ------------------------------------------------------------- */
export function Field({ label, htmlFor, hint, error, required, children, className = "" }) {
  return (
    <div className={`field ${className}`}>
      {label ? (
        <label htmlFor={htmlFor}>
          {label}
          {required ? <span className="req">*</span> : null}
        </label>
      ) : null}
      {children}
      {error ? (
        <span className="field-error" role="alert">
          <AlertCircle />
          {error}
        </span>
      ) : hint ? (
        <span className="field-hint">{hint}</span>
      ) : null}
    </div>
  );
}

export function TextInput({ label, hint, error, required, id, className = "", icon: Icon, ...props }) {
  const generated = useId();
  const inputId = id || generated;
  const input = (
    <input
      id={inputId}
      className="input"
      aria-invalid={error ? "true" : undefined}
      required={required}
      {...props}
    />
  );
  return (
    <Field label={label} htmlFor={inputId} hint={hint} error={error} required={required} className={className}>
      {Icon ? (
        <div className="input-icon">
          <Icon />
          {input}
        </div>
      ) : (
        input
      )}
    </Field>
  );
}

export function TextArea({ label, hint, error, required, id, className = "", ...props }) {
  const generated = useId();
  const inputId = id || generated;
  return (
    <Field label={label} htmlFor={inputId} hint={hint} error={error} required={required} className={className}>
      <textarea
        id={inputId}
        className="textarea"
        aria-invalid={error ? "true" : undefined}
        required={required}
        {...props}
      />
    </Field>
  );
}

export function Select({ label, hint, error, required, id, children, className = "", ...props }) {
  const generated = useId();
  const inputId = id || generated;
  return (
    <Field label={label} htmlFor={inputId} hint={hint} error={error} required={required} className={className}>
      <select
        id={inputId}
        className="select"
        aria-invalid={error ? "true" : undefined}
        required={required}
        {...props}
      >
        {children}
      </select>
    </Field>
  );
}

export const PasswordInput = forwardRef(function PasswordInput(
  { label, hint, error, required, id, className = "", ...props },
  ref,
) {
  const generated = useId();
  const inputId = id || generated;
  const [visible, setVisible] = useState(false);
  return (
    <Field label={label} htmlFor={inputId} hint={hint} error={error} required={required} className={className}>
      <div className="input-affix">
        <input
          ref={ref}
          id={inputId}
          type={visible ? "text" : "password"}
          className="input"
          aria-invalid={error ? "true" : undefined}
          required={required}
          {...props}
        />
        <button
          type="button"
          className="affix-btn"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? "Hide password" : "Show password"}
          tabIndex={-1}
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
    </Field>
  );
});

/* Layout bits ------------------------------------------------------------ */
export function PageHeader({ eyebrow, title, subtitle, actions, children }) {
  return (
    <div className="page-header">
      <div className="page-header-copy">
        {eyebrow ? <div className="eyebrow">{eyebrow}</div> : null}
        <h1 className="h1">{title}</h1>
        {subtitle ? <p className="page-subtitle">{subtitle}</p> : null}
        {children}
      </div>
      {actions ? <div className="page-header-actions">{actions}</div> : null}
    </div>
  );
}

export function SectionHeader({ title, subtitle, action, className = "" }) {
  return (
    <div className={`row-between section-header ${className}`}>
      <div>
        <h2 className="section-title">{title}</h2>
        {subtitle ? <p className="section-sub">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function IconTile({ icon: Icon, tone = "", size = "" }) {
  return (
    <span className={`icon-tile ${tone} ${size}`}>
      <Icon />
    </span>
  );
}

export function Divider() {
  return <hr className="divider" />;
}

export function ProgressRing({ value = 0, size = 64, stroke = 6, children }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, value)) / 100) * circumference;
  return (
    <span className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--ink-100)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset .8s var(--ease-out)" }}
        />
      </svg>
      {children ? <span className="ring-label">{children}</span> : null}
    </span>
  );
}

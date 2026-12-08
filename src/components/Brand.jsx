import { Link } from "react-router-dom";

/**
 * ZAVLEA mark: a geometric Z inside a rounded gradient tile.
 * The academy mark uses the academy's own initial/logo so the academy leads.
 */
export function LogoMark({ size = 36, muted = false }) {
  return (
    <span
      className="logo-mark"
      style={{ width: size, height: size, opacity: muted ? 0.75 : 1 }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" width={size * 0.58} height={size * 0.58} fill="none">
        <path
          d="M17 17h30L21 47h30"
          stroke="currentColor"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function Wordmark({ size = 20, muted = false, light = false }) {
  return (
    <span
      className="wordmark"
      style={{
        fontSize: size,
        color: light ? "#fff" : "var(--ink-950)",
        opacity: muted ? 0.7 : 1,
      }}
    >
      ZAVLEA
    </span>
  );
}

export function Brand({ light = false, size = 36, showWordmark = true, link = "/" }) {
  return (
    <Link to={link} className="brand" aria-label="ZAVLEA home">
      <LogoMark size={size} />
      {showWordmark ? <Wordmark size={size * 0.58} light={light} /> : null}
    </Link>
  );
}

/** Academy identity: logo image when present, otherwise a strong monogram. */
export function AcademyMark({ academy, size = 40, radius }) {
  const name = academy?.name || "Academy";
  const initial = name.trim().charAt(0).toUpperCase();
  const style = {
    width: size,
    height: size,
    borderRadius: radius ?? Math.round(size * 0.3),
    background: academy?.primaryColor || "var(--accent)",
    color: "#fff",
    fontSize: size * 0.42,
  };
  if (academy?.logoUrl) {
    return (
      <img
        src={academy.logoUrl}
        alt=""
        className="academy-mark-img"
        style={style}
        loading="lazy"
      />
    );
  }
  return (
    <span className="academy-mark" style={style} aria-hidden="true">
      {initial}
    </span>
  );
}

export function AcademyLockup({ academy, size = 36, subtitle = "Academy", light = false }) {
  return (
    <div className="academy-lockup">
      <AcademyMark academy={academy} size={size} />
      <div className="academy-lockup-text">
        <span className="academy-lockup-name" style={{ color: light ? "#fff" : undefined }}>
          {academy?.name || "Your academy"}
        </span>
        <span className="academy-lockup-sub">{subtitle}</span>
      </div>
    </div>
  );
}

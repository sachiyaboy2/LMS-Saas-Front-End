/** Formatting helpers shared by the portals. */

export function money(amount, currency = "LKR") {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) return "—";
  return new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

export function date(value, options = {}) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-LK", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...options,
  }).format(d);
}

export function dateTime(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-LK", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

export function relative(value) {
  if (!value) return "—";
  const delta = Date.now() - new Date(value).getTime();
  const minutes = Math.round(delta / 60000);
  if (Math.abs(minutes) < 60) return minutes <= 1 ? "Just now" : `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (Math.abs(days) < 7) return `${days}d ago`;
  return date(value);
}

export function initials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function daysUntil(value) {
  if (!value) return null;
  return Math.ceil((new Date(value).getTime() - Date.now()) / 86400000);
}

export function greetingKey(dateNow = new Date()) {
  const hour = dateNow.getHours();
  if (hour < 12) return "greeting.morning";
  if (hour < 17) return "greeting.afternoon";
  return "greeting.evening";
}

export function examLabel(exam) {
  if (exam === "AL") return "A/L";
  if (exam === "OL") return "O/L";
  return exam || "—";
}

export function categoryLabel(category) {
  return (
    {
      theory: "Theory",
      revision: "Revision",
      paper: "Paper discussion",
      practical: "Practical",
    }[category] || category
  );
}

export function percent(value, total) {
  if (!total) return 0;
  return Math.min(100, Math.round((value / total) * 100));
}

/** Derive a readable tone from a course so covers stay stable. */
export function coverTone(course) {
  if (course?.coverTone) return course.coverTone;
  const tones = ["violet", "ocean", "sunset", "forest", "rose", "slate"];
  const key = String(course?.title || course?.id || "z");
  let sum = 0;
  for (let i = 0; i < key.length; i += 1) sum += key.charCodeAt(i);
  return tones[sum % tones.length];
}

export function hexToRgb(hex) {
  const clean = String(hex || "").replace("#", "");
  if (clean.length !== 6) return null;
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function mix(hex, target, weight) {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  const mixChannel = (channel) => Math.round(channel * (1 - weight) + target * weight);
  return `#${[mixChannel(rgb.r), mixChannel(rgb.g), mixChannel(rgb.b)]
    .map((n) => n.toString(16).padStart(2, "0"))
    .join("")}`;
}

/** Returns CSS variables for an academy's brand colour. */
export function brandVars(color) {
  if (!color) return {};
  return {
    "--accent": color,
    "--accent-deep": mix(color, 0, 0.28),
    "--accent-soft": mix(color, 255, 0.9),
  };
}

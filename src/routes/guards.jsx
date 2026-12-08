import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { RefreshCw, WifiOff } from "lucide-react";
import { useAuth } from "../context/AuthProvider.jsx";
import { useI18n } from "../lib/i18n.jsx";
import { StatusWall } from "../components/StatusWall.jsx";
import { Brand, LogoMark } from "../components/Brand.jsx";
import { Button } from "../components/Primitives.jsx";
import { date } from "../lib/format.js";

export function homeFor(role) {
  if (role === "student") return "/student";
  if (role === "superadmin") return "/admin";
  if (role === "assistant") return "/teacher/courses";
  return "/teacher";
}

export function Splash({ label = "Connecting to your academy…" }) {
  return (
    <div className="boot-screen">
      <div className="boot-orb" aria-hidden="true" />
      <Link to="/" className="boot-brand">
        <LogoMark size={52} />
        <span>ZAVLEA</span>
      </Link>
      <div className="boot-loader">
        <span className="spinner" />
        <span>{label}</span>
      </div>
    </div>
  );
}

function BootError({ error, onRetry }) {
  const { t } = useI18n();
  return (
    <div className="boot-screen">
      <Brand light={false} />
      <div className="boot-error card">
        <span className="icon-tile red">
          <WifiOff />
        </span>
        <h1>{t("error.NOT_READY")}</h1>
        <p>
          {error?.message || t("common.networkError")}
        </p>
        <Button onClick={onRetry} icon={RefreshCw}>
          {t("common.retry")}
        </Button>
        <Link to="/" className="link-btn">
          {t("common.backHome")}
        </Link>
      </div>
    </div>
  );
}

export function Protected({ roles }) {
  const { status, user, bootError, refresh } = useAuth();
  const { t, lang } = useI18n();
  const location = useLocation();

  if (status === "loading")
    return <Splash label={lang === "si" ? "ඔබේ ඇකඩමියට සම්බන්ධ වෙමින්…" : "Connecting to your academy…"} />;
  if (status === "error") return <BootError error={bootError} onRetry={refresh} />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />;
  return <Outlet />;
}

/** Student gate: approval, access expiry and academy availability. */
export function StudentGate() {
  const { user, academy, subscription } = useAuth();
  const { t } = useI18n();
  const student = user?.student;

  if (academy?.applicationStatus === "pending") {
    return <StatusWall kind="academyReview" />;
  }
  if (academy?.applicationStatus === "rejected") {
    return <StatusWall kind="academyRejected" reason={academy?.rejectionReason} />;
  }
  if (academy?.suspended) {
    return <StatusWall kind="academySuspended" reason={academy?.suspensionReason} />;
  }
  if (academy && academy.subscriptionActive === false) {
    return <StatusWall kind="subscription" details={subscriptionDetails(subscription, t)} />;
  }
  if (!student || student.approvalStatus === "pending") {
    return (
      <StatusWall
        kind="pending"
        details={
          student
            ? [
                { label: t("exam"), value: student.exam === "AL" ? "A/L" : "O/L" },
                { label: t("examYear"), value: student.examYear || "—" },
                { label: t("common.phone"), value: student.phone || "—" },
              ]
            : []
        }
      />
    );
  }
  if (student.approvalStatus === "rejected") {
    return <StatusWall kind="rejected" reason={student.rejectionReason} />;
  }
  if (student.accessExpiresAt && new Date(student.accessExpiresAt).getTime() <= Date.now()) {
    return (
      <StatusWall
        kind="expired"
        details={[
          { label: t("status.accessEnds"), value: date(student.accessExpiresAt) },
          { label: t("grade"), value: student.grade || "—" },
        ]}
      />
    );
  }
  return <Outlet />;
}

function subscriptionDetails(subscription, t) {
  if (!subscription) return [];
  return [
    { label: t("status.subscription"), value: subscription.status || "—" },
    { label: t("teacher.subscription.expires"), value: date(subscription.expiresAt) },
    { label: t("teacher.subscription.plan"), value: subscription.planName || "—" },
  ];
}

/** Owner/assistant gate: application and subscription readiness. */
export function TeacherGate() {
  const { user, academy, subscription } = useAuth();
  const { t } = useI18n();

  if (academy?.applicationStatus === "pending") return <StatusWall kind="academyReview" />;
  if (academy?.applicationStatus === "rejected") {
    return <StatusWall kind="academyRejected" reason={academy?.rejectionReason} />;
  }
  if (academy?.suspended) return <StatusWall kind="academySuspended" reason={academy?.suspensionReason} />;
  if (academy && academy.subscriptionActive === false) {
    return <StatusWall kind="subscription" details={subscriptionDetails(subscription, t)} />;
  }
  return <Outlet />;
}

export function RoleHome() {
  const { user } = useAuth();
  return <Navigate to={user ? homeFor(user.role) : "/login"} replace />;
}

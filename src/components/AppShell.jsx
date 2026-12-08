import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  BookOpen,
  Building2,
  ChevronRight,
  ClipboardCheck,
  CreditCard,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  ReceiptText,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  UserRound,
  Wallet,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthProvider.jsx";
import { useI18n } from "../lib/i18n.jsx";
import { brandVars } from "../lib/format.js";
import { AcademyLockup, LogoMark } from "./Brand.jsx";
import { Avatar } from "./Primitives.jsx";

const studentNav = [
  { section: "nav.main", items: [{ to: "/student", label: "nav.overview", icon: LayoutDashboard, end: true }] },
  {
    section: "nav.teaching",
    items: [
      { to: "/student/browse", label: "nav.browse", icon: BookOpen },
      { to: "/student/learning", label: "nav.learning", icon: GraduationCap },
      { to: "/student/payments", label: "nav.payments", icon: ReceiptText },
    ],
  },
  {
    section: "nav.academy",
    items: [
      { to: "/student/academies", label: "nav.myAcademies", icon: Building2 },
      { to: "/student/profile", label: "nav.profile", icon: UserRound },
      { to: "/student/help", label: "nav.help", icon: HelpCircle },
    ],
  },
];

const teacherNav = [
  { section: "nav.main", items: [{ to: "/teacher", label: "nav.overview", icon: LayoutDashboard, end: true }] },
  {
    section: "nav.teaching",
    items: [
      { to: "/teacher/courses", label: "nav.courses", icon: BookOpen },
      { to: "/teacher/students", label: "nav.students", icon: Users },
      { to: "/teacher/access-requests", label: "nav.accessRequests", icon: ClipboardCheck },
      { to: "/teacher/enrollments", label: "nav.reviews", icon: ReceiptText },
      { to: "/teacher/assistants", label: "nav.assistants", icon: UserRound },
    ],
  },
  {
    section: "nav.academy",
    items: [
      { to: "/teacher/branding", label: "nav.branding", icon: Sparkles },
      { to: "/teacher/subscription", label: "nav.subscription", icon: Wallet },
      { to: "/teacher/settings", label: "nav.account", icon: Settings },
    ],
  },
];

const assistantNav = [
  {
    section: "nav.teaching",
    items: [
      { to: "/teacher/courses", label: "nav.courses", icon: BookOpen },
      { to: "/teacher/students", label: "nav.students", icon: Users },
      { to: "/teacher/access-requests", label: "nav.accessRequests", icon: ClipboardCheck },
      { to: "/teacher/settings", label: "nav.account", icon: Settings },
    ],
  },
];

const adminNav = [
  { section: "nav.main", items: [{ to: "/admin", label: "nav.overview", icon: LayoutDashboard, end: true }] },
  {
    section: "nav.platform",
    items: [
      { to: "/admin/applications", label: "nav.applications", icon: ClipboardCheck },
      { to: "/admin/academies", label: "nav.academies", icon: Building2 },
      { to: "/admin/plans", label: "nav.plans", icon: CreditCard },
      { to: "/admin/audit", label: "nav.audit", icon: ShieldCheck },
    ],
  },
  {
    section: "nav.academy",
    items: [{ to: "/admin/settings", label: "nav.account", icon: Settings }],
  },
];

const studentMobile = [
  { to: "/student", label: "nav.overview", icon: LayoutDashboard, end: true },
  { to: "/student/browse", label: "nav.browse", icon: BookOpen },
  { to: "/student/learning", label: "nav.learning", icon: GraduationCap },
  { to: "/student/payments", label: "nav.payments", icon: ReceiptText },
  { to: "/student/profile", label: "nav.profile", icon: UserRound },
];

function navFor(role) {
  if (role === "student") return studentNav;
  if (role === "assistant") return assistantNav;
  if (role === "superadmin") return adminNav;
  return teacherNav;
}

export function LanguageToggle({ dark = false }) {
  const { lang, setLang } = useI18n();
  return (
    <div className={`lang-toggle ${dark ? "dark" : ""}`} role="group" aria-label="Language">
      <button type="button" className={lang === "en" ? "active" : ""} onClick={() => setLang("en")}>
        EN
      </button>
      <button type="button" className={lang === "si" ? "active" : ""} onClick={() => setLang("si")}>
        සිං
      </button>
    </div>
  );
}

export function AppShell() {
  const { user, academy, logout } = useAuth();
  const { t } = useI18n();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const nav = navFor(user?.role);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const onLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const roleLabel =
    user?.role === "student"
      ? t("nav.studentPortal")
      : user?.role === "superadmin"
        ? t("nav.adminPortal")
        : user?.role === "assistant"
          ? t("role.assistant")
          : t("nav.teacherPortal");

  return (
    <div className="shell" style={brandVars(academy?.primaryColor)}>
      <button
        type="button"
        className={`sidebar-backdrop ${open ? "show" : ""}`}
        aria-label={t("common.close")}
        onClick={() => setOpen(false)}
        tabIndex={open ? 0 : -1}
      />

      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="sidebar-glow" aria-hidden="true" />
        <div className="sidebar-head">
          <div className="sidebar-academy">
            <AcademyLockup academy={academy} size={42} subtitle={roleLabel} light />
          </div>
          <button type="button" className="sidebar-close" onClick={() => setOpen(false)} aria-label={t("common.close")}>
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {nav.map((group) => (
            <div key={group.section} className="nav-group">
              <div className="nav-section">{t(group.section)}</div>
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
                  >
                    <Icon />
                    <span>{t(item.label)}</span>
                    <ChevronRight className="nav-chevron" size={15} />
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-foot">
          <div className="sidebar-user">
            <Avatar name={user?.name} size="sm" />
            <div className="sidebar-user-text">
              <span className="sidebar-user-name">{user?.name}</span>
              <span className="sidebar-user-role">{t(`role.${user?.role}`)}</span>
            </div>
            <button type="button" className="sidebar-logout tip" data-tip={t("common.signOut")} onClick={onLogout} aria-label={t("common.signOut")}>
              <LogOut size={17} />
            </button>
          </div>
          <div className="platform-credit">
            <LogoMark size={18} muted />
            <span>Powered by ZAVLEA</span>
          </div>
        </div>
      </aside>

      <div className="shell-main">
        <header className="topbar">
          <div className="topbar-left">
            <button type="button" className="icon-btn bare topbar-menu" onClick={() => setOpen(true)} aria-expanded={open} aria-label={t("common.open")}>
              <Menu />
            </button>
            <div className="topbar-crumb">
              <span className="topbar-portal">{roleLabel}</span>
              <ChevronRight size={13} />
              <span className="topbar-page">{t(pageLabelFor(location.pathname))}</span>
            </div>
          </div>
          <div className="topbar-right">
            {user?.role === "student" ? (
              <Link className="icon-btn bare tip" to="/student/academies" aria-label={t("nav.myAcademies")} data-tip={t("nav.myAcademies")}>
                <Building2 size={19} />
              </Link>
            ) : null}
            <LanguageToggle />
            {user?.role === "student" ? (
              <Link to="/student/help" className="icon-btn bare tip desktop-only" data-tip={t("common.help")} aria-label={t("common.help")}>
                <HelpCircle size={19} />
              </Link>
            ) : null}
            <div className="topbar-user">
              <Avatar name={user?.name} size="sm" />
              <div className="topbar-user-text desktop-only">
                <span>{user?.name}</span>
                <small>{t(`role.${user?.role}`)}</small>
              </div>
            </div>
          </div>
        </header>

        <main className="page">
          <Outlet key={academy?.id || user?.id} />
        </main>
      </div>

      {user?.role === "student" ? (
        <nav className="mobile-nav" aria-label="Student navigation">
          {studentMobile.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => (isActive ? "active" : "")}>
                <Icon />
                <span>{t(item.label)}</span>
              </NavLink>
            );
          })}
        </nav>
      ) : null}
    </div>
  );
}

function pageLabelFor(pathname) {
  if (pathname === "/student") return "nav.overview";
  if (pathname.startsWith("/student/browse")) return "nav.browse";
  if (pathname.startsWith("/student/learning")) return "nav.learning";
  if (pathname.startsWith("/student/payments")) return "nav.payments";
  if (pathname.startsWith("/student/profile")) return "nav.profile";
  if (pathname.startsWith("/student/academies")) return "nav.myAcademies";
  if (pathname.startsWith("/student/help")) return "nav.help";
  if (pathname === "/teacher") return "nav.overview";
  if (pathname.startsWith("/teacher/courses")) return "nav.courses";
  if (pathname.startsWith("/teacher/students")) return "nav.students";
  if (pathname.startsWith("/teacher/access-requests")) return "nav.accessRequests";
  if (pathname.startsWith("/teacher/enrollments")) return "nav.reviews";
  if (pathname.startsWith("/teacher/assistants")) return "nav.assistants";
  if (pathname.startsWith("/teacher/branding")) return "nav.branding";
  if (pathname.startsWith("/teacher/subscription")) return "nav.subscription";
  if (pathname.startsWith("/teacher/settings")) return "nav.account";
  if (pathname === "/admin") return "nav.overview";
  if (pathname.startsWith("/admin/applications")) return "nav.applications";
  if (pathname.startsWith("/admin/academies")) return "nav.academies";
  if (pathname.startsWith("/admin/plans")) return "nav.plans";
  if (pathname.startsWith("/admin/audit")) return "nav.audit";
  if (pathname.startsWith("/admin/settings")) return "nav.account";
  return "nav.overview";
}


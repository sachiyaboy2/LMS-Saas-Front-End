import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";
import { Brand } from "../../components/Brand.jsx";
import { Button } from "../../components/Primitives.jsx";
import { LanguageToggle } from "../../components/AppShell.jsx";
import { useAuth } from "../../context/AuthProvider.jsx";
import { homeFor } from "../../routes/guards.jsx";
import { useI18n } from "../../lib/i18n.jsx";

export default function NotFound() {
  const { user } = useAuth();
  const { t } = useI18n();

  return (
    <div className="status-page">
      <div className="status-aurora" aria-hidden="true" />
      <header className="status-top">
        <Brand light />
        <LanguageToggle dark />
      </header>
      <main className="status-card">
        <span className="status-icon pending">
          <Compass />
        </span>
        <span className="eyebrow">404</span>
        <h1>{t("common.notFound")}</h1>
        <p>
          The address may have changed, or the link may belong to another academy. Nothing private
          is exposed by a wrong URL.
        </p>
        <div className="status-actions">
          <Button as={Link} to={user ? homeFor(user.role) : "/"}>
            {user ? t("common.goHome") : t("common.backHome")}
          </Button>
          <Button as={Link} to="/academies" variant="secondary" icon={ArrowLeft}>
            {t("auth.login.findAcademy")}
          </Button>
        </div>
      </main>
    </div>
  );
}

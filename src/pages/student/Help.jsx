import { Button, PageHeader } from "../../components/Primitives.jsx";
import { Link } from "react-router-dom";
import { ArrowLeft, Mail, Phone, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthProvider.jsx";
import { useI18n } from "../../lib/i18n.jsx";

export default function StudentHelp() {
  const { user, academy } = useAuth();
  const { t } = useI18n();

  return (
    <div className="stack" style={{ gap: 24 }}>
      <PageHeader
        title={t("student.help.title")}
        subtitle={t("student.help.subtitle")}
      />
      <div style={{ maxWidth: 600 }}>
        <p>
          {t("student.help.academy")}: {academy?.name || "—"}
        </p>
        <p>{t("student.help.platform")}: Platform support</p>

        <div
          className="contact-grid"
          style={{
            display: "grid",
            gap: 16,
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          }}
        >
          <div>
            <strong>Academy</strong>
            <p>{t("student.help.academy")}</p>
            <a
              href={
                academy?.contactPhone
                  ? "tel:" + academy.contactPhone
                  : undefined
              }
            >
              {academy?.contactPhone || "—"}
            </a>
            <br />
            <a
              href={
                academy?.contactEmail
                  ? "mailto:" + academy.contactEmail
                  : undefined
              }
            >
              {academy?.contactEmail || "—"}
            </a>
          </div>
          <div>
            <strong>Platform</strong>
            <p>{t("student.help.platform")}</p>
            <p>
              Contact the ZAVLEA platform team for technical issues,
              subscription questions, or account access problems.
            </p>
          </div>
        </div>

        <div
          style={{
            marginTop: 24,
            paddingTop: 16,
            borderTop: "1px solid var(--line)",
          }}
        >
          <p>
            {t("student.help.academy")} {user?.name},
          </p>
          <p>
            Your account is with {academy?.name || "your academy"}. For
            account-specific questions, contact your academy owner or teacher.
          </p>
        </div>

        <div style={{ marginTop: 24 }}>
          <Button as={Link} to="/student/profile" variant="secondary">
            {t("common.back")}
          </Button>
        </div>
      </div>
    </div>
  );
}

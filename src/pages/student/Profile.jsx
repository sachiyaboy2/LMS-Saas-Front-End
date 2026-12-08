import { Link } from "react-router-dom";
import { useI18n } from "../../lib/i18n.jsx";
import api from "../../lib/api.js";
import { date, examLabel } from "../../lib/format.js";
import { useResource } from "../../lib/hooks.js";
import { ErrorState, LoadingBlock } from "../../components/States.jsx";
import { Button, PageHeader } from "../../components/Primitives.jsx";

export default function StudentProfile() {
  const { t } = useI18n();
  const profile = useResource(() => api.get("/me"));
  if (profile.loading) return <LoadingBlock />;
  if (profile.error) return <ErrorState error={profile.error} onRetry={profile.reload} />;
  const data = profile.data;
  const student = data.user?.student || {};
  const fields = [
    [t("exam"), student.exam ? examLabel(student.exam) : null],
    [t("examYear"), student.examYear],
    [t("grade"), student.grade],
    [t("student.profile.accessUntil"), student.accessExpiresAt ? date(student.accessExpiresAt) : null],
    [t("student.profile.identity"), student.identityMasked],
    [t("student.profile.extraGrades"), student.allowedGrades?.join(", ")],
  ];
  return <div className="stack">
    <PageHeader title={t("student.profile.title")} subtitle={t("student.profile.subtitle")}
      actions={<Button as={Link} to="/student/settings">{t("common.settings")}</Button>} />
    <dl className="section-card section-card-body form-grid">
      {fields.map(([label, value]) => <div key={label}><dt className="muted">{label}</dt><dd>{value || "—"}</dd></div>)}
    </dl>
  </div>;
}


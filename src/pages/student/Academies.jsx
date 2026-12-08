import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Building2, Plus } from "lucide-react";
import { useAuth } from "../../context/AuthProvider.jsx";
import { api } from "../../lib/api.js";
import { useResource } from "../../lib/hooks.js";
import { useI18n } from "../../lib/i18n.jsx";
import { Button } from "../../components/Primitives.jsx";
import { EmptyState, ErrorState, LoadingBlock } from "../../components/States.jsx";

export default function StudentAcademies() {
  const { switchAcademy } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const memberships = useResource(() => api.get("/student/academies"));
  const [opening, setOpening] = useState(null);
  const [error, setError] = useState(null);

  async function open(item) {
    setOpening(item.id);
    setError(null);
    try {
      if (!item.current) await switchAcademy(item.slug);
      navigate("/student");
    } catch (err) {
      setError(err);
    } finally {
      setOpening(null);
    }
  }

  return (
    <section className="grid gap-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{t("nav.myAcademies")}</h1>
          <p className="mt-2 max-w-xl text-slate-600">{t("student.academies.intro")}</p>
        </div>
        <Button as={Link} to="/academies" icon={Plus}>{t("student.academies.find")}</Button>
      </header>
      {error && <ErrorState error={error} />}
      {memberships.loading ? <LoadingBlock /> : memberships.error ? (
        <ErrorState error={memberships.error} onRetry={memberships.reload} />
      ) : memberships.data?.length ? (
        <ul className="m-0 grid list-none gap-4 p-0 md:grid-cols-2 xl:grid-cols-3">
          {memberships.data.map((item) => (
            <li key={item.id} className="grid min-w-0 gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="icon-tile"><Building2 size={21} /></span>
                <div className="min-w-0">
                  <h2 className="wrap-break-word text-lg font-semibold">{item.name}</h2>
                  {item.current && <p className="text-sm text-slate-600">{t("student.academies.current")}</p>}
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className={`badge badge-${item.approvalStatus === "approved" && !item.suspended ? "success" : "warning"}`}>
                  {item.suspended ? t("student.academies.unavailable") : t(`status.${item.approvalStatus}`)}
                </span>
                <Button variant={item.current ? "secondary" : "primary"} size="sm"
                  onClick={() => open(item)} loading={opening === item.id} disabled={Boolean(opening)}>
                  {t(item.current ? "student.academies.open" : "student.academies.switch")}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : <EmptyState icon={Building2} title={t("student.academies.find")} to="/academies" actionLabel={t("student.academies.find")} />}
    </section>
  );
}

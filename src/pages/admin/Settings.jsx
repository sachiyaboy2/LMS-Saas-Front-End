import { useState } from "react";
import api from "../../lib/api.js";
import { useResource } from "../../lib/hooks.js";
import { useI18n } from "../../lib/i18n.jsx";
import { PageHeader } from "../../components/Primitives.jsx";
import { ErrorState, LoadingBlock, Notice } from "../../components/States.jsx";
import { RecordForm } from "../../components/RecordForm.jsx";

export default function AdminSettings() {
  const { t } = useI18n();
  const settings = useResource(() => api.get("/admin/settings"));
  const [saved, setSaved] = useState(false);
  if (settings.loading) return <LoadingBlock />;
  if (settings.error) return <ErrorState error={settings.error} onRetry={settings.reload} />;
  return <div className="stack">
    <PageHeader title={t("admin.settings.title")} subtitle={t("admin.settings.subtitle")} />
    {saved && <Notice tone="success">Settings saved.</Notice>}
    <section className="section-card section-card-body">
      <RecordForm values={settings.data} fields={[
        {name:"platformName", label:t("admin.settings.platform"), required:true},
        {name:"supportEmail", label:t("admin.settings.supportEmail"), type:"email"},
        {name:"supportWhatsApp", label:"Support WhatsApp number", type:"tel", placeholder:"+94771234567", hint:"Enter the number with the country code. It will be visible on the homepage and academy signup."},
        {name:"defaultCurrency", label:"Default currency", required:true, maxLength:10},
        {name:"examYearMin", label:t("admin.settings.examYearMin"), type:"number", min:2000, max:2100, required:true},
        {name:"examYearMax", label:t("admin.settings.examYearMax"), type:"number", min:2000, max:2100, required:true},
        {name:"retentionNote", label:t("admin.settings.retentionNote"), multiline:true},
        {name:"subscriptionPaymentInstructions", label:t("admin.settings.subscriptionPaymentInstructions"),
          multiline:true, maxLength:2000, rows:5, hint:"Enter the bank, branch, account name and account number for academy subscriptions. Paid signup stays unavailable while this field is blank."},
      ]} submit={(values) => api.patch("/admin/settings", values)} onSaved={() => setSaved(true)} />
    </section>
  </div>;
}


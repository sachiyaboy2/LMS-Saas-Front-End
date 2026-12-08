import { useState } from "react";
import { useAuth } from "../../context/AuthProvider.jsx";
import api from "../../lib/api.js";
import { PageHeader } from "../../components/Primitives.jsx";
import { Notice } from "../../components/States.jsx";
import { RecordForm } from "../../components/RecordForm.jsx";

export default function AccountSettings() {
  const { user, setSession } = useAuth();
  const [notice, setNotice] = useState("");
  const [passwordForm, setPasswordForm] = useState(0);
  return <div className="stack">
    <PageHeader title="Account settings" subtitle={user.email} />
    {notice && <Notice tone="success">{notice}</Notice>}
    <section className="section-card section-card-body stack">
      <h2>Contact details</h2>
      <RecordForm values={user} fields={[
        {name:"name", label:"Full name", required:true},
        {name:"phone", label:"Phone", type:"tel", minLength:7, maxLength:25},
      ]} submit={(values) => {
        const body = { name: values.name };
        if (values.phone.trim()) body.phone = values.phone.trim();
        return api.patch("/me", body);
      }} onSaved={(session) => { setSession(session); setNotice("Contact details saved."); }} />
    </section>
    <section className="section-card section-card-body stack">
      <h2>Change password</h2>
      <RecordForm key={passwordForm} fields={[
        {name:"currentPassword", label:"Current password", type:"password", required:true, autoComplete:"current-password"},
        {name:"newPassword", label:"New password", type:"password", required:true, minLength:8, autoComplete:"new-password"},
      ]} submit={(body) => api.post("/auth/change-password", body)}
        label="Change password" onSaved={() => { setPasswordForm((value) => value + 1); setNotice("Password changed."); }} />
    </section>
  </div>;
}


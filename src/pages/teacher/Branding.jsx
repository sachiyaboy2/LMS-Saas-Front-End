import { useState } from "react";
import { useAuth } from "../../context/AuthProvider.jsx";
import api from "../../lib/api.js";
import { useAction, useCopy, useResource } from "../../lib/hooks.js";
import { Button, PageHeader, TextInput } from "../../components/Primitives.jsx";
import { ErrorState, LoadingBlock, Notice } from "../../components/States.jsx";
import { RecordForm } from "../../components/RecordForm.jsx";

export default function TeacherBranding() {
  const branding = useResource(() => api.get("/teacher/academy"));
  const { refresh } = useAuth();
  const upload = useAction();
  const importImage = useAction();
  const publicCopy = useCopy();
  const registrationCopy = useCopy();
  const [saved, setSaved] = useState(false);
  const onSaved = async () => {
    setSaved(true);
    await Promise.all([refresh(), branding.reload()]);
  };
  if (branding.loading) return <LoadingBlock />;
  if (branding.error) return <ErrorState error={branding.error} onRetry={branding.reload} />;
  const data = branding.data;
  return <div className="stack">
    <PageHeader title="Academy branding" subtitle="Manage your academy identity, registration link and bank instructions." />
    {saved && <Notice tone="success">Branding saved.</Notice>}
    <section className="section-card section-card-body stack">
      <div className="grid gap-3 rounded-xl bg-slate-50 p-4">
        <div className="grid gap-2">
          <strong>Academy website</strong>
          <a className="break-all text-violet-800 underline" href={data.publicUrl} target="_blank" rel="noopener noreferrer">{data.publicUrl}</a>
          <Button className="w-fit" size="sm" variant="secondary" onClick={() => publicCopy.copy(data.publicUrl)}>
            {publicCopy.copied ? "Copied" : "Copy academy URL"}
          </Button>
        </div>
        <div className="grid gap-2">
          <strong>Student registration link</strong>
          <a className="break-all text-violet-800 underline" href={data.registrationUrl} target="_blank" rel="noopener noreferrer">{data.registrationUrl}</a>
          <Button className="w-fit" size="sm" variant="secondary" onClick={() => registrationCopy.copy(data.registrationUrl)}>
            {registrationCopy.copied ? "Copied" : "Copy registration URL"}
          </Button>
        </div>
      </div>
      <RecordForm values={data} fields={[
        {name:"name",label:"Academy name",required:true,minLength:2,maxLength:150},
        {name:"slug",label:"Registration URL name",required:true,minLength:3,maxLength:40},
        {name:"teacherDisplayName",label:"Teacher display name",maxLength:150},
        {name:"tagline",label:"Tagline",maxLength:300},
        {name:"primaryColor",label:"Brand colour",type:"color"},
        {name:"contactEmail",label:"Contact email",type:"email"},
        {name:"contactPhone",label:"Contact phone",type:"tel"},
        {name:"description",label:"Academy description",multiline:true,maxLength:5000},
        {name:"bankInstructions",label:"Bank transfer instructions",multiline:true,maxLength:3000},
      ]} submit={(body) => api.patch("/teacher/academy",body)} onSaved={onSaved} />
    </section>
    <section className="section-card section-card-body stack">
      <h2>Academy logo</h2>
      {data.logoUrl && <img className="branding-logo-preview" src={data.logoUrl} alt={data.name} />}
      <form className="stack" onSubmit={async (event) => {
        event.preventDefault();
        const body = new FormData(event.currentTarget);
        const result = await upload.run(() => api.upload("/teacher/academy/logo",body));
        if(result) onSaved();
      }}>
        <TextInput label="Logo image" name="logo" type="file" accept="image/png,image/jpeg,image/webp" required />
        <div className="row"><Button type="submit" loading={upload.pending}>Upload logo</Button></div>
        {upload.error && <ErrorState error={upload.error} compact />}
      </form>
      <form className="stack border-t border-slate-200 pt-4" onSubmit={async (event) => {
        event.preventDefault();
        const { url } = Object.fromEntries(new FormData(event.currentTarget));
        if (await importImage.run(() => api.post("/teacher/academy/logo/import", { url }))) onSaved();
      }}>
        <TextInput name="url" type="url" label="Import logo from an image URL"
          placeholder="https://example.com/logo.png" hint="Use a direct public PNG, JPEG or WebP link, up to 2 MB." required />
        <div><Button type="submit" variant="secondary" loading={importImage.pending} disabled={upload.pending}>Import and save logo</Button></div>
        {importImage.error && <ErrorState error={importImage.error} compact />}
      </form>
    </section>
  </div>;
}


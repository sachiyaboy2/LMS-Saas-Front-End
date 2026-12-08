import { Copy, Mail, MessageCircle } from "lucide-react";
import { api } from "../lib/api.js";
import { useCopy, useResource } from "../lib/hooks.js";
import { Button } from "./Primitives.jsx";

export function SupportLinks() {
  const support = useResource(() => api.get("/public/support"));
  const { copy, copied } = useCopy();
  const email = support.data?.supportEmail;
  const whatsapp = support.data?.supportWhatsApp;

  if (support.loading) return <p role="status" className="m-0 text-sm">Loading support details…</p>;
  if (support.error) return <Button size="sm" variant="secondary" onClick={support.reload}>Reload contact details</Button>;
  if (!email && !whatsapp) return <p className="m-0 text-sm">Support contact details have not been published yet.</p>;

  return (
    <div className="grid gap-3">
      {email && <p className="m-0 break-all text-sm">{email}</p>}
      <div className="flex flex-wrap gap-2">
        {whatsapp && <Button as="a" icon={MessageCircle} size="sm"
          href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">WhatsApp</Button>}
        {email && <>
          <Button as="a" icon={Mail} variant="secondary" size="sm"
            href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`}
            target="_blank" rel="noopener noreferrer">Compose in Gmail</Button>
          <Button icon={Copy} variant="secondary" size="sm" onClick={() => copy(email)}>{copied ? "Copied" : "Copy email"}</Button>
        </>}
      </div>
    </div>
  );
}

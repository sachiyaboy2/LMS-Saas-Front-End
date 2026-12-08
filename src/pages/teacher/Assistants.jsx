import { DeleteRecord } from "../../components/DeleteRecord.jsx";
import { useState } from "react";
import api from "../../lib/api.js";
import { useResource } from "../../lib/hooks.js";
import { PageHeader, StatusBadge } from "../../components/Primitives.jsx";
import {
  EmptyState,
  ErrorState,
  LoadingBlock,
  Notice,
} from "../../components/States.jsx";
import { RecordForm } from "../../components/RecordForm.jsx";

export default function TeacherAssistants() {
  const assistants = useResource(() => api.get("/teacher/assistants"));
  const [notice, setNotice] = useState("");
  const saved = () => {
    setNotice("Assistant settings saved.");
    assistants.reload();
  };
  if (assistants.loading) return <LoadingBlock />;
  if (assistants.error)
    return <ErrorState error={assistants.error} onRetry={assistants.reload} />;
  return (
    <div className="stack">
      <PageHeader
        title="Teaching assistants"
        subtitle="Manage assistants who help with publishing and student administration."
      />
      {notice && <Notice tone="success">{notice}</Notice>}
      <details className="section-card section-card-body">
        <summary>Add assistant</summary>
        <RecordForm
          fields={[
            {
              name: "name",
              label: "Full name",
              required: true,
              minLength: 2,
              maxLength: 150,
            },
            {
              name: "email",
              label: "Email address",
              type: "email",
              required: true,
            },
            {
              name: "password",
              label: "Initial password",
              type: "password",
              autoComplete: "new-password",
              required: true,
              minLength: 8,
            },
          ]}
          submit={(body) => api.post("/teacher/assistants", body)}
          onSaved={saved}
          label="Create assistant"
        />
      </details>
      {!assistants.data.length && <EmptyState title="No assistants yet" />}
      {assistants.data.map((item) => (
        <section key={item.id} className="section-card section-card-body stack">
          <div className="row-between task-actions">
            <div>
              <h3>{item.name}</h3>
              <p>{item.email}</p>
            </div>
            <StatusBadge status={item.status} />
          </div>
          <RecordForm
            values={item}
            fields={[
              {
                name: "name",
                label: "Full name",
                minLength: 2,
                maxLength: 150,
                required: true,
              },
              {
                name: "email",
                label: "Sign-in email",
                type: "email",
                required: true,
              },
              {
                name: "status",
                label: "Account status",
                options: [
                  ["active", "Active"],
                  ["disabled", "Disabled"],
                ],
              },
            ]}
            submit={(body) => api.patch("/teacher/assistants/" + item.id, body)}
            onSaved={saved}
          />
          <details>
            <summary>Reset password</summary>
            <RecordForm
              fields={[
                {
                  name: "password",
                  label: "New password",
                  type: "password",
                  minLength: 8,
                  required: true,
                  autoComplete: "new-password",
                },
              ]}
              submit={(body) =>
                api.post(
                  "/teacher/assistants/" + item.id + "/reset-password",
                  body,
                )
              }
              label="Reset password"
              onSaved={saved}
            />
          </details>
          <DeleteRecord
            path={"/teacher/assistants/" + item.id}
            label="Remove assistant"
            message={
              "Remove " +
              item.name +
              " from the academy and end their sessions?"
            }
            onDeleted={saved}
          />
        </section>
      ))}
    </div>
  );
}

import { useState } from "react";
import { DeleteRecord } from "../../components/DeleteRecord.jsx";
import api from "../../lib/api.js";
import { useAuth } from "../../context/AuthProvider.jsx";
import { useResource } from "../../lib/hooks.js";
import { date, examLabel } from "../../lib/format.js";
import {
  Button,
  PageHeader,
  StatusBadge,
} from "../../components/Primitives.jsx";
import {
  EmptyState,
  ErrorState,
  LoadingBlock,
  Notice,
} from "../../components/States.jsx";
import { RecordForm } from "../../components/RecordForm.jsx";

const detailFields = [
  {
    name: "name",
    label: "Full name",
    required: true,
    minLength: 2,
    maxLength: 150,
  },
  {
    name: "phone",
    label: "Phone",
    type: "tel",
    required: true,
    minLength: 7,
    maxLength: 25,
  },
  { name: "school", label: "School", required: true, maxLength: 200 },
];
const academicFields = [
  {
    name: "exam",
    label: "Examination",
    options: [
      ["AL", "A/L"],
      ["OL", "O/L"],
    ],
  },
  {
    name: "examYear",
    label: "Exam year",
    type: "number",
    min: 2000,
    max: 2100,
    required: true,
  },
  {
    name: "grade",
    label: "Grade",
    options: [10, 11, 12, 13].map((grade) => [grade, "Grade " + grade]),
  },
  {
    name: "allowedGrades",
    label: "Extra grades (comma separated)",
    placeholder: "13",
  },
  {
    name: "accessExpiresAt",
    label: "Last day of access",
    type: "date",
    required: true,
  },
];

function Identity({ id, saved }) {
  const path = "/teacher/students/" + id;
  const details = useResource(() => api.get(path), [id]);
  if (details.loading) return <LoadingBlock />;
  if (details.error)
    return <ErrorState error={details.error} onRetry={details.reload} />;
  return (
    <>
    <p className="mb-3 break-all text-sm text-slate-600">Sign-in email · {details.data.email}</p>
    <RecordForm
      values={details.data}
      fields={[
        {
          name: "identityNumber",
          label: "Identity number",
          maxLength: 40,
          required: details.data.exam === "AL",
        },
        {
          name: "ageAtRegistration",
          label: "Age at registration",
          type: "number",
          min: 5,
          max: 100,
          required: true,
        },
      ]}
      submit={(body) => api.patch(path + "/identity", body)}
      onSaved={saved}
    />
    </>
  );
}

function StudentCard({ student, owner, saved }) {
  const path = "/teacher/students/" + student.id;
  const [identity, setIdentity] = useState(false);
  const expires = student.accessExpiresAt
    ? new Date(new Date(student.accessExpiresAt).getTime() - 1)
        .toISOString()
        .slice(0, 10)
    : "";
  return (
    <section className="section-card section-card-body stack">
      <div className="row-between task-actions">
        <div>
          <h3>{student.name}</h3>
          <p>
            {examLabel(student.exam)} {student.examYear} · Grade {student.grade}
          </p>
          <p>
            {student.email} · {student.school || "School not set"}
          </p>
          {student.accessExpiresAt && (
            <p>Access ends {date(student.accessExpiresAt)}</p>
          )}
        </div>
        <StatusBadge status={student.approvalStatus} />
      </div>
      <details>
        <summary>Contact and school</summary>
        <RecordForm
          values={student}
          fields={detailFields}
          submit={(body) => api.patch(path + "/details", body)}
          onSaved={saved}
        />
      </details>
      <details>
        <summary>Review student</summary>
        <RecordForm
          values={{ status: "approved" }}
          fields={[
            {
              name: "status",
              label: "Decision",
              options: [
                ["approved", "Approve"],
                ["rejected", "Reject"],
              ],
            },
            {
              name: "reason",
              label: "Reason (required for rejection)",
              maxLength: 1000,
            },
          ]}
          submit={(body) => api.patch(path + "/approval", body)}
          label="Save decision"
          onSaved={saved}
        />
      </details>
      {owner && (
        <>
          <details>
            <summary>Exam, grade and access dates</summary>
            <RecordForm
              values={{
                ...student,
                allowedGrades: student.allowedGrades.join(", "),
                accessExpiresAt: expires,
              }}
              fields={academicFields}
              submit={(body) => {
                const end = new Date(body.accessExpiresAt + "T00:00:00.000Z");
                end.setUTCDate(end.getUTCDate() + 1);
                return api.patch(path + "/academics", {
                  ...body,
                  allowedGrades: body.allowedGrades
                    .split(",")
                    .map((value) => value.trim())
                    .filter(Boolean)
                    .map(Number),
                  accessExpiresAt: end.toISOString(),
                });
              }}
              onSaved={saved}
            />
          </details>
          <div className="row">
            <Button
              variant="secondary"
              aria-expanded={identity}
              onClick={() => setIdentity((value) => !value)}
            >
              {identity ? "Close private details" : "Edit private details"}
            </Button>
          </div>
          {identity && <Identity id={student.id} saved={saved} />}
          <DeleteRecord path={path} label="Permanently delete student"
            message={`Delete ${student.name}'s profile, enrollments and receipts from this academy? Access in other academies stays available.`}
            onDeleted={saved} />
        </>
      )}
    </section>
  );
}

export default function TeacherStudents() {
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState(false);
  const rows = useResource(() => api.get("/teacher/students"));
  if (rows.loading) return <LoadingBlock />;
  if (rows.error)
    return <ErrorState error={rows.error} onRetry={rows.reload} />;
  const matched = rows.data.filter((student) =>
    [student.name, student.email, student.school].some((value) =>
      value?.toLowerCase().includes(query.trim().toLowerCase()),
    ),
  );
  return (
    <div className="stack">
      <PageHeader title="Students & approvals" />
      <label className="field">
        <span className="field-label">Find student</span>
        <input
          className="input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Name, email or school"
        />
      </label>
      {notice && <Notice tone="success">Student changes saved.</Notice>}
      {!matched.length && <EmptyState title="No matching students" />}
      {matched.map((student) => (
        <StudentCard
          key={student.id}
          student={student}
          owner={user.role === "owner"}
          saved={() => {
            setNotice(true);
            rows.reload();
          }}
        />
      ))}
    </div>
  );
}

import { useState } from "react";
import api from "../../lib/api.js";
import { useAuth } from "../../context/AuthProvider.jsx";
import { useAction, useResource } from "../../lib/hooks.js";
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

export default function AccessRequests() {
  const { user } = useAuth();
  const isOwner = user.role === "owner";
  const [notice, setNotice] = useState("");
  const review = useAction();
  const data = useResource(async () => {
    const [requests, students, courses] = await Promise.all([
      api.get("/teacher/access-requests"),
      api.get("/teacher/students?status=approved"),
      api.get("/teacher/courses"),
    ]);
    return {
      requests,
      students,
      courses: courses.filter(
        (course) => course.status === "published" && course.fee > 0,
      ),
    };
  });
  const saved = (message) => {
    setNotice(message);
    data.reload();
  };
  const decide = async (id, decision) => {
    if (
      await review.run(() =>
        api.post("/teacher/access-requests/" + id + "/decision", { decision }),
      )
    ) {
      saved(
        decision === "approved"
          ? "Course access granted."
          : "Request declined.",
      );
    }
  };
  if (data.loading) return <LoadingBlock />;
  if (data.error)
    return <ErrorState error={data.error} onRetry={data.reload} />;
  const { requests, students, courses } = data.data;
  return (
    <div className="stack">
      <PageHeader
        title="Course access requests"
        subtitle={
          isOwner
            ? "Grant receipt-free access to a paid course or review assistant requests."
            : "Ask the academy owner to grant a student access without a receipt."
        }
      />
      {notice && <Notice tone="success">{notice}</Notice>}
      <section className="section-card section-card-body stack">
        <h2>{isOwner ? "Grant access" : "Send a request"}</h2>
        {courses.length && students.length ? (
          <RecordForm
            fields={[
              {
                name: "studentId",
                label: "Student",
                required: true,
                options: [
                  ["", "Select a student"],
                  ...students.map((s) => [
                    s.id,
                    s.name + " · " + s.examYear + " · Grade " + s.grade,
                  ]),
                ],
              },
              {
                name: "courseId",
                label: "Paid course",
                required: true,
                options: [
                  ["", "Select a course"],
                  ...courses.map((c) => [c.id, c.title + " · " + c.examYear]),
                ],
              },
              {
                name: "reason",
                label: "Reason",
                required: true,
                minLength: 3,
                maxLength: 1000,
                multiline: true,
              },
            ]}
            submit={(body) =>
              api.post(
                isOwner
                  ? "/teacher/access-requests/grant"
                  : "/teacher/access-requests",
                body,
              )
            }
            label={
              isOwner ? "Grant access without payment" : "Send request to owner"
            }
            onSaved={() =>
              saved(
                isOwner
                  ? "Course access granted."
                  : "Request sent for owner review.",
              )
            }
          />
        ) : (
          <p>
            Add a published paid course and approve a student to use this form.
          </p>
        )}
      </section>
      {review.error && <ErrorState error={review.error} compact />}
      <h2>{isOwner ? "Assistant requests" : "Your requests"}</h2>
      {!requests.length && <EmptyState title="No requests yet" />}
      {requests.map((item) => (
        <section key={item.id} className="section-card section-card-body stack">
          <div className="row-between task-actions">
            <h3>
              {item.studentName} · {item.courseTitle}
            </h3>
            <StatusBadge status={item.status} />
          </div>
          <p>{item.reason}</p>
          <small>Requested by {item.requestedBy}</small>
          {isOwner && item.status === "pending" && (
            <div className="row task-actions">
              <Button
                onClick={() => decide(item.id, "approved")}
                disabled={review.pending}
              >
                Approve and grant access
              </Button>
              <Button
                variant="secondary"
                onClick={() => decide(item.id, "rejected")}
                disabled={review.pending}
              >
                Decline
              </Button>
            </div>
          )}
        </section>
      ))}
    </div>
  );
}

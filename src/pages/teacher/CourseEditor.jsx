import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthProvider.jsx";
import { DeleteRecord } from "../../components/DeleteRecord.jsx";
import { ArrowLeft } from "lucide-react";
import api from "../../lib/api.js";
import { categoryLabel } from "../../lib/format.js";
import { useAction, useResource } from "../../lib/hooks.js";
import {
  Button,
  PageHeader,
  StatusBadge,
  TextInput,
  Select,
} from "../../components/Primitives.jsx";
import { ErrorState, LoadingBlock, Notice } from "../../components/States.jsx";
import { RecordForm } from "../../components/RecordForm.jsx";
import { courseFields } from "./Courses.jsx";

const classFields = [
  { name: "name", label: "Class name", required: true, maxLength: 150 },
  { name: "scheduleText", label: "Schedule", maxLength: 300 },
];
const statuses = [
  ["draft", "Draft"],
  ["published", "Published"],
];
const categories = ["theory", "revision", "paper", "practical"];

function Videos({ lesson, reload }) {
  const [videos, setVideos] = useState(lesson.videos);
  const action = useAction();
  const change = (index, key, value) =>
    setVideos((rows) =>
      rows.map((v, i) => (i === index ? { ...v, [key]: value } : v)),
    );
  const move = (index, offset) =>
    setVideos((rows) => {
      const updated = [...rows];
      [updated[index], updated[index + offset]] = [
        updated[index + offset],
        updated[index],
      ];
      return updated;
    });
  return (
    <form
      className="stack"
      onSubmit={async (event) => {
        event.preventDefault();
        const result = await action.run(() =>
          api.put("/teacher/lessons/" + lesson.id + "/videos", {
            videos: videos.map((video, sortOrder) => ({ ...video, sortOrder })),
          }),
        );
        if (result) reload();
      }}
    >
      {videos.map((video, index) => (
        <fieldset
          className="section-card section-card-body stack"
          key={video.id || video.key}
        >
          <legend>Video {index + 1}</legend>
          <TextInput
            label="Title"
            required
            value={video.title}
            onChange={(e) => change(index, "title", e.target.value)}
          />
          <Select
            label="Type"
            value={video.type}
            onChange={(e) => change(index, "type", e.target.value)}
          >
            <option value="youtube">YouTube</option>
            <option value="zoom">Zoom</option>
          </Select>
          <TextInput
            label="Video link"
            type="url"
            required
            value={video.url}
            onChange={(e) => change(index, "url", e.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="secondary"
              disabled={index === 0}
              onClick={() => move(index, -1)}
            >
              Up
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={index === videos.length - 1}
              onClick={() => move(index, 1)}
            >
              Down
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setVideos(videos.filter((_, i) => i !== index))}
            >
              Remove
            </Button>
          </div>
        </fieldset>
      ))}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          disabled={videos.length >= 100}
          onClick={() =>
            setVideos([
              ...videos,
              { key: crypto.randomUUID(), title: "", type: "youtube", url: "" },
            ])
          }
        >
          Add video
        </Button>
        <Button type="submit" loading={action.pending}>
          Save video list
        </Button>
      </div>
      {action.error && <ErrorState error={action.error} compact />}
    </form>
  );
}

function Editor({ id }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("Lessons");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [topicFilter, setTopicFilter] = useState("");
  const path = "/teacher/courses/" + id;
  const course = useResource(() => api.get(path), [id]);
  const [notice, setNotice] = useState("");
  const reload = () => {
    setNotice("Saved.");
    return course.reload();
  };
  if (course.loading) return <LoadingBlock />;
  if (course.error)
    return <ErrorState error={course.error} onRetry={course.reload} />;
  const data = course.data;
  const grades = data.exam === "OL" ? [10, 11] : [12, 13];
  const suggestions = /^(ET|engineering technology)$/i.test(data.subject)
    ? ["Civil", "Mechanical", "Construction"]
    : /^(SFT|science for technology)$/i.test(data.subject)
      ? ["Biology", "Chemistry", "Physics", "Mathematics", "ICT"] : [];
  const topics = [...new Set(data.lessons.map((lesson) => lesson.topic).filter(Boolean))];
  const shown = data.lessons.filter((lesson) =>
    (!categoryFilter || lesson.category === categoryFilter) && (!topicFilter || lesson.topic === topicFilter),
  );
  const lessonFields = [
    { name: "title", label: "Lesson title", required: true, maxLength: 200 },
    { name: "topic", label: "Topic or unit", list: "course-topic-suggestions", maxLength: 100,
      hint: "Use one topic name for related lessons inside this course." },
    {
      name: "grade",
      label: "Grade",
      options: grades.map((g) => [g, "Grade " + g]),
      required: true,
    },
    {
      name: "term",
      label: "Term",
      options: [1, 2, 3].map((v) => [v, "Term " + v]),
      required: true,
    },
    {
      name: "category",
      label: "Category",
      options: categories.map((v) => [v, categoryLabel(v)]),
      required: true,
    },
    {
      name: "classId",
      label: "Class",
      options: [
        ["", "Course-wide"],
        ...data.classes.map((v) => [v.id, v.name]),
      ],
    },
    {
      name: "sharedExamYears",
      label: "Share this lesson with exam years",
      placeholder: "2027, 2029",
      hint: "Only students in these extra years with the same exam, eligible grade and course access can watch it.",
    },
    {
      name: "sortOrder",
      label: "Display order",
      type: "number",
      min: 0,
      required: true,
    },
    {
      name: "description",
      label: "Description",
      multiline: true,
      maxLength: 5000,
    },
  ];
  const lessonBody = (body) => ({
    ...body,
    classId: body.classId || null,
    sharedExamYears: body.sharedExamYears
      .split(",")
      .map((year) => year.trim())
      .filter(Boolean)
      .map(Number),
  });
  return (
    <div className="stack">
      <Link to="/teacher/courses" className="row">
        <ArrowLeft size={16} /> Courses & classes
      </Link>
      <PageHeader title={data.title} subtitle={data.subject}>
        <StatusBadge status={data.status} />
      </PageHeader>
      {notice && <Notice tone="success">{notice}</Notice>}
      <div
        className="row task-actions course-editor-nav"
        aria-label="Course editor sections"
      >
        {["Lessons", "Classes", "Course settings"].map((name) => (
          <Button
            key={name}
            variant={tab === name ? "primary" : "secondary"}
            aria-pressed={tab === name}
            onClick={() => setTab(name)}
          >
            {name}
          </Button>
        ))}
      </div>
      {tab === "Course settings" && (
        <section className="section-card section-card-body stack">
          <h2>Course details and publication</h2>
          <RecordForm
            values={data}
            fields={[
              ...courseFields.filter(
                (field) => user.role === "owner" || field.name !== "fee",
              ),
              {
                name: "status",
                label: "Publication",
                options: [...statuses, ["archived", "Archived"]],
              },
            ]}
            submit={(body) => api.patch(path, body)}
            onSaved={reload}
          />
          {user.role === "owner" && <DeleteRecord path={path + "/permanent"} label="Permanently delete course"
            message="This deletes the course, its classes, lessons, enrollments and payment records. This action cannot be undone."
            onDeleted={() => navigate("/teacher/courses", { replace: true })} />}
        </section>
      )}
      {tab === "Lessons" && (
        <section className="section-card section-card-body stack">
          <h2>Lessons</h2>
          <datalist id="course-topic-suggestions">
            {[...new Set([...topics, ...suggestions])].map((topic) => <option key={topic} value={topic} />)}
          </datalist>
          <div className="grid gap-3 sm:grid-cols-2">
            <Select label="Filter by category" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
              <option value="">All categories</option>
              {categories.map((category) => <option key={category} value={category}>{categoryLabel(category)}</option>)}
            </Select>
            <Select label="Filter by topic" value={topicFilter} onChange={(event) => setTopicFilter(event.target.value)}>
              <option value="">All topics</option>
              {topics.map((topic) => <option key={topic}>{topic}</option>)}
            </Select>
          </div>
          <details>
            <summary>Add lesson</summary>
            <RecordForm
              values={{
                grade: grades[0],
                term: 1,
                category: "theory",
                sortOrder: 0,
              }}
              fields={lessonFields}
              submit={(body) => api.post(path + "/lessons", lessonBody(body))}
              onSaved={reload}
              label="Create lesson draft"
            />
          </details>
          {shown.length === 0 && <p className="text-sm text-slate-600">No lessons match these filters.</p>}
          {shown.map((lesson) => (
            <details key={lesson.id} className="editor-item">
              <summary>
                {lesson.title}{lesson.topic && ` · ${lesson.topic}`} · Grade {lesson.grade} · Term {lesson.term} ·{" "}
                {categoryLabel(lesson.category)} · {lesson.videoCount} videos ·{" "}
                {lesson.status}
              </summary>
              <RecordForm
                values={{
                  ...lesson,
                  sharedExamYears: (lesson.sharedExamYears || []).join(", "),
                }}
                fields={[
                  ...lessonFields,
                  { name: "status", label: "Publication", options: statuses },
                ]}
                submit={(body) =>
                  api.patch("/teacher/lessons/" + lesson.id, lessonBody(body))
                }
                onSaved={reload}
                label="Save lesson details"
              />
              <div className="my-5 grid min-w-0 gap-3 border-t border-slate-200 pt-4">
                <h3>Videos</h3>
                <Videos lesson={lesson} reload={reload} />
              </div>
              <div className="border-t border-slate-200 pt-4">
                <DeleteRecord
                  path={"/teacher/lessons/" + lesson.id}
                  name={lesson.title}
                  label="Delete lesson"
                  onDeleted={reload}
                />
              </div>
            </details>
          ))}
        </section>
      )}
      {tab === "Classes" && (
        <section className="section-card section-card-body stack">
          <h2>Classes</h2>
          <details>
            <summary>Add class</summary>
            <RecordForm
              fields={classFields}
              submit={(body) => api.post(path + "/classes", body)}
              onSaved={reload}
              label="Create class"
            />
          </details>
          {data.classes.map((batch) => (
            <details key={batch.id} className="editor-item">
              <summary>
                {batch.name} ·{" "}
                {batch.scheduleText || "Schedule to be confirmed"}
              </summary>
              <RecordForm
                values={batch}
                fields={[
                  ...classFields,
                  {
                    name: "status",
                    label: "Status",
                    options: [
                      ["active", "Active"],
                      ["archived", "Archived"],
                    ],
                  },
                ]}
                submit={(body) =>
                  api.patch("/teacher/classes/" + batch.id, body)
                }
                onSaved={reload}
              />
              <DeleteRecord
                path={"/teacher/classes/" + batch.id}
                label="Delete class"
                message={
                  "Remove " +
                  batch.name +
                  " and move its lessons to Draft? Students assigned to this class will need their access restored."
                }
                onDeleted={reload}
              />
            </details>
          ))}
        </section>
      )}
    </div>
  );
}

export default function TeacherCourseEditor() {
  const { courseId } = useParams();
  return <Editor key={courseId} id={courseId} />;
}

import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useI18n } from "../../lib/i18n.jsx";
import api from "../../lib/api.js";
import { useResource } from "../../lib/hooks.js";
import { Button, PageHeader } from "../../components/Primitives.jsx";
import { EmptyState, ErrorState, LoadingBlock } from "../../components/States.jsx";
import { CourseCard } from "../../components/CourseUI.jsx";
import { RecordForm } from "../../components/RecordForm.jsx";

export const courseFields = [
  {name:"title", label:"Course title", minLength:2, maxLength:200, required:true},
  {name:"subject", label:"Subject", maxLength:100, required:true},
  {name:"exam", label:"Examination", options:[["AL","A/L"],["OL","O/L"]], required:true},
  {name:"examYear", label:"Exam year", type:"number", min:2000, max:2100, required:true},
  {name:"fee", label:"Course fee (LKR)", type:"number", min:0, step:"0.01", required:true},
  {name:"description", label:"Description", multiline:true, maxLength:5000},
];

export default function TeacherCourses() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const courses = useResource(() => api.get("/teacher/courses"));
  const [creating, setCreating] = useState(false);
  const [query, setQuery] = useState("");
  if (courses.loading) return <LoadingBlock />;
  if (courses.error) return <ErrorState error={courses.error} onRetry={courses.reload} />;
  const visible = (courses.data || []).filter((course) => {
    const terms = [course.title, course.subject, course.exam, course.examYear, course.status];
    return terms.join(" ").toLowerCase().includes(query.trim().toLowerCase());
  });

  return <div className="grid gap-5">
    <PageHeader title={t("teacher.courses.title")} subtitle={t("teacher.courses.subtitle")}
      actions={<Button icon={Plus} onClick={() => setCreating((value) => !value)}>{creating ? "Close form" : "Create course"}</Button>} />
    {creating && <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <h2 className="mb-1 text-xl font-semibold">Create a course draft</h2>
      <p className="mb-5 text-sm text-slate-600">Add classes and lessons in the editor before publishing the course.</p>
      <RecordForm fields={courseFields} values={{exam:"AL", fee:0}}
        submit={(body) => api.post("/teacher/courses", body)}
        label="Create draft" onSaved={(course) => navigate("/teacher/courses/" + course.id)} />
    </section>}
    {courses.data?.length ? (
      <>
        <label className="flex max-w-md items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2 text-slate-600 focus-within:border-violet-500">
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">Search courses</span>
          <input className="min-w-0 flex-1 border-0 bg-transparent p-1 outline-none" type="search"
            value={query} onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by title, subject or exam year" />
        </label>
        {visible.length ? (
          <div className="course-grid">
            {visible.map((course) => <CourseCard key={course.id} course={course} to={"/teacher/courses/" + course.id} />)}
          </div>
        ) : <EmptyState icon={Search} title="No matching courses" action={() => setQuery("")} actionLabel="Clear search" />}
      </>
    ) : <EmptyState title={t("teacher.courses.empty")} message={t("teacher.courses.emptyHint")} />}
  </div>;
}


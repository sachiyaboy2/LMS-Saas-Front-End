import { categoryLabel } from "../lib/format.js";

export const lessonCategories = ["theory", "revision", "paper", "practical"];

export function LessonCategories({ value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Lesson category">
      {["", ...lessonCategories].map((category) => (
        <button className={`btn btn-sm ${category === value ? "btn-primary" : "btn-secondary"}`}
          type="button" key={category} aria-pressed={category === value} onClick={() => onChange(category)}>
          {category === "paper" ? "Past paper discussion" : category ? categoryLabel(category) : "All lessons"}
        </button>
      ))}
    </div>
  );
}

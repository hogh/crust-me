import type { Grade } from "../types";
import { averageGrade } from "../lib/math";

const FIELDS: { key: keyof Grade; label: string }[] = [
  { key: "crumb", label: "Crumb" },
  { key: "crust", label: "Crust" },
  { key: "flavor", label: "Flavor" },
  { key: "handling", label: "Handling" },
  { key: "bakeAgain", label: "Bake again" },
];

export function GradeFields({
  grade,
  onChange,
}: {
  grade: Grade;
  onChange: (grade: Grade) => void;
}) {
  return (
    <div>
      <div className="grade-grid">
        {FIELDS.map(({ key, label }) => (
          <div className="grade-field" key={key}>
            <label htmlFor={`grade-${key}`}>
              {label}: {grade[key]}
            </label>
            <input
              id={`grade-${key}`}
              type="range"
              min={1}
              max={5}
              step={1}
              value={grade[key]}
              onChange={(e) =>
                onChange({ ...grade, [key]: Number(e.target.value) })
              }
            />
          </div>
        ))}
      </div>
      <p className="muted" style={{ marginTop: "0.75rem" }}>
        Overall <strong>{averageGrade(grade)}</strong> / 5
      </p>
    </div>
  );
}

export function GradePills({ grade }: { grade: Grade }) {
  return (
    <div className="pill-row">
      <span className="pill pill-accent">{averageGrade(grade)} overall</span>
      <span className="pill">crumb {grade.crumb}</span>
      <span className="pill">crust {grade.crust}</span>
      <span className="pill">flavor {grade.flavor}</span>
    </div>
  );
}

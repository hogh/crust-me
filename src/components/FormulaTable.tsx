import type { Formula, Ingredient, IngredientRole } from "../types";
import { gramsFor, percentFromGrams, sortedIngredients, uid } from "../lib/math";

const ROLES: IngredientRole[] = [
  "flour",
  "liquid",
  "preferment",
  "salt",
  "yeast",
  "inclusion",
  "other",
];

type Props = {
  formula: Formula;
  editable?: boolean;
  onChange?: (formula: Formula) => void;
};

export function FormulaTable({ formula, editable = false, onChange }: Props) {
  const rows = sortedIngredients(formula.ingredients);

  function patchIngredient(id: string, patch: Partial<Ingredient>) {
    if (!onChange) return;
    onChange({
      ...formula,
      ingredients: formula.ingredients.map((i) =>
        i.id === id ? { ...i, ...patch } : i,
      ),
    });
  }

  function setGrams(id: string, grams: number) {
    patchIngredient(id, {
      percent: percentFromGrams(grams, formula.totalFlourG),
    });
  }

  function addIngredient() {
    if (!onChange) return;
    onChange({
      ...formula,
      ingredients: [
        ...formula.ingredients,
        { id: uid("ing"), name: "New ingredient", role: "inclusion", percent: 0 },
      ],
    });
  }

  function removeIngredient(id: string) {
    if (!onChange) return;
    onChange({
      ...formula,
      ingredients: formula.ingredients.filter((i) => i.id !== id),
    });
  }

  if (editable) {
    return (
      <div className="ingredient-editor">
        <div className="ingredient-list">
          {rows.map((row) => (
            <div key={row.id} className="ingredient-card">
              <div className="ingredient-card-top">
                <input
                  type="text"
                  className="ingredient-name"
                  aria-label="Ingredient name"
                  value={row.name}
                  onChange={(e) => patchIngredient(row.id, { name: e.target.value })}
                />
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => removeIngredient(row.id)}
                  aria-label={`Remove ${row.name}`}
                >
                  Remove
                </button>
              </div>
              <div className="ingredient-card-fields">
                <label className="ingredient-field">
                  <span>Role</span>
                  <select
                    value={row.role}
                    onChange={(e) =>
                      patchIngredient(row.id, {
                        role: e.target.value as IngredientRole,
                      })
                    }
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="ingredient-field">
                  <span>%</span>
                  <input
                    type="number"
                    step="0.1"
                    inputMode="decimal"
                    value={row.percent}
                    onChange={(e) =>
                      patchIngredient(row.id, {
                        percent: Number(e.target.value) || 0,
                      })
                    }
                  />
                </label>
                <label className="ingredient-field">
                  <span>g</span>
                  <input
                    type="number"
                    step="0.1"
                    inputMode="decimal"
                    value={gramsFor(row, formula.totalFlourG)}
                    onChange={(e) => setGrams(row.id, Number(e.target.value) || 0)}
                  />
                </label>
              </div>
              {row.role === "preferment" ? (
                <label className="ingredient-field ingredient-field-wide">
                  <span>Preferment hydration %</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    value={row.prefermentHydration ?? 100}
                    onChange={(e) =>
                      patchIngredient(row.id, {
                        prefermentHydration: Number(e.target.value) || 0,
                      })
                    }
                  />
                </label>
              ) : null}
            </div>
          ))}
        </div>
        <div className="stack-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={addIngredient}>
            Add ingredient
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="formula-table-wrap">
      <table className="formula-table">
        <thead>
          <tr>
            <th>Ingredient</th>
            <th>Role</th>
            <th>%</th>
            <th>g</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                {row.name}
                {row.role === "preferment" ? (
                  <div className="role-tag">
                    hyd. {row.prefermentHydration ?? 100}%
                  </div>
                ) : null}
              </td>
              <td>
                <span className="role-tag">{row.role}</span>
              </td>
              <td>
                <span style={{ fontFamily: "var(--font-mono)" }}>{row.percent}</span>
              </td>
              <td>
                <span style={{ fontFamily: "var(--font-mono)" }}>
                  {gramsFor(row, formula.totalFlourG)}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

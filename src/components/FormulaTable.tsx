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

  return (
    <div>
      <table className="formula-table">
        <thead>
          <tr>
            <th>Ingredient</th>
            <th>Role</th>
            <th>%</th>
            <th>g</th>
            {editable ? <th /> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                {editable ? (
                  <input
                    type="text"
                    value={row.name}
                    onChange={(e) => patchIngredient(row.id, { name: e.target.value })}
                  />
                ) : (
                  row.name
                )}
                {row.role === "preferment" ? (
                  <div className="role-tag">
                    hyd.{" "}
                    {editable ? (
                      <input
                        type="number"
                        style={{ width: "4rem", marginLeft: 4 }}
                        value={row.prefermentHydration ?? 100}
                        onChange={(e) =>
                          patchIngredient(row.id, {
                            prefermentHydration: Number(e.target.value) || 0,
                          })
                        }
                      />
                    ) : (
                      `${row.prefermentHydration ?? 100}%`
                    )}
                  </div>
                ) : null}
              </td>
              <td>
                {editable ? (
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
                ) : (
                  <span className="role-tag">{row.role}</span>
                )}
              </td>
              <td>
                {editable ? (
                  <input
                    type="number"
                    step="0.1"
                    value={row.percent}
                    onChange={(e) =>
                      patchIngredient(row.id, {
                        percent: Number(e.target.value) || 0,
                      })
                    }
                  />
                ) : (
                  <span style={{ fontFamily: "var(--font-mono)" }}>{row.percent}</span>
                )}
              </td>
              <td>
                {editable ? (
                  <input
                    type="number"
                    step="0.1"
                    value={gramsFor(row, formula.totalFlourG)}
                    onChange={(e) => setGrams(row.id, Number(e.target.value) || 0)}
                  />
                ) : (
                  <span style={{ fontFamily: "var(--font-mono)" }}>
                    {gramsFor(row, formula.totalFlourG)}
                  </span>
                )}
              </td>
              {editable ? (
                <td>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => removeIngredient(row.id)}
                    aria-label={`Remove ${row.name}`}
                  >
                    Remove
                  </button>
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
      {editable ? (
        <div className="stack-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={addIngredient}>
            Add ingredient
          </button>
        </div>
      ) : null}
    </div>
  );
}

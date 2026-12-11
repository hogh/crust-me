import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FormulaSummary } from "../components/FormulaSummary";
import { FormulaTable } from "../components/FormulaTable";
import { uid } from "../lib/math";
import { useStore } from "../store/Store";
import type { Formula, MethodStage } from "../types";

export function FormulaEditor() {
  const { formulaId = "" } = useParams();
  const navigate = useNavigate();
  const { formulas, getBread, saveFormula, forkFormula, setCurrentFormula, setKeeper } =
    useStore();
  const stored = formulas.find((f) => f.id === formulaId);
  const [draft, setDraft] = useState<Formula | null>(stored ?? null);
  const [savedFlash, setSavedFlash] = useState(false);

  useEffect(() => {
    setDraft(stored ?? null);
  }, [stored]);

  if (!stored || !draft) {
    return (
      <div className="panel">
        <p>Formula not found.</p>
        <Link to="/">Back</Link>
      </div>
    );
  }

  const bread = getBread(draft.breadId);

  async function save() {
    if (!draft) return;
    await saveFormula(draft);
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 1400);
  }

  function updateStage(id: string, patch: Partial<MethodStage>) {
    setDraft((prev) =>
      prev
        ? {
            ...prev,
            stages: prev.stages.map((s) => (s.id === id ? { ...s, ...patch } : s)),
          }
        : prev,
    );
  }

  function addStage() {
    setDraft((prev) =>
      prev
        ? {
            ...prev,
            stages: [
              ...prev.stages,
              {
                id: uid("stage"),
                title: "New stage",
                instruction: "Describe what to do.",
                durationMin: 10,
              },
            ],
          }
        : prev,
    );
  }

  function removeStage(id: string) {
    setDraft((prev) =>
      prev ? { ...prev, stages: prev.stages.filter((s) => s.id !== id) } : prev,
    );
  }

  async function onFork(e: FormEvent) {
    e.preventDefault();
    const forked = await forkFormula(draft!, {
      name: `${draft!.name} · fork`,
      hypothesis: draft!.hypothesis || "Experiment from editor",
    });
    navigate(`/formulas/${forked.id}`);
  }

  return (
    <div>
      <p className="muted" style={{ marginBottom: "0.35rem" }}>
        <Link to="/">Library</Link>
        {bread ? (
          <>
            {" "}
            / <Link to={`/breads/${bread.id}`}>{bread.name}</Link>
          </>
        ) : null}{" "}
        / {draft.name}
      </p>
      <h1 className="page-title">{draft.name}</h1>
      <p className="page-lead">
        Edit baker’s percentages and grams live. Flour is 100%. Preferment
        hydration is counted in true hydration.
      </p>

      <div className="stack-actions">
        <button type="button" className="btn btn-primary" onClick={() => void save()}>
          {savedFlash ? "Saved" : "Save formula"}
        </button>
        <Link className="btn btn-ghost" to={`/bake/${draft.id}`}>
          Bake this
        </Link>
        <button
          type="button"
          className="btn btn-warm"
          onClick={() => void setCurrentFormula(draft.id)}
        >
          Promote to current
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => void setKeeper(draft.id, !draft.isKeeper)}
        >
          {draft.isKeeper ? "Unmark keeper" : "Mark keeper"}
        </button>
        <button type="button" className="btn btn-ghost" onClick={onFork}>
          Duplicate / fork
        </button>
      </div>

      <div className="two-col">
        <div>
          <div className="panel">
            <div className="field">
              <label htmlFor="fname">Name</label>
              <input
                id="fname"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="fhyp">Hypothesis</label>
              <textarea
                id="fhyp"
                rows={2}
                value={draft.hypothesis ?? ""}
                onChange={(e) => setDraft({ ...draft, hypothesis: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="fflour">Total flour (g)</label>
              <input
                id="fflour"
                type="number"
                min={1}
                value={draft.totalFlourG}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    totalFlourG: Math.max(1, Number(e.target.value) || 1),
                  })
                }
              />
            </div>
            <FormulaSummary formula={draft} />
            <div style={{ marginTop: "1rem" }}>
              <FormulaTable
                formula={draft}
                editable
                onChange={(next) => setDraft(next)}
              />
            </div>
          </div>
        </div>

        <div>
          <div className="panel">
            <h2 style={{ marginTop: 0, fontFamily: "var(--font-display)", fontSize: "1.35rem" }}>
              Method stages
            </h2>
            <div className="stage-list">
              {draft.stages.map((stage, index) => (
                <div key={stage.id} className="stage-item">
                  <div className="stage-num">{index + 1}</div>
                  <div style={{ display: "grid", gap: "0.45rem" }}>
                    <input
                      type="text"
                      value={stage.title}
                      onChange={(e) => updateStage(stage.id, { title: e.target.value })}
                    />
                    <textarea
                      rows={2}
                      value={stage.instruction}
                      onChange={(e) =>
                        updateStage(stage.id, { instruction: e.target.value })
                      }
                    />
                    <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                      <label className="muted" htmlFor={`dur-${stage.id}`}>
                        Minutes
                      </label>
                      <input
                        id={`dur-${stage.id}`}
                        type="number"
                        style={{ width: "5rem" }}
                        value={stage.durationMin ?? 0}
                        onChange={(e) =>
                          updateStage(stage.id, {
                            durationMin: Number(e.target.value) || 0,
                          })
                        }
                      />
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => removeStage(stage.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="stack-actions">
              <button type="button" className="btn btn-ghost btn-sm" onClick={addStage}>
                Add stage
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

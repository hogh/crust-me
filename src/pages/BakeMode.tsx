import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { GradeFields } from "../components/GradeFields";
import { gramsFor, sortedIngredients } from "../lib/math";
import { useStore } from "../store/Store";
import type { Grade } from "../types";

type Phase = "measure" | "stages" | "grade";

const defaultGrade: Grade = {
  crumb: 3,
  crust: 3,
  flavor: 3,
  handling: 3,
  bakeAgain: 3,
};

export function BakeMode() {
  const { formulaId = "" } = useParams();
  const navigate = useNavigate();
  const { formulas, getBread, createBake, saveFormula } = useStore();
  const formula = formulas.find((f) => f.id === formulaId);
  const bread = formula ? getBread(formula.breadId) : undefined;

  const [phase, setPhase] = useState<Phase>("measure");
  const [stageIndex, setStageIndex] = useState(0);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [grade, setGrade] = useState<Grade>(defaultGrade);
  const [whatHappened, setWhatHappened] = useState("");
  const [whatNext, setWhatNext] = useState("");
  const [doughTempC, setDoughTempC] = useState("");
  const [roomTempC, setRoomTempC] = useState("");
  const [ovenTempC, setOvenTempC] = useState("");

  const ingredients = useMemo(
    () => (formula ? sortedIngredients(formula.ingredients) : []),
    [formula],
  );

  if (!formula || !bread) {
    return (
      <div className="app-shell">
        <div className="panel">
          <p>Formula not found.</p>
          <Link to="/">Back</Link>
        </div>
      </div>
    );
  }

  const stage = formula.stages[stageIndex];

  async function finishBake() {
    const activeFormula = formula;
    const activeBread = bread;
    if (!activeFormula || !activeBread) return;

    const bake = await createBake({
      breadId: activeBread.id,
      formula: activeFormula,
      grade,
      whatHappened: whatHappened.trim() || "Logged without notes.",
      whatNext: whatNext.trim(),
      doughTempC: doughTempC ? Number(doughTempC) : undefined,
      roomTempC: roomTempC ? Number(roomTempC) : undefined,
      ovenTempC: ovenTempC ? Number(ovenTempC) : undefined,
    });

    if (whatNext.trim() && !activeFormula.hypothesis) {
      await saveFormula({ ...activeFormula, hypothesis: whatNext.trim() });
    }

    navigate(`/breads/${bake.breadId}`);
  }

  return (
    <div className="bake-mode">
      <div className="bake-mode-inner">
        <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem" }}>
          <div>
            <div style={{ color: "#8fd4cb", fontSize: "0.85rem", fontWeight: 600 }}>
              Bake mode · {bread.name}
            </div>
            <h1>{formula.name}</h1>
          </div>
          <Link className="btn btn-ghost btn-sm" to={`/breads/${bread.id}`} style={{ color: "#eef5f2", borderColor: "#2a3d36" }}>
            Exit
          </Link>
        </div>

        <div className="progress-dots" aria-hidden="true">
          <span className={phase === "measure" ? "on" : "done"} />
          <span
            className={
              phase === "stages" ? "on" : phase === "grade" ? "done" : ""
            }
          />
          <span className={phase === "grade" ? "on" : ""} />
        </div>

        {phase === "measure" ? (
          <section>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem" }}>
              Measuring sheet
            </h2>
            <p style={{ color: "#c9d8d2" }}>
              Check off each weight before you mix. Flour total {formula.totalFlourG} g.
            </p>
            <ul className="measure-list">
              {ingredients.map((ing) => (
                <li key={ing.id}>
                  <label style={{ display: "flex", gap: "0.7rem", alignItems: "center" }}>
                    <input
                      type="checkbox"
                      checked={!!checked[ing.id]}
                      onChange={(e) =>
                        setChecked((prev) => ({ ...prev, [ing.id]: e.target.checked }))
                      }
                    />
                    <span>{ing.name}</span>
                  </label>
                  <span className="grams">
                    {gramsFor(ing, formula.totalFlourG)} g
                  </span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setPhase("stages")}
            >
              Start stages
            </button>
          </section>
        ) : null}

        {phase === "stages" && stage ? (
          <section>
            <div className="muted" style={{ color: "#8aa399" }}>
              Stage {stageIndex + 1} of {formula.stages.length}
              {stage.durationMin ? ` · ~${stage.durationMin} min` : ""}
            </div>
            <div className="bake-stage-card">
              <h2>{stage.title}</h2>
              <p>{stage.instruction}</p>
            </div>
            <div className="stack-actions">
              <button
                type="button"
                className="btn btn-ghost"
                style={{ color: "#eef5f2", borderColor: "#2a3d36" }}
                disabled={stageIndex === 0}
                onClick={() => setStageIndex((i) => Math.max(0, i - 1))}
              >
                Back
              </button>
              {stageIndex < formula.stages.length - 1 ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setStageIndex((i) => i + 1)}
                >
                  Next stage
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setPhase("grade")}
                >
                  Grade this bake
                </button>
              )}
            </div>
          </section>
        ) : null}

        {phase === "grade" ? (
          <section>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem" }}>
              Grade the loaf
            </h2>
            <div
              className="panel"
              style={{ background: "#1a2924", borderColor: "#2a3d36", color: "#eef5f2" }}
            >
              <GradeFields grade={grade} onChange={setGrade} />
              <div className="field">
                <label htmlFor="happened">What happened</label>
                <textarea
                  id="happened"
                  rows={3}
                  value={whatHappened}
                  onChange={(e) => setWhatHappened(e.target.value)}
                  placeholder="Crumb, flavor, handling, surprises…"
                />
              </div>
              <div className="field">
                <label htmlFor="next">What I’d change next</label>
                <textarea
                  id="next"
                  rows={2}
                  value={whatNext}
                  onChange={(e) => setWhatNext(e.target.value)}
                  placeholder="Becomes the next fork hypothesis"
                />
              </div>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="dough-t">Dough °C</label>
                  <input
                    id="dough-t"
                    type="number"
                    value={doughTempC}
                    onChange={(e) => setDoughTempC(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="room-t">Room °C</label>
                  <input
                    id="room-t"
                    type="number"
                    value={roomTempC}
                    onChange={(e) => setRoomTempC(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="oven-t">Oven °C</label>
                  <input
                    id="oven-t"
                    type="number"
                    value={ovenTempC}
                    onChange={(e) => setOvenTempC(e.target.value)}
                  />
                </div>
              </div>
              <button type="button" className="btn btn-primary" onClick={() => void finishBake()}>
                Save bake to timeline
              </button>
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}

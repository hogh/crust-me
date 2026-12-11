import { useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FormulaSummary } from "../components/FormulaSummary";
import { FormulaTable } from "../components/FormulaTable";
import { GradePills } from "../components/GradeFields";
import { RecipePhotos } from "../components/RecipePhotos";
import { averageGrade } from "../lib/math";
import { useStore } from "../store/Store";

export function BreadHome() {
  const { breadId = "" } = useParams();
  const navigate = useNavigate();
  const {
    getBread,
    formulasForBread,
    bakesForBread,
    currentFormula,
    forkFormula,
    setCurrentFormula,
    setKeeper,
  } = useStore();

  const bread = getBread(breadId);
  const formulas = formulasForBread(breadId);
  const bakes = bakesForBread(breadId);
  const current = currentFormula(breadId);

  const [forkOpen, setForkOpen] = useState(false);
  const [forkName, setForkName] = useState("");
  const [forkHypothesis, setForkHypothesis] = useState("");
  const [compareA, setCompareA] = useState("");
  const [compareB, setCompareB] = useState("");

  const experiments = useMemo(
    () => formulas.filter((f) => !f.isCurrent),
    [formulas],
  );

  if (!bread) {
    return (
      <div className="panel">
        <p>Bread not found.</p>
        <Link to="/">Back to library</Link>
      </div>
    );
  }

  async function onFork(e: FormEvent) {
    e.preventDefault();
    if (!current) return;
    const forked = await forkFormula(current, {
      name: forkName || `${current.name} · experiment`,
      hypothesis: forkHypothesis || "Change one variable and learn.",
    });
    setForkOpen(false);
    setForkName("");
    setForkHypothesis("");
    navigate(`/formulas/${forked.id}`);
  }

  return (
    <div>
      <p className="muted" style={{ marginBottom: "0.35rem" }}>
        <Link to="/">Library</Link> / {bread.name}
      </p>
      <h1 className="page-title">{bread.name}</h1>
      <p className="page-lead">
        {bread.style}. {bread.description}
      </p>

      <div className="stack-actions">
        {current ? (
          <>
            <Link className="btn btn-primary" to={`/bake/${current.id}`}>
              Bake current
            </Link>
            <Link className="btn btn-ghost" to={`/formulas/${current.id}`}>
              Edit formula
            </Link>
            <button
              type="button"
              className="btn btn-warm"
              onClick={() => setForkOpen((v) => !v)}
            >
              Fork experiment
            </button>
          </>
        ) : null}
      </div>

      <RecipePhotos
        breadId={bread.id}
        hasCrustImage={bread.hasCrustImage}
        hasCrumbImage={bread.hasCrumbImage}
        updatedAt={bread.updatedAt}
      />

      {forkOpen && current ? (
        <form className="panel" onSubmit={onFork} style={{ marginBottom: "1rem" }}>
          <h3 style={{ marginTop: 0, fontFamily: "var(--font-display)" }}>
            Fork from {current.name}
          </h3>
          <p className="muted">
            Change one thing when you can. The hypothesis becomes the thread
            connecting this attempt to the next.
          </p>
          <div className="field">
            <label htmlFor="fork-name">Formula name</label>
            <input
              id="fork-name"
              value={forkName}
              onChange={(e) => setForkName(e.target.value)}
              placeholder="v4 · +2% whole wheat"
            />
          </div>
          <div className="field">
            <label htmlFor="fork-hyp">Hypothesis</label>
            <textarea
              id="fork-hyp"
              rows={2}
              value={forkHypothesis}
              onChange={(e) => setForkHypothesis(e.target.value)}
              placeholder="What are you testing?"
            />
          </div>
          <div className="stack-actions">
            <button type="submit" className="btn btn-primary">
              Create fork
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setForkOpen(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      <div className="two-col">
        <section className="section">
          <div className="section-head">
            <h2>Current formula</h2>
            {current?.isKeeper ? <span className="pill pill-warm">Keeper</span> : null}
          </div>
          {current ? (
            <div className="panel">
              <h3 style={{ marginTop: 0, fontFamily: "var(--font-display)" }}>
                {current.name}
              </h3>
              {current.hypothesis ? (
                <p className="muted">{current.hypothesis}</p>
              ) : null}
              <FormulaSummary formula={current} />
              <div style={{ marginTop: "1rem" }}>
                <FormulaTable formula={current} />
              </div>
              <div className="stack-actions">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => void setKeeper(current.id, !current.isKeeper)}
                >
                  {current.isKeeper ? "Unmark keeper" : "Mark keeper"}
                </button>
                <Link className="btn btn-sm btn-primary" to={`/formulas/${current.id}`}>
                  Open editor
                </Link>
              </div>
            </div>
          ) : (
            <p className="empty-hint">No formula yet.</p>
          )}

          <div className="section-head" style={{ marginTop: "1.5rem" }}>
            <h2>Experiments</h2>
          </div>
          {experiments.length === 0 ? (
            <p className="empty-hint">No forks yet. Fork the current formula to test a change.</p>
          ) : (
            <div className="timeline">
              {experiments.map((f) => (
                <div key={f.id} className="panel" style={{ marginTop: 0 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "0.75rem",
                      flexWrap: "wrap",
                    }}
                  >
                    <div>
                      <strong style={{ fontFamily: "var(--font-display)", fontSize: "1.15rem" }}>
                        {f.name}
                      </strong>
                      <p className="muted" style={{ margin: "0.25rem 0 0" }}>
                        {f.hypothesis || "No hypothesis"}
                      </p>
                    </div>
                    <div className="stack-actions" style={{ margin: 0 }}>
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost"
                        onClick={() => void setCurrentFormula(f.id)}
                      >
                        Promote
                      </button>
                      <Link className="btn btn-sm btn-primary" to={`/formulas/${f.id}`}>
                        Edit
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="section">
          <div className="section-head">
            <h2>Bake timeline</h2>
          </div>
          {bakes.length === 0 ? (
            <p className="empty-hint">No bakes logged yet.</p>
          ) : (
            <div className="timeline">
              {bakes.map((bake) => (
                <article key={bake.id} className="bake-row">
                  <div>
                    <div className="bake-score">{averageGrade(bake.grade)}</div>
                    <div className="muted" style={{ fontSize: "0.8rem" }}>
                      {bake.date}
                    </div>
                  </div>
                  <div>
                    <strong>{bake.formulaSnapshot.name}</strong>
                    <GradePills grade={bake.grade} />
                    <p style={{ margin: "0.45rem 0 0.2rem" }}>{bake.whatHappened}</p>
                    {bake.whatNext ? (
                      <p className="muted" style={{ margin: 0 }}>
                        Next: {bake.whatNext}
                      </p>
                    ) : null}
                  </div>
                  <Link className="btn btn-ghost btn-sm" to={`/formulas/${bake.formulaId}`}>
                    Formula
                  </Link>
                </article>
              ))}
            </div>
          )}

          {formulas.length >= 2 ? (
            <div className="panel" style={{ marginTop: "1rem" }}>
              <h3 style={{ marginTop: 0, fontFamily: "var(--font-display)" }}>
                Compare formulas
              </h3>
              <div className="field">
                <label htmlFor="cmp-a">A</label>
                <select
                  id="cmp-a"
                  value={compareA || formulas[0]?.id}
                  onChange={(e) => setCompareA(e.target.value)}
                >
                  {formulas.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="cmp-b">B</label>
                <select
                  id="cmp-b"
                  value={compareB || formulas[1]?.id}
                  onChange={(e) => setCompareB(e.target.value)}
                >
                  {formulas.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>
              <Link
                className="btn btn-primary btn-sm"
                to={`/compare?a=${compareA || formulas[0].id}&b=${compareB || formulas[1].id}`}
              >
                Open compare
              </Link>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}

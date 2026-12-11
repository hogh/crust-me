import { Link } from "react-router-dom";
import { InstallHint } from "../components/InstallHint";
import { useStore } from "../store/Store";
import { averageGrade, trueHydrationPercent } from "../lib/math";

export function Library() {
  const { breads, formulasForBread, bakesForBread, currentFormula, resetSampleData } =
    useStore();

  return (
    <div>
      <section className="hero">
        <div className="hero-copy">
          <div className="hero-kicker">Baker’s percentage lab</div>
          <h1>Crust Me</h1>
          <p>
            One main bread. Many attempts. Grade what you bake, fork what you
            change, and keep the keeper — on your phone, tablet, or kitchen
            counter.
          </p>
          <div className="stack-actions">
            <Link className="btn btn-primary" to="/breads/new">
              Start a bread
            </Link>
            {breads[0] ? (
              <Link className="btn btn-ghost" to={`/breads/${breads[0].id}`}>
                Open {breads[0].name}
              </Link>
            ) : null}
          </div>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="hero-visual-caption">Soft wheat · graded lineage</div>
        </div>
      </section>

      <InstallHint />

      <div className="sample-banner">
        <span>
          Sample data is stored on this device. Skagenslapper is seeded so you
          can explore the full loop.
        </span>
        <button type="button" className="btn btn-sm btn-ghost" onClick={resetSampleData}>
          Reset sample
        </button>
      </div>

      <section className="section">
        <div className="section-head">
          <h2>Your breads</h2>
          <Link className="btn btn-ghost btn-sm" to="/breads/new">
            Add
          </Link>
        </div>
        {breads.length === 0 ? (
          <p className="empty-hint">No breads yet. Create your first main bread.</p>
        ) : (
          <div className="bread-grid">
            {breads.map((bread) => {
              const current = currentFormula(bread.id);
              const bakes = bakesForBread(bread.id);
              const formulas = formulasForBread(bread.id);
              const best = bakes.reduce(
                (max, b) => Math.max(max, averageGrade(b.grade)),
                0,
              );
              return (
                <Link key={bread.id} className="bread-card" to={`/breads/${bread.id}`}>
                  <h3>{bread.name}</h3>
                  <p className="muted" style={{ margin: 0 }}>
                    {bread.style}
                  </p>
                  <div className="pill-row">
                    {current ? (
                      <span className="pill pill-accent">
                        {trueHydrationPercent(
                          current.ingredients,
                          current.totalFlourG,
                        )}
                        % hyd.
                      </span>
                    ) : null}
                    <span className="pill">{formulas.length} formulas</span>
                    <span className="pill">{bakes.length} bakes</span>
                    {best > 0 ? (
                      <span className="pill pill-warm">best {best}</span>
                    ) : null}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

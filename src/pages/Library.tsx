import { Link } from "react-router-dom";
import { InstallHint } from "../components/InstallHint";
import { useStore } from "../store/Store";
import { averageGrade, trueHydrationPercent } from "../lib/math";

export function Library() {
  const { breads, formulasForBread, bakesForBread, currentFormula, resetSampleData } =
    useStore();

  return (
    <div>
      <h1 className="page-title">Library</h1>
      <p className="page-lead">
        Your breads and formulas, synced across devices. Open a bread to edit,
        fork, bake, and grade.
      </p>

      <InstallHint />

      <div className="sample-banner">
        <span>
          Recipes live in Postgres on Coolify, so phone and laptop share the same
          library. Sample Skagenslapper data is seeded when the database is empty.
        </span>
        <button
          type="button"
          className="btn btn-sm btn-ghost"
          onClick={() => void resetSampleData()}
        >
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

import { Link, useSearchParams } from "react-router-dom";
import { FormulaSummary } from "../components/FormulaSummary";
import { formulaDiff } from "../lib/math";
import { useStore } from "../store/Store";

export function Compare() {
  const [params] = useSearchParams();
  const { formulas, getBread } = useStore();
  const a = formulas.find((f) => f.id === params.get("a"));
  const b = formulas.find((f) => f.id === params.get("b"));

  if (!a || !b) {
    return (
      <div className="panel">
        <p>Select two formulas to compare.</p>
        <Link to="/">Back</Link>
      </div>
    );
  }

  const bread = getBread(a.breadId);
  const diffs = formulaDiff(a, b).filter(
    (d) => d.aPercent !== d.bPercent,
  );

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
        / Compare
      </p>
      <h1 className="page-title">Compare</h1>
      <p className="page-lead">
        Side-by-side baker’s percentages so you can see what actually changed
        between approaches.
      </p>

      <div className="compare-grid">
        <div className="panel">
          <h2 style={{ marginTop: 0, fontFamily: "var(--font-display)", fontSize: "1.35rem" }}>
            {a.name}
          </h2>
          <p className="muted">{a.hypothesis}</p>
          <FormulaSummary formula={a} />
        </div>
        <div className="panel">
          <h2 style={{ marginTop: 0, fontFamily: "var(--font-display)", fontSize: "1.35rem" }}>
            {b.name}
          </h2>
          <p className="muted">{b.hypothesis}</p>
          <FormulaSummary formula={b} />
        </div>
      </div>

      <section className="section" style={{ marginTop: "1.25rem" }}>
        <div className="section-head">
          <h2>What changed</h2>
        </div>
        <div className="panel">
          {diffs.length === 0 ? (
            <p className="empty-hint">No ingredient percentage differences.</p>
          ) : (
            <table className="formula-table">
              <thead>
                <tr>
                  <th>Ingredient</th>
                  <th>A %</th>
                  <th>B %</th>
                  <th>Δ</th>
                </tr>
              </thead>
              <tbody>
                {diffs.map((d) => {
                  const delta =
                    d.aPercent != null && d.bPercent != null
                      ? Math.round((d.bPercent - d.aPercent) * 10) / 10
                      : null;
                  return (
                    <tr key={d.name}>
                      <td>{d.name}</td>
                      <td style={{ fontFamily: "var(--font-mono)" }}>
                        {d.aPercent ?? "—"}
                      </td>
                      <td style={{ fontFamily: "var(--font-mono)" }}>
                        {d.bPercent ?? "—"}
                      </td>
                      <td
                        className={
                          delta == null
                            ? undefined
                            : delta > 0
                              ? "diff-up"
                              : delta < 0
                                ? "diff-down"
                                : undefined
                        }
                        style={{ fontFamily: "var(--font-mono)" }}
                      >
                        {delta == null ? "—" : delta > 0 ? `+${delta}` : delta}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}

import type { Formula } from "../types";
import {
  addedWaterPercent,
  doughWeightG,
  prefermentedFlourPercent,
  trueHydrationPercent,
} from "../lib/math";

export function FormulaSummary({ formula }: { formula: Formula }) {
  return (
    <div className="stats" aria-label="Formula summary">
      <div className="stat">
        <div className="stat-value">{addedWaterPercent(formula.ingredients)}%</div>
        <div className="stat-label">Added water</div>
      </div>
      <div className="stat">
        <div className="stat-value">
          {trueHydrationPercent(formula.ingredients, formula.totalFlourG)}%
        </div>
        <div className="stat-label">True hydration</div>
      </div>
      <div className="stat">
        <div className="stat-value">{doughWeightG(formula.ingredients, formula.totalFlourG)} g</div>
        <div className="stat-label">Dough weight</div>
      </div>
      <div className="stat">
        <div className="stat-value">
          {prefermentedFlourPercent(formula.ingredients, formula.totalFlourG)}%
        </div>
        <div className="stat-label">Prefermented flour</div>
      </div>
    </div>
  );
}

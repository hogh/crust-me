import type { Formula, Grade, Ingredient } from "../types";

export function uid(prefix = "id"): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

export function flourIngredients(ingredients: Ingredient[]): Ingredient[] {
  return ingredients.filter((i) => i.role === "flour");
}

export function totalFlourPercent(ingredients: Ingredient[]): number {
  return flourIngredients(ingredients).reduce((s, i) => s + i.percent, 0);
}

/** Flour grams contributed by preferments (levain etc). */
export function prefermentFlourG(ingredients: Ingredient[], totalFlourG: number): number {
  return ingredients
    .filter((i) => i.role === "preferment")
    .reduce((sum, i) => {
      const hyd = i.prefermentHydration ?? 100;
      const prefermentWeight = (i.percent / 100) * totalFlourG;
      const flourFraction = 100 / (100 + hyd);
      return sum + prefermentWeight * flourFraction;
    }, 0);
}

export function prefermentWaterG(ingredients: Ingredient[], totalFlourG: number): number {
  return ingredients
    .filter((i) => i.role === "preferment")
    .reduce((sum, i) => {
      const hyd = i.prefermentHydration ?? 100;
      const prefermentWeight = (i.percent / 100) * totalFlourG;
      const waterFraction = hyd / (100 + hyd);
      return sum + prefermentWeight * waterFraction;
    }, 0);
}

export function liquidG(ingredients: Ingredient[], totalFlourG: number): number {
  return ingredients
    .filter((i) => i.role === "liquid")
    .reduce((sum, i) => sum + (i.percent / 100) * totalFlourG, 0);
}

export function gramsFor(ingredient: Ingredient, totalFlourG: number): number {
  return Math.round(((ingredient.percent / 100) * totalFlourG) * 10) / 10;
}

export function percentFromGrams(grams: number, totalFlourG: number): number {
  if (totalFlourG <= 0) return 0;
  return Math.round((grams / totalFlourG) * 1000) / 10;
}

export function addedWaterPercent(ingredients: Ingredient[]): number {
  return ingredients.filter((i) => i.role === "liquid").reduce((s, i) => s + i.percent, 0);
}

export function trueHydrationPercent(ingredients: Ingredient[], totalFlourG: number): number {
  const water = liquidG(ingredients, totalFlourG) + prefermentWaterG(ingredients, totalFlourG);
  const flour = totalFlourG + prefermentFlourG(ingredients, totalFlourG);
  if (flour <= 0) return 0;
  return Math.round((water / flour) * 1000) / 10;
}

export function prefermentedFlourPercent(ingredients: Ingredient[], totalFlourG: number): number {
  const pf = prefermentFlourG(ingredients, totalFlourG);
  if (totalFlourG <= 0) return 0;
  return Math.round((pf / totalFlourG) * 1000) / 10;
}

export function doughWeightG(ingredients: Ingredient[], totalFlourG: number): number {
  return Math.round(
    ingredients.reduce((sum, i) => sum + gramsFor(i, totalFlourG), 0) * 10,
  ) / 10;
}

export function scaleFormula(formula: Formula, totalFlourG: number): Formula {
  return { ...formula, totalFlourG, updatedAt: new Date().toISOString() };
}

export function averageGrade(grade: Grade): number {
  const vals = [grade.crumb, grade.crust, grade.flavor, grade.handling, grade.bakeAgain];
  return Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10;
}

export function roleOrder(role: Ingredient["role"]): number {
  const order: Record<Ingredient["role"], number> = {
    flour: 0,
    liquid: 1,
    preferment: 2,
    salt: 3,
    yeast: 4,
    inclusion: 5,
    other: 6,
  };
  return order[role];
}

export function sortedIngredients(ingredients: Ingredient[]): Ingredient[] {
  return [...ingredients].sort((a, b) => roleOrder(a.role) - roleOrder(b.role));
}

export function formulaDiff(
  a: Formula,
  b: Formula,
): { name: string; aPercent: number | null; bPercent: number | null }[] {
  const names = new Set([...a.ingredients.map((i) => i.name), ...b.ingredients.map((i) => i.name)]);
  return [...names].map((name) => {
    const ai = a.ingredients.find((i) => i.name === name);
    const bi = b.ingredients.find((i) => i.name === name);
    return {
      name,
      aPercent: ai ? ai.percent : null,
      bPercent: bi ? bi.percent : null,
    };
  });
}

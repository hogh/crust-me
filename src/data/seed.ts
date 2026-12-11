import type { AppData, Bake, Bread, Formula } from "../types";
import { uid } from "../lib/math";

const now = () => new Date().toISOString();

export function createSeedData(): AppData {
  const breadId = uid("bread");
  const f1 = uid("formula");
  const f2 = uid("formula");
  const f3 = uid("formula");
  const t0 = now();

  const bread: Bread = {
    id: breadId,
    name: "Skagenslapper",
    style: "Soft wheat flatbread · Skagen style",
    description:
      "A soft, slightly enriched wheat bread with a tender crumb — the main lineage for lapper experiments.",
    createdAt: t0,
    updatedAt: t0,
  };

  const baseStages = [
    {
      id: uid("stage"),
      title: "Mix",
      instruction: "Combine flours and water. Mix until no dry flour remains.",
      durationMin: 5,
    },
    {
      id: uid("stage"),
      title: "Autolyse",
      instruction: "Rest covered. Dough should feel relaxed and cohesive.",
      durationMin: 30,
    },
    {
      id: uid("stage"),
      title: "Add levain & salt",
      instruction: "Work in levain, then salt, until smooth and elastic.",
      durationMin: 8,
    },
    {
      id: uid("stage"),
      title: "Bulk fermentation",
      instruction: "Bulk until ~50–70% rise. Two gentle folds in the first hour.",
      durationMin: 180,
    },
    {
      id: uid("stage"),
      title: "Divide & shape",
      instruction: "Divide, rest 15 min, then shape into lapper. Place on floured cloth.",
      durationMin: 25,
    },
    {
      id: uid("stage"),
      title: "Final proof",
      instruction: "Proof until soft and slightly jiggly. Finger poke springs back slowly.",
      durationMin: 45,
    },
    {
      id: uid("stage"),
      title: "Bake",
      instruction: "Bake hot until lightly golden. Steam for the first 10 minutes if using a deck/dutch setup.",
      durationMin: 22,
    },
    {
      id: uid("stage"),
      title: "Cool",
      instruction: "Cool on a rack at least 30 minutes before scoring the bake.",
      durationMin: 30,
    },
  ];

  const formulaV1: Formula = {
    id: f1,
    breadId,
    name: "v1 · baseline",
    hypothesis: "Establish a workable soft lapper formula at moderate hydration.",
    parentFormulaId: null,
    isCurrent: false,
    isKeeper: false,
    totalFlourG: 500,
    ingredients: [
      { id: uid("ing"), name: "Bread flour", role: "flour", percent: 90 },
      { id: uid("ing"), name: "Whole wheat", role: "flour", percent: 10 },
      { id: uid("ing"), name: "Water", role: "liquid", percent: 68 },
      {
        id: uid("ing"),
        name: "Levain",
        role: "preferment",
        percent: 20,
        prefermentHydration: 100,
      },
      { id: uid("ing"), name: "Salt", role: "salt", percent: 2 },
      { id: uid("ing"), name: "Butter", role: "inclusion", percent: 4 },
    ],
    stages: baseStages.map((s) => ({ ...s, id: uid("stage") })),
    createdAt: t0,
    updatedAt: t0,
  };

  const formulaV2: Formula = {
    id: f2,
    breadId,
    name: "v2 · higher hydration",
    hypothesis: "+4% water for a softer, more open crumb without losing shape.",
    parentFormulaId: f1,
    isCurrent: false,
    isKeeper: false,
    totalFlourG: 500,
    ingredients: [
      { id: uid("ing"), name: "Bread flour", role: "flour", percent: 90 },
      { id: uid("ing"), name: "Whole wheat", role: "flour", percent: 10 },
      { id: uid("ing"), name: "Water", role: "liquid", percent: 72 },
      {
        id: uid("ing"),
        name: "Levain",
        role: "preferment",
        percent: 20,
        prefermentHydration: 100,
      },
      { id: uid("ing"), name: "Salt", role: "salt", percent: 2 },
      { id: uid("ing"), name: "Butter", role: "inclusion", percent: 4 },
    ],
    stages: baseStages.map((s) => ({ ...s, id: uid("stage") })),
    createdAt: t0,
    updatedAt: t0,
  };

  const formulaV3: Formula = {
    id: f3,
    breadId,
    name: "v3 · overnight cold bulk",
    hypothesis: "Cold overnight bulk for deeper flavor; keep 72% water from v2.",
    parentFormulaId: f2,
    isCurrent: true,
    isKeeper: true,
    totalFlourG: 500,
    ingredients: [
      { id: uid("ing"), name: "Bread flour", role: "flour", percent: 85 },
      { id: uid("ing"), name: "Whole wheat", role: "flour", percent: 15 },
      { id: uid("ing"), name: "Water", role: "liquid", percent: 72 },
      {
        id: uid("ing"),
        name: "Levain",
        role: "preferment",
        percent: 18,
        prefermentHydration: 100,
      },
      { id: uid("ing"), name: "Salt", role: "salt", percent: 2.1 },
      { id: uid("ing"), name: "Butter", role: "inclusion", percent: 5 },
    ],
    stages: [
      {
        id: uid("stage"),
        title: "Mix",
        instruction: "Combine flours and water. Mix until no dry flour remains.",
        durationMin: 5,
      },
      {
        id: uid("stage"),
        title: "Autolyse",
        instruction: "Rest covered 20–30 minutes.",
        durationMin: 25,
      },
      {
        id: uid("stage"),
        title: "Add levain & salt",
        instruction: "Incorporate levain and salt, then butter until glossy.",
        durationMin: 10,
      },
      {
        id: uid("stage"),
        title: "Bulk · room",
        instruction: "1–2 folds in the first hour, then move to the fridge.",
        durationMin: 90,
      },
      {
        id: uid("stage"),
        title: "Bulk · cold overnight",
        instruction: "Cold bulk 10–14 hours until dough has risen ~40–60%.",
        durationMin: 720,
      },
      {
        id: uid("stage"),
        title: "Divide & shape",
        instruction: "Divide cold, rest 15 min, shape lapper.",
        durationMin: 25,
      },
      {
        id: uid("stage"),
        title: "Final proof",
        instruction: "Proof at room temp until soft and ready.",
        durationMin: 60,
      },
      {
        id: uid("stage"),
        title: "Bake",
        instruction: "Bake until lightly golden with a soft set crumb.",
        durationMin: 22,
      },
      {
        id: uid("stage"),
        title: "Cool",
        instruction: "Cool before grading flavor and crumb.",
        durationMin: 30,
      },
    ],
    createdAt: t0,
    updatedAt: t0,
  };

  const bake1: Bake = {
    id: uid("bake"),
    breadId,
    formulaId: f1,
    formulaSnapshot: structuredClone(formulaV1),
    date: "2026-02-14",
    grade: { crumb: 3, crust: 3, flavor: 3, handling: 4, bakeAgain: 3 },
    whatHappened: "Workable but a bit tight. Good shape, mild flavor.",
    whatNext: "Try higher hydration.",
    doughTempC: 24,
    roomTempC: 21,
    ovenTempC: 230,
    createdAt: t0,
  };

  const bake2: Bake = {
    id: uid("bake"),
    breadId,
    formulaId: f2,
    formulaSnapshot: structuredClone(formulaV2),
    date: "2026-02-28",
    grade: { crumb: 4, crust: 3, flavor: 3, handling: 3, bakeAgain: 4 },
    whatHappened: "Softer crumb, slightly stickier to shape. Better eating quality.",
    whatNext: "Keep hydration; push flavor with cold bulk.",
    doughTempC: 25,
    roomTempC: 22,
    ovenTempC: 230,
    createdAt: t0,
  };

  const bake3: Bake = {
    id: uid("bake"),
    breadId,
    formulaId: f3,
    formulaSnapshot: structuredClone(formulaV3),
    date: "2026-03-08",
    grade: { crumb: 4, crust: 4, flavor: 5, handling: 4, bakeAgain: 5 },
    whatHappened: "Best flavor so far. Soft lapper with gentle tang. Keeper.",
    whatNext: "Repeat as Current; maybe nudge whole wheat to 18% next.",
    doughTempC: 23,
    roomTempC: 20,
    ovenTempC: 225,
    createdAt: t0,
  };

  return {
    breads: [bread],
    formulas: [formulaV1, formulaV2, formulaV3],
    bakes: [bake1, bake2, bake3],
  };
}

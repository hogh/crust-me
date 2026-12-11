export type IngredientRole =
  | "flour"
  | "liquid"
  | "preferment"
  | "salt"
  | "yeast"
  | "inclusion"
  | "other";

export type Ingredient = {
  id: string;
  name: string;
  role: IngredientRole;
  /** Baker's % of total flour. For flour rows, these sum to 100. */
  percent: number;
  /** Preferment hydration % (only for preferment role). Default 100. */
  prefermentHydration?: number;
  /** Fraction of preferment that is flour contribution for display; derived from hydration. */
  notes?: string;
};

export type MethodStage = {
  id: string;
  title: string;
  instruction: string;
  /** Suggested duration in minutes, optional */
  durationMin?: number;
};

export type Formula = {
  id: string;
  breadId: string;
  name: string;
  hypothesis?: string;
  parentFormulaId?: string | null;
  isCurrent: boolean;
  isKeeper: boolean;
  totalFlourG: number;
  ingredients: Ingredient[];
  stages: MethodStage[];
  createdAt: string;
  updatedAt: string;
};

export type Grade = {
  crumb: number;
  crust: number;
  flavor: number;
  handling: number;
  bakeAgain: number;
};

export type Bake = {
  id: string;
  breadId: string;
  formulaId: string;
  /** Immutable snapshot of formula at bake time */
  formulaSnapshot: Formula;
  date: string;
  grade: Grade;
  whatHappened: string;
  whatNext: string;
  photoDataUrl?: string;
  doughTempC?: number;
  roomTempC?: number;
  ovenTempC?: number;
  actualNotes?: string;
  createdAt: string;
};

export type Bread = {
  id: string;
  name: string;
  style: string;
  description: string;
  hasCrustImage?: boolean;
  hasCrumbImage?: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AppData = {
  breads: Bread[];
  formulas: Formula[];
  bakes: Bake[];
};

import type { AppData, Bake, Bread, Formula, Ingredient, MethodStage } from "../src/types";
import { createSeedData } from "../src/data/seed";
import { sql, withTransaction } from "./db";

type BreadRow = {
  id: string;
  name: string;
  style: string;
  description: string;
  has_crust_image: boolean;
  has_crumb_image: boolean;
  created_at: Date | string;
  updated_at: Date | string;
};

type FormulaRow = {
  id: string;
  bread_id: string;
  name: string;
  hypothesis: string;
  parent_formula_id: string | null;
  is_current: boolean;
  is_keeper: boolean;
  total_flour_g: number;
  ingredients: Ingredient[];
  stages: MethodStage[];
  created_at: Date | string;
  updated_at: Date | string;
};

type BakeRow = {
  id: string;
  bread_id: string;
  formula_id: string;
  formula_snapshot: Formula;
  bake_date: Date | string;
  grade: Bake["grade"];
  what_happened: string;
  what_next: string;
  dough_temp_c: number | null;
  room_temp_c: number | null;
  oven_temp_c: number | null;
  actual_notes: string | null;
  created_at: Date | string;
};

function iso(value: Date | string): string {
  if (value instanceof Date) return value.toISOString();
  return new Date(value).toISOString();
}

/** Postgres DATE / driver Date → YYYY-MM-DD (never locale strings like "Sun Mar 08"). */
function dateOnly(value: Date | string): string {
  if (typeof value === "string") {
    const match = /^(\d{4}-\d{2}-\d{2})/.exec(value.trim());
    if (match) return match[1];
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`invalid_bake_date:${String(value)}`);
  }
  return date.toISOString().slice(0, 10);
}

function mapBread(row: BreadRow): Bread {
  return {
    id: row.id,
    name: row.name,
    style: row.style,
    description: row.description,
    hasCrustImage: row.has_crust_image,
    hasCrumbImage: row.has_crumb_image,
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
  };
}

function mapFormula(row: FormulaRow): Formula {
  return {
    id: row.id,
    breadId: row.bread_id,
    name: row.name,
    hypothesis: row.hypothesis || undefined,
    parentFormulaId: row.parent_formula_id,
    isCurrent: row.is_current,
    isKeeper: row.is_keeper,
    totalFlourG: Number(row.total_flour_g),
    ingredients: row.ingredients ?? [],
    stages: row.stages ?? [],
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
  };
}

function mapBake(row: BakeRow): Bake {
  return {
    id: row.id,
    breadId: row.bread_id,
    formulaId: row.formula_id,
    formulaSnapshot: row.formula_snapshot,
    date: dateOnly(row.bake_date),
    grade: row.grade,
    whatHappened: row.what_happened,
    whatNext: row.what_next,
    doughTempC: row.dough_temp_c ?? undefined,
    roomTempC: row.room_temp_c ?? undefined,
    ovenTempC: row.oven_temp_c ?? undefined,
    actualNotes: row.actual_notes ?? undefined,
    createdAt: iso(row.created_at),
  };
}

export async function loadAppData(): Promise<AppData> {
  const [breads, formulas, bakes] = await Promise.all([
    sql<BreadRow>(
      `select id, name, style, description, has_crust_image, has_crumb_image, created_at, updated_at
       from breads order by created_at desc`,
    ),
    sql<FormulaRow>(
      `select id, bread_id, name, hypothesis, parent_formula_id, is_current, is_keeper,
              total_flour_g, ingredients, stages, created_at, updated_at
       from formulas order by updated_at desc`,
    ),
    sql<BakeRow>(
      `select id, bread_id, formula_id, formula_snapshot, bake_date, grade, what_happened,
              what_next, dough_temp_c, room_temp_c, oven_temp_c, actual_notes, created_at
       from bakes order by bake_date desc, created_at desc`,
    ),
  ]);

  return {
    breads: breads.map(mapBread),
    formulas: formulas.map(mapFormula),
    bakes: bakes.map(mapBake),
  };
}

export async function ensureSeeded(): Promise<void> {
  const rows = await sql<{ count: string }>("select count(*)::text as count from breads");
  if (Number(rows[0]?.count ?? 0) > 0) return;
  await saveAppData(createSeedData());
}

export async function saveAppData(data: AppData): Promise<AppData> {
  await withTransaction(async (query) => {
    const existingImages = await query<{
      id: string;
      crust_image: Buffer | null;
      crust_image_mime: string | null;
      crumb_image: Buffer | null;
      crumb_image_mime: string | null;
      has_crust_image: boolean;
      has_crumb_image: boolean;
    }>(
      `select id, crust_image, crust_image_mime, crumb_image, crumb_image_mime,
              has_crust_image, has_crumb_image from breads`,
    );
    const imageById = new Map(existingImages.map((row) => [row.id, row]));

    await query("delete from bakes");
    await query("delete from formulas");
    await query("delete from breads");

    for (const bread of data.breads) {
      const previous = imageById.get(bread.id);
      await query(
        `insert into breads (
           id, name, style, description,
           has_crust_image, has_crumb_image,
           crust_image, crust_image_mime, crumb_image, crumb_image_mime,
           created_at, updated_at
         ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
        [
          bread.id,
          bread.name,
          bread.style,
          bread.description,
          previous?.has_crust_image ?? Boolean(bread.hasCrustImage),
          previous?.has_crumb_image ?? Boolean(bread.hasCrumbImage),
          previous?.crust_image ?? null,
          previous?.crust_image_mime ?? null,
          previous?.crumb_image ?? null,
          previous?.crumb_image_mime ?? null,
          bread.createdAt,
          bread.updatedAt,
        ],
      );
    }

    for (const formula of data.formulas) {
      await query(
        `insert into formulas (
           id, bread_id, name, hypothesis, parent_formula_id, is_current, is_keeper,
           total_flour_g, ingredients, stages, created_at, updated_at
         ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10::jsonb,$11,$12)`,
        [
          formula.id,
          formula.breadId,
          formula.name,
          formula.hypothesis ?? "",
          formula.parentFormulaId ?? null,
          formula.isCurrent,
          formula.isKeeper,
          formula.totalFlourG,
          JSON.stringify(formula.ingredients),
          JSON.stringify(formula.stages),
          formula.createdAt,
          formula.updatedAt,
        ],
      );
    }

    for (const bake of data.bakes) {
      await query(
        `insert into bakes (
           id, bread_id, formula_id, formula_snapshot, bake_date, grade,
           what_happened, what_next, dough_temp_c, room_temp_c, oven_temp_c,
           actual_notes, created_at
         ) values ($1,$2,$3,$4::jsonb,$5,$6::jsonb,$7,$8,$9,$10,$11,$12,$13)`,
        [
          bake.id,
          bake.breadId,
          bake.formulaId,
          JSON.stringify(bake.formulaSnapshot),
          bake.date,
          JSON.stringify(bake.grade),
          bake.whatHappened,
          bake.whatNext,
          bake.doughTempC ?? null,
          bake.roomTempC ?? null,
          bake.ovenTempC ?? null,
          bake.actualNotes ?? null,
          bake.createdAt,
        ],
      );
    }
  });

  return loadAppData();
}

export async function resetToSeed(): Promise<AppData> {
  return saveAppData(createSeedData());
}

export type PhotoKind = "crust" | "crumb";

export async function getPhoto(
  breadId: string,
  kind: PhotoKind,
): Promise<{ bytes: Buffer; mime: string } | null> {
  const column = kind === "crust" ? "crust_image" : "crumb_image";
  const mimeColumn = kind === "crust" ? "crust_image_mime" : "crumb_image_mime";
  const rows = await sql<{ bytes: Buffer | null; mime: string | null }>(
    `select ${column} as bytes, ${mimeColumn} as mime from breads where id = $1`,
    [breadId],
  );
  const row = rows[0];
  if (!row?.bytes || !row.mime) return null;
  return { bytes: row.bytes, mime: row.mime };
}

export async function savePhoto(
  breadId: string,
  kind: PhotoKind,
  bytes: Buffer,
  mime: string,
): Promise<boolean> {
  const imageCol = kind === "crust" ? "crust_image" : "crumb_image";
  const mimeCol = kind === "crust" ? "crust_image_mime" : "crumb_image_mime";
  const flagCol = kind === "crust" ? "has_crust_image" : "has_crumb_image";
  const rows = await sql(
    `update breads
     set ${imageCol} = $2, ${mimeCol} = $3, ${flagCol} = true, updated_at = now()
     where id = $1
     returning id`,
    [breadId, bytes, mime],
  );
  return rows.length > 0;
}

export async function deletePhoto(breadId: string, kind: PhotoKind): Promise<boolean> {
  const imageCol = kind === "crust" ? "crust_image" : "crumb_image";
  const mimeCol = kind === "crust" ? "crust_image_mime" : "crumb_image_mime";
  const flagCol = kind === "crust" ? "has_crust_image" : "has_crumb_image";
  const rows = await sql(
    `update breads
     set ${imageCol} = null, ${mimeCol} = null, ${flagCol} = false, updated_at = now()
     where id = $1
     returning id`,
    [breadId],
  );
  return rows.length > 0;
}

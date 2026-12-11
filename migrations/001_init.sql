create table if not exists breads (
  id text primary key,
  name text not null,
  style text not null default '',
  description text not null default '',
  has_crust_image boolean not null default false,
  has_crumb_image boolean not null default false,
  crust_image bytea,
  crust_image_mime text,
  crumb_image bytea,
  crumb_image_mime text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists formulas (
  id text primary key,
  bread_id text not null references breads (id) on delete cascade,
  name text not null,
  hypothesis text not null default '',
  parent_formula_id text,
  is_current boolean not null default false,
  is_keeper boolean not null default false,
  total_flour_g double precision not null default 500,
  ingredients jsonb not null default '[]'::jsonb,
  stages jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists formulas_bread_id_idx on formulas (bread_id);

create table if not exists bakes (
  id text primary key,
  bread_id text not null references breads (id) on delete cascade,
  formula_id text not null,
  formula_snapshot jsonb not null,
  bake_date date not null,
  grade jsonb not null,
  what_happened text not null default '',
  what_next text not null default '',
  dough_temp_c double precision,
  room_temp_c double precision,
  oven_temp_c double precision,
  actual_notes text,
  created_at timestamptz not null default now()
);

create index if not exists bakes_bread_id_idx on bakes (bread_id);

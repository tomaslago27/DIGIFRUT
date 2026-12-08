/**
 * Esquema SQLite local de DIGIFRUT.
 * Espejo del modelo PostgreSQL del backend, con columnas `synced_at`
 * para control de sincronización offline-first.
 */

export const CREATE_TABLES_SQL = [
  // ── Venues (Mercados) ──────────────────────────────────────────────────────
  `CREATE TABLE IF NOT EXISTS venues (
    id           TEXT PRIMARY KEY,
    name         TEXT NOT NULL,
    description  TEXT,
    layout_svg   TEXT NOT NULL DEFAULT '',
    canvas_width  REAL NOT NULL DEFAULT 1000.0,
    canvas_height REAL NOT NULL DEFAULT 1000.0,
    created_at   TEXT NOT NULL,
    updated_at   TEXT NOT NULL,
    synced_at    TEXT
  );`,

  // ── Products (Catálogo) ────────────────────────────────────────────────────
  `CREATE TABLE IF NOT EXISTS products (
    id           TEXT PRIMARY KEY,
    name         TEXT NOT NULL UNIQUE,
    emoji        TEXT NOT NULL,
    category     TEXT NOT NULL DEFAULT 'GENERAL',
    default_unit TEXT NOT NULL DEFAULT 'KG',
    is_active    INTEGER NOT NULL DEFAULT 1,
    created_at   TEXT NOT NULL,
    updated_at   TEXT NOT NULL,
    synced_at    TEXT
  );`,

  // ── Shopping Sessions (Jornadas / Runs) ────────────────────────────────────
  `CREATE TABLE IF NOT EXISTS shopping_sessions (
    id          TEXT PRIMARY KEY,
    venue_id    TEXT NOT NULL REFERENCES venues(id),
    title       TEXT,
    status      TEXT NOT NULL DEFAULT 'PLANNING',
    started_at  TEXT,
    finished_at TEXT,
    total_spent REAL DEFAULT 0.0,
    created_at  TEXT NOT NULL,
    updated_at  TEXT NOT NULL,
    synced_at   TEXT
  );`,

  // ── Shopping List Items (Checklist previo) ─────────────────────────────────
  `CREATE TABLE IF NOT EXISTS shopping_list_items (
    id              TEXT PRIMARY KEY,
    session_id      TEXT NOT NULL REFERENCES shopping_sessions(id) ON DELETE CASCADE,
    product_id      TEXT NOT NULL REFERENCES products(id),
    target_quantity REAL NOT NULL DEFAULT 1.0,
    unit            TEXT NOT NULL DEFAULT 'KG',
    is_completed    INTEGER NOT NULL DEFAULT 0,
    created_at      TEXT NOT NULL,
    updated_at      TEXT NOT NULL,
    UNIQUE(session_id, product_id)
  );`,

  // ── Price Spottings (Precios observados en el mapa) ────────────────────────
  `CREATE TABLE IF NOT EXISTS price_spottings (
    id            TEXT PRIMARY KEY,
    session_id    TEXT NOT NULL REFERENCES shopping_sessions(id) ON DELETE CASCADE,
    product_id    TEXT NOT NULL REFERENCES products(id),
    price         REAL NOT NULL,
    quantity      REAL NOT NULL DEFAULT 1.0,
    unit          TEXT NOT NULL DEFAULT 'KG',
    coord_x       REAL NOT NULL,
    coord_y       REAL NOT NULL,
    spotting_time TEXT NOT NULL,
    notes         TEXT,
    is_visible    INTEGER NOT NULL DEFAULT 1,
    created_at    TEXT NOT NULL,
    synced_at     TEXT
  );`,

  // ── Purchases (Compras realizadas) ─────────────────────────────────────────
  `CREATE TABLE IF NOT EXISTS purchases (
    id           TEXT PRIMARY KEY,
    session_id   TEXT NOT NULL REFERENCES shopping_sessions(id) ON DELETE CASCADE,
    product_id   TEXT NOT NULL REFERENCES products(id),
    spotting_id  TEXT REFERENCES price_spottings(id),
    unit_price   REAL NOT NULL,
    quantity     REAL NOT NULL,
    unit         TEXT NOT NULL DEFAULT 'KG',
    total_paid   REAL NOT NULL,
    purchased_at TEXT NOT NULL,
    created_at   TEXT NOT NULL,
    synced_at    TEXT
  );`,

  // ── Índices ────────────────────────────────────────────────────────────────
  `CREATE INDEX IF NOT EXISTS idx_spottings_session_visible
    ON price_spottings(session_id, is_visible);`,

  `CREATE INDEX IF NOT EXISTS idx_spottings_product_time
    ON price_spottings(product_id, spotting_time);`,

  `CREATE INDEX IF NOT EXISTS idx_purchases_session
    ON purchases(session_id);`,

  `CREATE INDEX IF NOT EXISTS idx_purchases_product
    ON purchases(product_id, purchased_at);`,
];

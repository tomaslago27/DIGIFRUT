import { getDatabase } from './database';
import { generateId, nowISO } from './utils';
import {
  PriceSpotting,
  Product,
  ShoppingSession,
  UnitType,
  Venue,
} from '../types';

export async function getActiveProducts(): Promise<Product[]> {
  const db = getDatabase();
  return db.getAllAsync<Product>(
    'SELECT * FROM products WHERE is_active = 1 ORDER BY category, name;'
  );
}

export interface CreateProductInput {
  name: string;
  emoji: string;
  category: string;
  defaultUnit: UnitType;
}

export async function createProduct(input: CreateProductInput): Promise<Product> {
  const db = getDatabase();
  const now = nowISO();
  const cleanName = input.name.trim();
  const cleanEmoji = input.emoji.trim() || '📦';

  const existingByEmoji = await db.getFirstAsync<{ name: string }>(
    'SELECT name FROM products WHERE emoji = ? AND is_active = 1 LIMIT 1;',
    [cleanEmoji]
  );
  if (existingByEmoji) {
    throw new Error(`El emoji ${cleanEmoji} ya está en uso por "${existingByEmoji.name}".`);
  }

  const product: Product = {
    id: generateId(),
    name: cleanName,
    emoji: cleanEmoji,
    category: input.category,
    default_unit: input.defaultUnit,
    is_active: 1,
    created_at: now,
    updated_at: now,
  };

  await db.runAsync(
    `INSERT INTO products (id, name, emoji, category, default_unit, is_active, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, 1, ?, ?);`,
    [
      product.id,
      product.name,
      product.emoji,
      product.category,
      product.default_unit,
      product.created_at,
      product.updated_at,
    ]
  );

  return product;
}

export async function getDefaultVenue(): Promise<Venue | null> {
  const db = getDatabase();
  return db.getFirstAsync<Venue>(
    'SELECT * FROM venues ORDER BY created_at ASC LIMIT 1;'
  );
}

export async function getOrCreateActiveSession(venueId: string): Promise<ShoppingSession> {
  const db = getDatabase();
  const existing = await db.getFirstAsync<ShoppingSession>(
    `SELECT * FROM shopping_sessions
     WHERE venue_id = ? AND status IN ('PLANNING', 'IN_PROGRESS')
     ORDER BY created_at DESC LIMIT 1;`,
    [venueId]
  );

  if (existing) {
    return existing;
  }

  const now = nowISO();
  const session: ShoppingSession = {
    id: generateId(),
    venue_id: venueId,
    title: `Jornada ${new Date().toLocaleDateString('es-AR')}`,
    status: 'IN_PROGRESS',
    started_at: now,
    total_spent: 0,
    created_at: now,
    updated_at: now,
  };

  await db.runAsync(
    `INSERT INTO shopping_sessions (id, venue_id, title, status, started_at, total_spent, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
    [
      session.id,
      session.venue_id,
      session.title ?? null,
      session.status,
      session.started_at ?? null,
      session.total_spent,
      session.created_at,
      session.updated_at,
    ]
  );

  return session;
}

export async function getVisibleSpottings(sessionId: string): Promise<PriceSpotting[]> {
  const db = getDatabase();
  return db.getAllAsync<PriceSpotting>(
    `SELECT * FROM price_spottings
     WHERE session_id = ? AND is_visible = 1
     ORDER BY spotting_time DESC;`,
    [sessionId]
  );
}

export interface CreateSpottingInput {
  sessionId: string;
  productId: string;
  price: number;
  unit: UnitType;
  coordX: number;
  coordY: number;
  quantity?: number;
  notes?: string;
}

export async function createPriceSpotting(
  input: CreateSpottingInput
): Promise<PriceSpotting> {
  const db = getDatabase();
  const now = nowISO();

  const spotting: PriceSpotting = {
    id: generateId(),
    session_id: input.sessionId,
    product_id: input.productId,
    price: input.price,
    quantity: input.quantity ?? 1,
    unit: input.unit,
    coord_x: input.coordX,
    coord_y: input.coordY,
    spotting_time: now,
    notes: input.notes,
    is_visible: 1,
    created_at: now,
  };

  await db.runAsync(
    `INSERT INTO price_spottings (
      id, session_id, product_id, price, quantity, unit,
      coord_x, coord_y, spotting_time, notes, is_visible, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    [
      spotting.id,
      spotting.session_id,
      spotting.product_id,
      spotting.price,
      spotting.quantity,
      spotting.unit,
      spotting.coord_x,
      spotting.coord_y,
      spotting.spotting_time,
      spotting.notes ?? null,
      spotting.is_visible,
      spotting.created_at,
    ]
  );

  return spotting;
}

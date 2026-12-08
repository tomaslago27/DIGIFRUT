// ─── Enums ────────────────────────────────────────────────────────────────────

export type UnitType = 'KG' | 'BOLSA' | 'CAJON' | 'ATADO' | 'DOCENA' | 'UNIDAD';

export type SessionStatus = 'PLANNING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

// ─── Modelos de base de datos local (SQLite) ──────────────────────────────────

export interface Venue {
  id: string;               // UUID generado localmente
  name: string;
  description?: string;
  layout_svg: string;       // SVG del mapa como string
  canvas_width: number;
  canvas_height: number;
  created_at: string;
  updated_at: string;
  synced_at?: string;       // null = pendiente de sync
}

export interface Product {
  id: string;
  name: string;
  emoji: string;
  category: string;
  default_unit: UnitType;
  is_active: number;        // SQLite no tiene boolean nativo (0/1)
  created_at: string;
  updated_at: string;
  synced_at?: string;
}

export interface ShoppingSession {
  id: string;
  venue_id: string;
  title?: string;
  status: SessionStatus;
  started_at?: string;
  finished_at?: string;
  total_spent: number;
  created_at: string;
  updated_at: string;
  synced_at?: string;
}

export interface ShoppingListItem {
  id: string;
  session_id: string;
  product_id: string;
  target_quantity: number;
  unit: UnitType;
  is_completed: number;     // 0/1
  created_at: string;
  updated_at: string;
}

export interface PriceSpotting {
  id: string;
  session_id: string;
  product_id: string;
  price: number;
  quantity: number;
  unit: UnitType;
  coord_x: number;
  coord_y: number;
  spotting_time: string;
  notes?: string;
  is_visible: number;       // 0/1
  created_at: string;
  synced_at?: string;
}

export interface Purchase {
  id: string;
  session_id: string;
  product_id: string;
  spotting_id?: string;
  unit_price: number;
  quantity: number;
  unit: UnitType;
  total_paid: number;       // unit_price * quantity
  purchased_at: string;
  created_at: string;
  synced_at?: string;
}

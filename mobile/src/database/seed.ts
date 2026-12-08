import type { SQLiteDatabase } from 'expo-sqlite';
import { generateId, nowISO } from './utils';
import { UnitType } from '../types';

interface SeedProduct {
  name: string;
  emoji: string;
  category: string;
  default_unit: UnitType;
}

const INITIAL_PRODUCTS: SeedProduct[] = [
  // Esenciales y verduras base
  { name: 'Papa', emoji: '🥔', category: 'VERDURA', default_unit: 'BOLSA' },
  { name: 'Tomate', emoji: '🍅', category: 'VERDURA', default_unit: 'CAJON' },
  { name: 'Tomatitos cherry', emoji: '🔴', category: 'VERDURA', default_unit: 'CAJON' },
  { name: 'Cebolla', emoji: '🧅', category: 'VERDURA', default_unit: 'BOLSA' },
  { name: 'Cebolla morada', emoji: '🪻', category: 'VERDURA', default_unit: 'BOLSA' },
  { name: 'Cebolla de verdeo', emoji: '🎋', category: 'VERDURA', default_unit: 'ATADO' },
  { name: 'Zanahoria', emoji: '🥕', category: 'VERDURA', default_unit: 'BOLSA' },
  { name: 'Pimiento', emoji: '🫑', category: 'VERDURA', default_unit: 'CAJON' },
  { name: 'Ajo', emoji: '🧄', category: 'VERDURA', default_unit: 'ATADO' },
  { name: 'Batata', emoji: '🍠', category: 'VERDURA', default_unit: 'BOLSA' },
  // Zapallos
  { name: 'Zapallo', emoji: '🎃', category: 'VERDURA', default_unit: 'KG' },
  { name: 'Zapallo coreano', emoji: '🟠', category: 'VERDURA', default_unit: 'BOLSA' },
  { name: 'Zapallo criollo', emoji: '🟤', category: 'VERDURA', default_unit: 'KG' },
  { name: 'Zapallo brasilero', emoji: '🟡', category: 'VERDURA', default_unit: 'KG' },
  { name: 'Zapallitos', emoji: '🟢', category: 'VERDURA', default_unit: 'CAJON' },
  // Hojas verdes
  { name: 'Lechuga', emoji: '🥬', category: 'VERDURA', default_unit: 'CAJON' },
  { name: 'Lechuga repollada', emoji: '🟩', category: 'VERDURA', default_unit: 'CAJON' },
  { name: 'Lechuga crespada', emoji: '✳️', category: 'VERDURA', default_unit: 'CAJON' },
  { name: 'Espinaca', emoji: '🌿', category: 'VERDURA', default_unit: 'ATADO' },
  { name: 'Apio', emoji: '🌾', category: 'VERDURA', default_unit: 'ATADO' },
  { name: 'Perejil', emoji: '🌱', category: 'VERDURA', default_unit: 'ATADO' },
  { name: 'Rúcula', emoji: '🥗', category: 'VERDURA', default_unit: 'ATADO' },
  { name: 'Achicoria', emoji: '🍀', category: 'VERDURA', default_unit: 'ATADO' },
  { name: 'Repollo morado', emoji: '🟣', category: 'VERDURA', default_unit: 'UNIDAD' },
  // Otras hortalizas
  { name: 'Choclo', emoji: '🌽', category: 'VERDURA', default_unit: 'DOCENA' },
  { name: 'Brócoli', emoji: '🥦', category: 'VERDURA', default_unit: 'UNIDAD' },
  { name: 'Berenjena', emoji: '🍆', category: 'VERDURA', default_unit: 'CAJON' },
  { name: 'Pepino', emoji: '🥒', category: 'VERDURA', default_unit: 'CAJON' },
  { name: 'Chaucha', emoji: '🫛', category: 'VERDURA', default_unit: 'KG' },
  { name: 'Remolacha', emoji: '🟪', category: 'VERDURA', default_unit: 'ATADO' },
  { name: 'Ají', emoji: '🌶️', category: 'VERDURA', default_unit: 'KG' },
  { name: 'Champiñón', emoji: '🍄', category: 'VERDURA', default_unit: 'KG' },
  // Frutas
  { name: 'Palta', emoji: '🥑', category: 'FRUTA', default_unit: 'CAJON' },
  { name: 'Banana', emoji: '🍌', category: 'FRUTA', default_unit: 'CAJON' },
  { name: 'Manzana roja', emoji: '🍎', category: 'FRUTA', default_unit: 'CAJON' },
  { name: 'Manzana verde', emoji: '🍏', category: 'FRUTA', default_unit: 'CAJON' },
  { name: 'Naranja', emoji: '🍊', category: 'FRUTA', default_unit: 'BOLSA' },
  { name: 'Mandarina', emoji: '🟧', category: 'FRUTA', default_unit: 'CAJON' },
  { name: 'Limón', emoji: '🍋', category: 'FRUTA', default_unit: 'BOLSA' },
  { name: 'Frutilla', emoji: '🍓', category: 'FRUTA', default_unit: 'CAJON' },
  { name: 'Uva', emoji: '🍇', category: 'FRUTA', default_unit: 'CAJON' },
  { name: 'Pera', emoji: '🍐', category: 'FRUTA', default_unit: 'CAJON' },
  { name: 'Durazno', emoji: '🍑', category: 'FRUTA', default_unit: 'CAJON' },
  { name: 'Ciruela', emoji: '🔻', category: 'FRUTA', default_unit: 'CAJON' },
  { name: 'Sandía', emoji: '🍉', category: 'FRUTA', default_unit: 'UNIDAD' },
  { name: 'Melón', emoji: '🍈', category: 'FRUTA', default_unit: 'CAJON' },
  { name: 'Kiwi', emoji: '🥝', category: 'FRUTA', default_unit: 'CAJON' },
  { name: 'Mango', emoji: '🥭', category: 'FRUTA', default_unit: 'CAJON' },
  { name: 'Ananá', emoji: '🍍', category: 'FRUTA', default_unit: 'UNIDAD' },
  { name: 'Cereza', emoji: '🍒', category: 'FRUTA', default_unit: 'KG' },
  { name: 'Arándano', emoji: '🫐', category: 'FRUTA', default_unit: 'CAJON' },
  { name: 'Coco', emoji: '🥥', category: 'FRUTA', default_unit: 'UNIDAD' },
  // Generales
  { name: 'Aceituna', emoji: '🫒', category: 'GENERAL', default_unit: 'KG' },
  { name: 'Huevo', emoji: '🥚', category: 'GENERAL', default_unit: 'DOCENA' },
];

/**
 * Carga datos iniciales (mercado Mercofrut por defecto y catálogo base de productos)
 * únicamente si las tablas están vacías.
 */
export async function seedDatabase(db: SQLiteDatabase): Promise<void> {
  const now = nowISO();

  const venueCount = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM venues;'
  );

  if (!venueCount || venueCount.count === 0) {
    await db.runAsync(
      `INSERT INTO venues (id, name, description, layout_svg, canvas_width, canvas_height, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        generateId(),
        'Mercofrut',
        'Mercado concentrador principal (3 pasillos + callejitas + puestos externos)',
        '',
        1000,
        830,
        now,
        now,
      ]
    );
  }

  const existingProducts = await db.getAllAsync<{ name: string; emoji: string }>(
    'SELECT name, emoji FROM products;'
  );
  const existingNames = new Set(existingProducts.map((p) => p.name.toLowerCase()));
  const existingEmojis = new Set(existingProducts.map((p) => p.emoji));

  for (const item of INITIAL_PRODUCTS) {
    if (existingNames.has(item.name.toLowerCase()) || existingEmojis.has(item.emoji)) {
      continue;
    }
    await db.runAsync(
      `INSERT INTO products (id, name, emoji, category, default_unit, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 1, ?, ?);`,
      [generateId(), item.name, item.emoji, item.category, item.default_unit, now, now]
    );
    existingNames.add(item.name.toLowerCase());
    existingEmojis.add(item.emoji);
  }
}

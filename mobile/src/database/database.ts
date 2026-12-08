import * as SQLite from 'expo-sqlite';
import { CREATE_TABLES_SQL } from './schema';
import { seedDatabase } from './seed';

const DB_NAME = 'digifrut.db';

let _db: SQLite.SQLiteDatabase | null = null;

/**
 * Devuelve la instancia singleton de la base de datos.
 * Llama a `initDatabase()` antes de usar cualquier DAO.
 */
export function getDatabase(): SQLite.SQLiteDatabase {
  if (!_db) {
    throw new Error('Base de datos no inicializada. Llamá a initDatabase() primero.');
  }
  return _db;
}

/**
 * Inicializa la base de datos y crea todas las tablas si no existen.
 * Debe llamarse una sola vez al arrancar la app (en App.tsx).
 */
export async function initDatabase(): Promise<void> {
  _db = await SQLite.openDatabaseAsync(DB_NAME);

  // WAL mode: mejor performance para escrituras concurrentes
  await _db.execAsync('PRAGMA journal_mode = WAL;');
  // Foreign keys activadas
  await _db.execAsync('PRAGMA foreign_keys = ON;');

  // Crear tablas e índices
  for (const sql of CREATE_TABLES_SQL) {
    await _db.execAsync(sql);
  }

  // Cargar datos iniciales si es la primera vez
  await seedDatabase(_db);

  console.log('[DB] Base de datos inicializada correctamente:', DB_NAME);
}

import * as Crypto from 'expo-crypto';

/**
 * Genera un UUID v4 usando expo-crypto (nativo en iOS, Android y Web).
 * Compatible con la estrategia de sync idempotente hacia PostgreSQL.
 */
export function generateId(): string {
  return Crypto.randomUUID();
}

/**
 * Devuelve la fecha/hora actual en formato ISO 8601 UTC.
 * Usado para campos created_at, updated_at, spotting_time, etc.
 */
export function nowISO(): string {
  return new Date().toISOString();
}

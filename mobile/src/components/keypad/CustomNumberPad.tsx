import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Vibration,
} from 'react-native';

// ─── Tipos ────────────────────────────────────────────────────────────────────
interface CustomNumberPadProps {
  /** Valor actual como string (ej: "1500") */
  value: string;
  /** Callback cuando el valor cambia */
  onChange: (newValue: string) => void;
  /** Máximo de dígitos permitidos (default: 8) */
  maxDigits?: number;
}

// ─── Constantes ───────────────────────────────────────────────────────────────
const MAX_DIGITS_DEFAULT = 8;

// Layout del teclado: filas de botones
// 'del' = borrar último dígito | '00' y '000' = atajos mayoristas
const ROWS = [
  ['7', '8', '9'],
  ['4', '5', '6'],
  ['1', '2', '3'],
  ['000', '0', '00'],
];

// ─── Componente ───────────────────────────────────────────────────────────────
export function CustomNumberPad({
  value,
  onChange,
  maxDigits = MAX_DIGITS_DEFAULT,
}: CustomNumberPadProps) {

  const handlePress = (key: string) => {
    Vibration.vibrate(20); // feedback háptico leve

    if (key === 'del') {
      // Borrar último carácter
      onChange(value.length > 1 ? value.slice(0, -1) : '0');
      return;
    }

    // Evitar múltiples ceros al inicio
    if (value === '0') {
      if (key === '0' || key === '00' || key === '000') return;
      onChange(key);
      return;
    }

    // Respetar límite de dígitos
    const next = value + key;
    if (next.length > maxDigits) return;

    onChange(next);
  };

  // Formatear el display con separadores de miles
  const displayValue = Number(value).toLocaleString('es-AR');

  return (
    <View style={styles.container}>
      {/* Display del valor actual */}
      <View style={styles.display}>
        <Text style={styles.prefix}>$</Text>
        <Text style={styles.displayText} numberOfLines={1} adjustsFontSizeToFit>
          {displayValue}
        </Text>
      </View>

      {/* Grilla de botones */}
      {ROWS.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          {row.map((key) => (
            <NumberKey
              key={key}
              label={key}
              onPress={() => handlePress(key)}
              isShortcut={key === '0' || key === '00' || key === '000'}
            />
          ))}
        </View>
      ))}

      {/* Fila inferior: DEL centrado con 10% de margen lateral */}
      <View style={styles.delRow}>
        <NumberKey
          label="DEL"
          onPress={() => handlePress('del')}
          isDelete
        />
      </View>
    </View>
  );
}

// ─── Tecla individual ─────────────────────────────────────────────────────────
interface NumberKeyProps {
  label: string;
  onPress: () => void;
  isDelete?: boolean;
  isShortcut?: boolean;
}

function NumberKey({ label, onPress, isDelete, isShortcut }: NumberKeyProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.65}
      style={[
        styles.key,
        isDelete && styles.keyDelete,
        isShortcut && styles.keyShortcut,
      ]}
      onPress={onPress}
    >
      <Text
        style={[
          styles.keyText,
          isDelete && styles.keyTextDelete,
          isShortcut && styles.keyTextShortcut,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ─── Estilos ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1c1c1e',
    paddingHorizontal: 12,
    paddingBottom: 8,
  },

  // Display
  display: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#3a3a3c',
    marginBottom: 10,
  },
  prefix: {
    color: '#8e8e93',
    fontSize: 24,
    marginRight: 4,
  },
  displayText: {
    color: '#f5f5f5',
    fontSize: 42,
    fontWeight: 'bold',
    letterSpacing: -1,
  },

  // Fila
  row: {
    flexDirection: 'row',
    marginBottom: 8,
    gap: 8,
  },
  delRow: {
    flexDirection: 'row',
    marginBottom: 8,
    paddingHorizontal: '10%',
  },

  // Tecla base
  key: {
    flex: 1,
    backgroundColor: '#2c2c2e',
    borderWidth: 1.5,
    borderColor: '#48484a',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 62,
  },
  keyDelete: {
    backgroundColor: '#3a3a3c',
    borderColor: '#52525b',
    minHeight: 54,
    paddingVertical: 12,
  },
  keyShortcut: {
    backgroundColor: '#1e3a2f',
    borderColor: '#16a34a',
  },

  // Texto de tecla
  keyText: {
    color: '#f5f5f5',
    fontSize: 26,
    fontWeight: '600',
  },
  keyTextDelete: {
    color: '#ff453a',
    fontSize: 18,
    fontWeight: 'bold',
  },
  keyTextShortcut: {
    color: '#4ade80',
    fontSize: 22,
    fontWeight: 'bold',
  },
});

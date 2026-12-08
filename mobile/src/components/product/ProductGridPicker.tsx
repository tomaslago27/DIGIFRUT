import React from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  Vibration,
} from 'react-native';
import { Product, UnitType } from '../../types';

export const UNITS: UnitType[] = [
  'KG',
  'CAJON',
  'BOLSA',
  'ATADO',
  'DOCENA',
  'UNIDAD',
];

interface ProductGridPickerProps {
  products: Product[];
  selectedProductId?: string;
  onSelect: (product: Product) => void;
  onAddNew?: () => void;
}

/**
 * Grilla táctil rápida de productos con emojis para selección en < 2s.
 */
export function ProductGridPicker({
  products,
  selectedProductId,
  onSelect,
  onAddNew,
}: ProductGridPickerProps) {
  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.grid}
      showsVerticalScrollIndicator={false}
    >
      {products.map((product) => {
        const isSelected = product.id === selectedProductId;
        return (
          <Pressable
            key={product.id}
            onPress={() => {
              Vibration.vibrate(15);
              onSelect(product);
            }}
            style={({ pressed }) => [
              styles.card,
              isSelected && styles.cardSelected,
              pressed && styles.cardPressed,
            ]}
          >
            <Text style={styles.emoji}>{product.emoji}</Text>
            <Text
              style={[styles.name, isSelected && styles.nameSelected]}
              numberOfLines={1}
            >
              {product.name}
            </Text>
          </Pressable>
        );
      })}

      {onAddNew ? (
        <Pressable
          onPress={() => {
            Vibration.vibrate(15);
            onAddNew();
          }}
          style={({ pressed }) => [
            styles.card,
            styles.addNewCard,
            pressed && styles.cardPressed,
          ]}
        >
          <Text style={styles.addNewPlus}>＋</Text>
          <Text style={styles.addNewLabel} numberOfLines={1}>
            Nuevo
          </Text>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}

interface UnitSelectorProps {
  selectedUnit: UnitType;
  onSelect: (unit: UnitType) => void;
}

/**
 * Selector horizontal compacto de unidades mayoristas.
 */
export function UnitSelector({ selectedUnit, onSelect }: UnitSelectorProps) {
  return (
    <View style={styles.unitRow}>
      {UNITS.map((unit) => {
        const active = unit === selectedUnit;
        return (
          <Pressable
            key={unit}
            onPress={() => {
              Vibration.vibrate(10);
              onSelect(unit);
            }}
            style={[styles.unitChip, active && styles.unitChipActive]}
          >
            <Text style={[styles.unitText, active && styles.unitTextActive]}>
              {unit}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: {
    maxHeight: 280,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  card: {
    width: '23%',
    backgroundColor: '#2c2c2e',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  cardSelected: {
    borderColor: '#16a34a',
    backgroundColor: '#1e3a2f',
  },
  cardPressed: {
    opacity: 0.75,
  },
  emoji: {
    fontSize: 28,
    marginBottom: 4,
  },
  name: {
    color: '#f5f5f5',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  nameSelected: {
    color: '#4ade80',
  },
  addNewCard: {
    borderStyle: 'dashed',
    borderColor: '#16a34a',
    backgroundColor: '#1c1c1e',
  },
  addNewPlus: {
    color: '#4ade80',
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  addNewLabel: {
    color: '#4ade80',
    fontSize: 12,
    fontWeight: '700',
  },
  unitRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  unitChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#2c2c2e',
    borderWidth: 1,
    borderColor: '#3a3a3c',
  },
  unitChipActive: {
    backgroundColor: '#16a34a',
    borderColor: '#16a34a',
  },
  unitText: {
    color: '#8e8e93',
    fontSize: 12,
    fontWeight: '700',
  },
  unitTextActive: {
    color: '#ffffff',
  },
});

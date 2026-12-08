import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';
import { Product, UnitType } from '../../types';
import { NewProductModal, ProductGridPicker, UnitSelector } from '../product';
import { CustomNumberPad } from '../keypad';

interface QuickSpottingSheetProps {
  visible: boolean;
  coords: { x: number; y: number } | null;
  products: Product[];
  onClose: () => void;
  onSave: (data: { product: Product; unit: UnitType; price: number }) => void;
  onCreateProduct?: (data: {
    name: string;
    emoji: string;
    category: string;
    defaultUnit: UnitType;
  }) => Promise<Product | null>;
}

/**
 * Bottom Sheet de carga rápida (< 4s) para registrar un precio sobre el mapa:
 * 1. Elegís producto (grilla con emojis) -> pasa automáticamente al teclado.
 * 2. Ajustás unidad si hace falta (ya viene preseleccionada por producto).
 * 3. Tipeás precio con atajos 00 / 000 y tocás Guardar.
 */
export function QuickSpottingSheet({
  visible,
  coords,
  products,
  onClose,
  onSave,
  onCreateProduct,
}: QuickSpottingSheetProps) {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [unit, setUnit] = useState<UnitType>('KG');
  const [priceStr, setPriceStr] = useState('0');
  const [pickingProduct, setPickingProduct] = useState(true);
  const [showNewModal, setShowNewModal] = useState(false);

  const resetState = () => {
    setSelectedProduct(null);
    setUnit('KG');
    setPriceStr('0');
    setPickingProduct(true);
    setShowNewModal(false);
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setUnit(product.default_unit);
    setPickingProduct(false);
  };

  const numericPrice = Number(priceStr);
  const canSave = selectedProduct !== null && numericPrice > 0;

  const handleSave = () => {
    if (!selectedProduct || numericPrice <= 0) return;
    onSave({
      product: selectedProduct,
      unit,
      price: numericPrice,
    });
    resetState();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={styles.backdropTouch} onPress={handleClose} />

        <View style={styles.sheet}>
          {/* Handle visual */}
          <View style={styles.handle} />

          {/* Header del sheet */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              {selectedProduct ? (
                <Pressable
                  onPress={() => setPickingProduct((prev) => !prev)}
                  style={styles.productPill}
                >
                  <Text style={styles.productPillEmoji}>{selectedProduct.emoji}</Text>
                  <Text style={styles.productPillName}>{selectedProduct.name}</Text>
                  <Text style={styles.productPillChange}>Cambiar</Text>
                </Pressable>
              ) : (
                <Text style={styles.title}>Elegí el producto</Text>
              )}
              {coords && (
                <Text style={styles.coords}>
                  ({Math.round(coords.x)}, {Math.round(coords.y)})
                </Text>
              )}
            </View>

            <Pressable onPress={handleClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>✕</Text>
            </Pressable>
          </View>

          {/* Selector de unidad */}
          <UnitSelector selectedUnit={unit} onSelect={setUnit} />

          {/* Cuerpo: grilla de productos O teclado numérico */}
          {pickingProduct || !selectedProduct ? (
            <ProductGridPicker
              products={products}
              selectedProductId={selectedProduct?.id}
              onSelect={handleSelectProduct}
              onAddNew={onCreateProduct ? () => setShowNewModal(true) : undefined}
            />
          ) : (
            <View>
              <CustomNumberPad value={priceStr} onChange={setPriceStr} />
              <Pressable
                onPress={handleSave}
                disabled={!canSave}
                style={[styles.saveBtn, !canSave && styles.saveBtnDisabled]}
              >
                <Text style={styles.saveBtnText}>
                  Guardar {selectedProduct.emoji} ${numericPrice.toLocaleString('es-AR')} / {unit}
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      </View>

      {onCreateProduct ? (
        <NewProductModal
          visible={showNewModal}
          usedEmojis={products.map((p) => p.emoji)}
          onClose={() => setShowNewModal(false)}
          onSubmit={async (data) => {
            const created = await onCreateProduct(data);
            if (created) {
              setShowNewModal(false);
              handleSelectProduct(created);
            }
          }}
        />
      ) : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  backdropTouch: {
    flex: 1,
  },
  sheet: {
    backgroundColor: '#1c1c1e',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: '#3a3a3c',
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#48484a',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 6,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  title: {
    color: '#f5f5f5',
    fontSize: 17,
    fontWeight: 'bold',
  },
  coords: {
    color: '#8e8e93',
    fontSize: 12,
  },
  productPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2c2c2e',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
    borderWidth: 1,
    borderColor: '#16a34a',
  },
  productPillEmoji: { fontSize: 18 },
  productPillName: { color: '#f5f5f5', fontWeight: '700', fontSize: 15 },
  productPillChange: { color: '#4ade80', fontSize: 12, marginLeft: 4 },
  closeBtn: {
    padding: 8,
  },
  closeText: {
    color: '#8e8e93',
    fontSize: 18,
    fontWeight: 'bold',
  },
  saveBtn: {
    backgroundColor: '#16a34a',
    marginHorizontal: 12,
    marginTop: 4,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveBtnDisabled: {
    backgroundColor: '#2c2c2e',
    opacity: 0.6,
  },
  saveBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

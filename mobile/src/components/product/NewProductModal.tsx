import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  Vibration,
  Keyboard,
  TouchableWithoutFeedback,
} from 'react-native';
import { UnitType } from '../../types';
import { UnitSelector } from './ProductGridPicker';

const QUICK_EMOJIS = [
  '🍏', '🍎', '🍐', '🍊', '🍋', '🍋‍🟩', '🍌', '🍉', '🍇', '🍓',
  '🫐', '🍈', '🍒', '🍑', '🥭', '🍍', '🥥', '🥝', '🍅', '🍆',
  '🥑', '🥦', '🥬', '🥒', '🌶️', '🫑', '🌽', '🥕', '🫒', '🧄',
  '🧅', '🥔', '🍠', '🫚', '🫛', '🥜', '🫘', '🌰', '🍄', '🍄‍🟫',
  '🥚', '🍯', '🌿', '🌱', '🌾', '🌻', '📦', '🧺', '🛍️', '🏷️',
  '🟢', '🟡', '🟠', '🔴', '🟣', '🔵', '🟤', '⚪',
  '🟦', '🟨', '🟥', '🔷', '🔶', '🔺', '⭐', '💠',
];

const CATEGORIES = ['VERDURA', 'FRUTA', 'GENERAL'] as const;

interface NewProductModalProps {
  visible: boolean;
  usedEmojis?: string[];
  onClose: () => void;
  onSubmit: (data: {
    name: string;
    emoji: string;
    category: string;
    defaultUnit: UnitType;
  }) => Promise<void> | void;
}

/**
 * Modal rápido para crear un producto nuevo desde la app:
 * - Paleta rápida de emojis de mercado (1 toque) con bloqueo de emojis ya usados
 * - Campo opcional para elegir cualquier emoji desde el teclado nativo
 * - Nombre, categoría y unidad mayorista por defecto
 */
export function NewProductModal({
  visible,
  usedEmojis = [],
  onClose,
  onSubmit,
}: NewProductModalProps) {
  const firstAvailableEmoji =
    QUICK_EMOJIS.find((item) => !usedEmojis.includes(item)) ?? '📦';

  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState(firstAvailableEmoji);
  const [category, setCategory] = useState<string>('VERDURA');
  const [defaultUnit, setDefaultUnit] = useState<UnitType>('KG');
  const [submitting, setSubmitting] = useState(false);

  const resetForm = () => {
    setName('');
    setEmoji(QUICK_EMOJIS.find((item) => !usedEmojis.includes(item)) ?? '📦');
    setCategory('VERDURA');
    setDefaultUnit('KG');
    setSubmitting(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const trimmedEmoji = emoji.trim();
  const isEmojiUsed = trimmedEmoji.length > 0 && usedEmojis.includes(trimmedEmoji);
  const canSave =
    name.trim().length > 0 &&
    trimmedEmoji.length > 0 &&
    !isEmojiUsed &&
    !submitting;

  const handleSave = async () => {
    if (!canSave) return;
    setSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        emoji: emoji.trim(),
        category,
        defaultUnit,
      });
      resetForm();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={handleClose}
    >
      <TouchableWithoutFeedback
        onPress={() => {
          Keyboard.dismiss();
          handleClose();
        }}
      >
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={styles.card}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Nuevo producto</Text>
            <Pressable onPress={handleClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>✕</Text>
            </Pressable>
          </View>

          {/* Emoji seleccionado + fallback a teclado nativo */}
          <Text style={styles.label}>Emoji (tocá uno o usá tu teclado)</Text>
          <View style={styles.emojiInputRow}>
            <View style={styles.emojiPreview}>
              <Text style={styles.emojiPreviewText}>{emoji || '📦'}</Text>
            </View>
            <TextInput
              style={styles.emojiTextInput}
              value={emoji}
              onChangeText={(text) => setEmoji(text)}
              placeholder="Elegí o escribí emoji"
              placeholderTextColor="#8e8e93"
              maxLength={4}
            />
          </View>

          {/* Paleta rápida de emojis */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.paletteRow}
          >
            {QUICK_EMOJIS.map((item) => {
              const selected = item === emoji;
              const isUsed = usedEmojis.includes(item);
              return (
                <Pressable
                  key={item}
                  disabled={isUsed}
                  onPress={() => {
                    Vibration.vibrate(10);
                    setEmoji(item);
                  }}
                  style={[
                    styles.paletteChip,
                    selected && styles.paletteChipSelected,
                    isUsed && styles.paletteChipUsed,
                  ]}
                >
                  <Text style={styles.paletteEmoji}>{item}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
          {isEmojiUsed ? (
            <Text style={styles.emojiError}>
              Este emoji ya está en uso por otro producto. Elegí uno diferente.
            </Text>
          ) : null}

          {/* Nombre */}
          <Text style={styles.label}>Nombre</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Ej: Rúcula, Choclo, Mandarina..."
            placeholderTextColor="#8e8e93"
            autoCapitalize="words"
          />

          {/* Categoría */}
          <Text style={styles.label}>Categoría</Text>
          <View style={styles.categoryRow}>
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <Pressable
                  key={cat}
                  onPress={() => setCategory(cat)}
                  style={[styles.catChip, active && styles.catChipActive]}
                >
                  <Text style={[styles.catText, active && styles.catTextActive]}>
                    {cat}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Unidad por defecto */}
          <Text style={styles.label}>Unidad por defecto (se puede cambiar luego)</Text>
          <UnitSelector selectedUnit={defaultUnit} onSelect={setDefaultUnit} />

          {/* Guardar */}
          <Pressable
            onPress={handleSave}
            disabled={!canSave}
            style={[styles.saveBtn, !canSave && styles.saveBtnDisabled]}
          >
            <Text style={styles.saveBtnText}>
              {submitting ? 'Guardando...' : `Crear ${emoji || '📦'} ${name.trim() || 'producto'}`}
            </Text>
          </Pressable>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  card: {
    backgroundColor: '#1c1c1e',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#3a3a3c',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: {
    color: '#f5f5f5',
    fontSize: 18,
    fontWeight: 'bold',
  },
  closeBtn: { padding: 6 },
  closeText: { color: '#8e8e93', fontSize: 18, fontWeight: 'bold' },
  label: {
    color: '#8e8e93',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 10,
    marginBottom: 6,
  },
  emojiInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  emojiPreview: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#2c2c2e',
    borderWidth: 1,
    borderColor: '#16a34a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiPreviewText: { fontSize: 26 },
  emojiTextInput: {
    flex: 1,
    backgroundColor: '#2c2c2e',
    color: '#f5f5f5',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#3a3a3c',
  },
  paletteRow: {
    gap: 6,
    paddingVertical: 4,
  },
  paletteChip: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: '#2c2c2e',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  paletteChipSelected: {
    borderColor: '#16a34a',
    backgroundColor: '#1e3a2f',
  },
  paletteChipUsed: {
    opacity: 0.25,
  },
  paletteEmoji: { fontSize: 22 },
  emojiError: {
    color: '#ff453a',
    fontSize: 12,
    marginTop: 4,
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#2c2c2e',
    color: '#f5f5f5',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#3a3a3c',
  },
  categoryRow: {
    flexDirection: 'row',
    gap: 8,
  },
  catChip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: '#2c2c2e',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#3a3a3c',
  },
  catChipActive: {
    backgroundColor: '#1e3a2f',
    borderColor: '#16a34a',
  },
  catText: {
    color: '#8e8e93',
    fontSize: 12,
    fontWeight: '700',
  },
  catTextActive: {
    color: '#4ade80',
  },
  saveBtn: {
    backgroundColor: '#16a34a',
    marginTop: 14,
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
    fontSize: 15,
    fontWeight: 'bold',
  },
});

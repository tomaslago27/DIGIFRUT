import React from 'react';
import { View, StyleSheet } from 'react-native';
import {
  Gesture,
  GestureDetector,
} from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { G } from 'react-native-svg';
import { PriceSpotting } from '../../types';
import { MapPin } from './MapPin';

// ─── Constantes ───────────────────────────────────────────────────────────────
const MIN_SCALE = 0.4;
const MAX_SCALE = 4.0;
const DOUBLE_TAP_SCALE = 2.0;

// ─── Tipos ────────────────────────────────────────────────────────────────────
export interface MapCanvasProps {
  /** Contenido SVG del mapa (paths, rects, texts, etc.) */
  svgContent: React.ReactNode;
  /** Ancho lógico del canvas SVG */
  canvasWidth: number;
  /** Alto lógico del canvas SVG */
  canvasHeight: number;
  /** Pines de precios visibles */
  spottings?: PriceSpotting[];
  /** Mapa productId -> emoji para mostrar en cada pin */
  productEmojis?: Record<string, string>;
  /** Callback al tocar el mapa (devuelve coordenadas en el espacio SVG) */
  onMapTap?: (x: number, y: number) => void;
  /** Callback al tocar un pin existente */
  onPinTap?: (spotting: PriceSpotting) => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function clamp(value: number, min: number, max: number) {
  'worklet';
  return Math.min(Math.max(value, min), max);
}

// ─── Componente ───────────────────────────────────────────────────────────────
export function MapCanvas({
  svgContent,
  canvasWidth,
  canvasHeight,
  spottings = [],
  productEmojis = {},
  onMapTap,
  onPinTap,
}: MapCanvasProps) {
  // ── Estado animado ──────────────────────────────────────────────────────────
  const scale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  // Valores de inicio del gesto (para calcular delta correctamente)
  const savedScale = useSharedValue(1);
  const savedX = useSharedValue(0);
  const savedY = useSharedValue(0);
  const focalX = useSharedValue(0);
  const focalY = useSharedValue(0);

  // ── Gesto: Pinch (zoom centrado en el punto focal) ─────────────────────────
  const pinchGesture = Gesture.Pinch()
    .onStart((e) => {
      savedScale.value = scale.value;
      savedX.value = translateX.value;
      savedY.value = translateY.value;
      focalX.value = e.focalX;
      focalY.value = e.focalY;
    })
    .onUpdate((e) => {
      const nextScale = clamp(savedScale.value * e.scale, MIN_SCALE, MAX_SCALE);
      const scaleRatio = nextScale / savedScale.value;
      translateX.value = e.focalX - (focalX.value - savedX.value) * scaleRatio;
      translateY.value = e.focalY - (focalY.value - savedY.value) * scaleRatio;
      scale.value = nextScale;
    });

  // ── Gesto: Pan (desplazamiento con 1 dedo) ─────────────────────────────────
  const panGesture = Gesture.Pan()
    .minPointers(1)
    .maxPointers(1)
    .minDistance(8)
    .onStart(() => {
      savedX.value = translateX.value;
      savedY.value = translateY.value;
    })
    .onUpdate((e) => {
      translateX.value = savedX.value + e.translationX;
      translateY.value = savedY.value + e.translationY;
    });

  // ── Gesto: Doble tap (alternar zoom) ───────────────────────────────────────
  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .maxDistance(15)
    .requireExternalGestureToFail(panGesture, pinchGesture)
    .onEnd((e) => {
      if (scale.value > 1.2) {
        scale.value = withTiming(1, { duration: 220 });
        translateX.value = withTiming(0, { duration: 220 });
        translateY.value = withTiming(0, { duration: 220 });
      } else {
        const scaleRatio = DOUBLE_TAP_SCALE / scale.value;
        translateX.value = withTiming(
          e.x - (e.x - translateX.value) * scaleRatio,
          { duration: 220 },
        );
        translateY.value = withTiming(
          e.y - (e.y - translateY.value) * scaleRatio,
          { duration: 220 },
        );
        scale.value = withTiming(DOUBLE_TAP_SCALE, { duration: 220 });
      }
    });

  // ── Gesto: Tap simple (colocar pin) ───────────────────────────────────────
  const tapGesture = Gesture.Tap()
    .numberOfTaps(1)
    .maxDistance(10)
    .requireExternalGestureToFail(panGesture, pinchGesture)
    .runOnJS(true)
    .onEnd((e) => {
      if (!onMapTap) return;
      // Convertir coordenadas del contenedor → espacio SVG (con transformOrigin top-left)
      const svgX = (e.x - translateX.value) / scale.value;
      const svgY = (e.y - translateY.value) / scale.value;
      onMapTap(
        clamp(svgX, 0, canvasWidth),
        clamp(svgY, 0, canvasHeight),
      );
    });

  // ── Composición de gestos ──────────────────────────────────────────────────
  // pinch + pan simultáneos; tap y doubleTap solo disparan si pan/pinch no activaron
  const composed = Gesture.Simultaneous(
    pinchGesture,
    panGesture,
    Gesture.Exclusive(doubleTapGesture, tapGesture),
  );

  // ── Estilo animado ─────────────────────────────────────────────────────────
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  return (
    <GestureDetector gesture={composed}>
      <View style={styles.container}>
        <Animated.View
          style={[
            styles.canvas,
            { width: canvasWidth, height: canvasHeight },
            animatedStyle,
          ]}
        >
          <Svg
            width={canvasWidth}
            height={canvasHeight}
            viewBox={`0 0 ${canvasWidth} ${canvasHeight}`}
          >
            {/* Contenido del mapa (paths, rects, etc.) */}
            <G>{svgContent}</G>

            {/* Pines de precios */}
            {spottings
              .filter((s) => s.is_visible === 1)
              .map((s) => (
                <MapPin
                  key={s.id}
                  spotting={s}
                  emoji={productEmojis[s.product_id]}
                  onPress={onPinTap}
                />
              ))}
          </Svg>
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

// ─── Estilos ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1c1c1e',
    overflow: 'hidden',
  },
  canvas: {
    transformOrigin: 'top left',
  },
});

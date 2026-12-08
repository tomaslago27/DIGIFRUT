import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Rect, Text as SvgText } from 'react-native-svg';
import { MapCanvas, QuickSpottingSheet } from '../components/map';
import {
  createPriceSpotting,
  createProduct,
  getActiveProducts,
  getDefaultVenue,
  getOrCreateActiveSession,
  getVisibleSpottings,
} from '../database/dao';
import { PriceSpotting, Product, ShoppingSession, UnitType, Venue } from '../types';

// Mapa de ejemplo del Mercofrut (3 pasillos principales + callejitas)
// Este SVG será reemplazado por el editor de mapas en el Sprint 2
const MERCOFRUT_DEMO_SVG = (
  <>
    {/* Fondo */}
    <Rect x={0} y={0} width={1000} height={800} fill="#2c2c2e" />

    {/* Pasillo A (izquierda) */}
    <Rect x={50} y={50} width={120} height={700} fill="#3a3a3c" stroke="#48484a" strokeWidth={2} />
    <SvgText x={110} y={40} fontSize={18} fill="#8e8e93" textAnchor="middle">Pasillo A</SvgText>

    {/* Pasillo B (centro) */}
    <Rect x={440} y={50} width={120} height={700} fill="#3a3a3c" stroke="#48484a" strokeWidth={2} />
    <SvgText x={500} y={40} fontSize={18} fill="#8e8e93" textAnchor="middle">Pasillo B</SvgText>

    {/* Pasillo C (derecha) */}
    <Rect x={830} y={50} width={120} height={700} fill="#3a3a3c" stroke="#48484a" strokeWidth={2} />
    <SvgText x={890} y={40} fontSize={18} fill="#8e8e93" textAnchor="middle">Pasillo C</SvgText>

    {/* Callejitas transversales */}
    <Rect x={170} y={200} width={270} height={40} fill="#48484a" />
    <Rect x={560} y={200} width={270} height={40} fill="#48484a" />
    <Rect x={170} y={450} width={270} height={40} fill="#48484a" />
    <Rect x={560} y={450} width={270} height={40} fill="#48484a" />

    {/* Puestos perimetrales (afuera del tinglado) */}
    <Rect x={20} y={780} width={960} height={30} fill="#1c1c1e" stroke="#f59e0b" strokeWidth={1} strokeDasharray="8,4" />
    <SvgText x={500} y={800} fontSize={12} fill="#f59e0b" textAnchor="middle">Puestos externos</SvgText>
  </>
);

export function RunActiveScreen() {
  const [loading, setLoading] = useState(true);
  const [venue, setVenue] = useState<Venue | null>(null);
  const [session, setSession] = useState<ShoppingSession | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [spottings, setSpottings] = useState<PriceSpotting[]>([]);

  const [tapCoords, setTapCoords] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const defaultVenue = await getDefaultVenue();
        if (!defaultVenue) {
          throw new Error('No se encontró un mercado inicial');
        }
        const [activeSession, activeProducts] = await Promise.all([
          getOrCreateActiveSession(defaultVenue.id),
          getActiveProducts(),
        ]);
        const visibleSpottings = await getVisibleSpottings(activeSession.id);

        setVenue(defaultVenue);
        setSession(activeSession);
        setProducts(activeProducts);
        setSpottings(visibleSpottings);
      } catch (err) {
        console.error('[RunActiveScreen] Error cargando datos:', err);
        Alert.alert('Error', 'No se pudieron cargar los datos de la jornada.');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const productMap = useMemo(() => {
    const map: Record<string, Product> = {};
    for (const p of products) {
      map[p.id] = p;
    }
    return map;
  }, [products]);

  const productEmojis = useMemo(() => {
    const map: Record<string, string> = {};
    for (const p of products) {
      map[p.id] = p.emoji;
    }
    return map;
  }, [products]);

  const handleMapTap = (x: number, y: number) => {
    setTapCoords({ x: Math.round(x), y: Math.round(y) });
  };

  const handlePinTap = (spotting: PriceSpotting) => {
    const prod = productMap[spotting.product_id];
    const title = prod ? `${prod.emoji} ${prod.name}` : 'Precio';
    Alert.alert(
      title,
      `$${spotting.price.toLocaleString('es-AR')} / ${spotting.unit}`,
      [{ text: 'OK' }]
    );
  };

  const handleSaveSpotting = async (data: {
    product: Product;
    unit: UnitType;
    price: number;
  }) => {
    if (!session || !tapCoords) return;

    try {
      const created = await createPriceSpotting({
        sessionId: session.id,
        productId: data.product.id,
        price: data.price,
        unit: data.unit,
        coordX: tapCoords.x,
        coordY: tapCoords.y,
      });
      setSpottings((prev) => [created, ...prev]);
      setTapCoords(null);
    } catch (err) {
      console.error('[RunActiveScreen] Error guardando precio:', err);
      Alert.alert('Error', 'No se pudo guardar el precio.');
    }
  };

  const handleCreateProduct = async (data: {
    name: string;
    emoji: string;
    category: string;
    defaultUnit: UnitType;
  }): Promise<Product | null> => {
    try {
      const created = await createProduct(data);
      setProducts((prev) => [...prev, created]);
      return created;
    } catch (err) {
      console.error('[RunActiveScreen] Error creando producto:', err);
      const message =
        err instanceof Error && err.message.includes('ya está en uso')
          ? err.message
          : 'No se pudo crear el producto. Verificá que el nombre y el emoji no estén repetidos.';
      Alert.alert('Error', message);
      return null;
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#16a34a" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🗺 {venue?.name ?? 'Mercado'}</Text>
        <Text style={styles.headerSub}>
          {spottings.length} precio{spottings.length !== 1 ? 's' : ''} registrado{spottings.length !== 1 ? 's' : ''}
        </Text>
      </View>

      {/* Mapa */}
      <MapCanvas
        svgContent={MERCOFRUT_DEMO_SVG}
        canvasWidth={venue?.canvas_width ?? 1000}
        canvasHeight={venue?.canvas_height ?? 830}
        spottings={spottings}
        productEmojis={productEmojis}
        onMapTap={handleMapTap}
        onPinTap={handlePinTap}
      />

      {/* Barra inferior informativa */}
      <View style={styles.bottomBar}>
        <Text style={styles.hint}>
          Tocá el mapa para registrar un precio · Pellizcá para hacer zoom
        </Text>
      </View>

      {/* Bottom Sheet de carga rápida (< 4s) */}
      <QuickSpottingSheet
        visible={tapCoords !== null}
        coords={tapCoords}
        products={products}
        onClose={() => setTapCoords(null)}
        onSave={handleSaveSpotting}
        onCreateProduct={handleCreateProduct}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#1c1c1e',
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: { flex: 1, backgroundColor: '#1c1c1e' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#2c2c2e',
    borderBottomWidth: 1,
    borderBottomColor: '#3a3a3c',
  },
  headerTitle: { color: '#f5f5f5', fontSize: 18, fontWeight: 'bold' },
  headerSub: { color: '#16a34a', fontSize: 14, fontWeight: '600' },
  bottomBar: {
    backgroundColor: '#2c2c2e',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: '#3a3a3c',
    alignItems: 'center',
  },
  hint: { color: '#8e8e93', fontSize: 13, textAlign: 'center' },
});

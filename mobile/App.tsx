import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { initDatabase } from './src/database/database';
import { RunActiveScreen } from './src/screens/RunActiveScreen';

export default function App() {
  const [dbReady, setDbReady] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  useEffect(() => {
    initDatabase()
      .then(() => setDbReady(true))
      .catch((err) => {
        console.error('[App] Error inicializando DB:', err);
        setDbError(String(err));
      });
  }, []);

  if (dbError) {
    return (
      <View style={{ flex: 1, backgroundColor: '#1c1c1e', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Text style={{ color: '#ff453a', fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>Error de base de datos</Text>
        <Text style={{ color: '#8e8e93', fontSize: 13, textAlign: 'center' }}>{dbError}</Text>
      </View>
    );
  }

  if (!dbReady) {
    return (
      <View style={{ flex: 1, backgroundColor: '#1c1c1e', alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color="#16a34a" />
        <Text style={{ color: '#8e8e93', marginTop: 16, fontSize: 14 }}>Iniciando DIGIFRUT...</Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <StatusBar style="light" />
        {/* Sprint 1: pantalla de mapa activo como demo */}
        <RunActiveScreen />
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

# DIGIFRUT

> **App móvil offline-first** para organizar compras mayoristas en mercados concentradores, con mapas 2D esquemáticos interactivos, registro ultrarrápido de precios (`< 4s`) y analítica de compras.

---

## ¿Qué problema resuelve?

Al recorrer mercados concentradores mayoristas (como el **Mercofrut**), la conectividad suele ser inestable o nula, y comparar precios entre pasillos, callejitas y puestos externos en papel o notas sueltas es lento y propenso a errores.

**DIGIFRUT** permite:
1. **Ubicar precios visualmente sobre un plano 2D del mercado** con un toque exacto, sin depender de GPS ni conexión a internet.
2. **Registrar cada precio observado en menos de 4 segundos** con una mano, usando grilla táctil de productos, selector de unidades mayoristas y teclado numérico embebido con atajos (`000`, `00`).
3. **Persistir toda la información localmente en SQLite**, manteniendo los datos seguros ante cierres de la app o zonas sin señal, con estructura preparada para sincronización idempotente con backend.

---

## Estado del Proyecto y Roadmap

El desarrollo está organizado en 4 sprints (ver plan completo en [`digifrut-plan.md`](./digifrut-plan.md)):

| Sprint | Enfoque | Estado | Entregables principales |
|---|---|---|---|
| **Sprint 1** | **Core Móvil Offline** | ✅ Completado | Setup Expo + SQLite, mapa SVG interactivo (pan, pinch-to-zoom focal, doble tap, pines), Bottom Sheet `< 4s`, teclado numérico embebido, creación dinámica de productos (`+ Nuevo`) con validación de nombre y emoji únicos, catálogo inicial de 54 productos. |
| **Sprint 2** | **Flujo de Jornada** | ⏳ Próximo | Editor de mapas SVG personalizados (múltiples mercados), checklist previo de compras, confirmación de compra (oculta pines reactivamente) y resumen de gastos. |
| **Sprint 3** | **Backend + Sync** | 📋 Planificado | API REST (Node.js + Fastify + TypeScript + TypeORM), PostgreSQL en Docker Compose, `SyncService` idempotente desde la app (portable de Cloud a Homelab). |
| **Sprint 4** | **Analytics** | 📋 Planificado | Dashboard de KPIs, curva horaria de precios, histórico por producto y análisis de estacionalidad. |

---

## Arquitectura

```text
📱 App Mobile (Expo / React Native + TypeScript)
   │  SQLite local (WAL + Foreign Keys ON) → funciona 100% offline
   │
   │  SyncService idempotente por UUID + synced_at (Sprint 3)
   ▼
🐳 Docker Compose (Cloud → Homelab sin cambios de código)
   ├── API REST (Node.js + Fastify + TypeScript + TypeORM)
   └── PostgreSQL 15+
```

### Principios de Diseño
- **Offline-First real:** Toda escritura impacta primero en SQLite local (`digifrut.db`) usando UUIDs generados en el dispositivo.
- **Sincronización idempotente (preparada desde el día 1):** Cada tabla principal incluye `synced_at` (`NULL` mientras esté pendiente de subir al backend) para evitar duplicados ante reintentos.
- **Integridad ACID local:** `PRAGMA journal_mode = WAL;` y `PRAGMA foreign_keys = ON;` activados al inicializar la base de datos.

---

## Stack Tecnológico

### Mobile (`mobile/`)
- **Framework:** Expo (`~58.1.0`) + React Native (`0.88.1`) + React (`19.3.0`) + TypeScript (`~6.0.3`)
- **Base de datos local:** `expo-sqlite` + `expo-crypto`
- **Mapas & Gestos:** `react-native-svg`, `react-native-gesture-handler`, `react-native-reanimated`
- **Estilos:** NativeWind (`^4.2.7`) + Tailwind CSS (`^3.4.19`)

### Backend (Planificado — Sprint 3)
- **API:** Node.js + Fastify + TypeScript + TypeORM
- **Base de datos:** PostgreSQL 15+
- **Infraestructura:** Docker + Docker Compose (portable entre Railway/Render y Homelab con Cloudflare Tunnel)

---

## Estructura del Repositorio

```text
DIGIFRUT/
├── digifrut-plan.md                        # Plan maestro de arquitectura, fases y sprints
├── README.md                               # Documentación general del repositorio
└── mobile/                                 # Aplicación móvil Expo / React Native
    ├── AGENTS.md                           # Contexto técnico para IAs, reglas ACID y registro de evolución
    ├── App.tsx                             # Inicialización de SQLite y punto de entrada
    ├── package.json                        # Dependencias y scripts
    └── src/
        ├── screens/
        │   └── RunActiveScreen.tsx         # Pantalla principal de jornada activa y mapa
        ├── components/
        │   ├── map/
        │   │   ├── MapCanvas.tsx           # Canvas SVG con pan, pinch-to-zoom focal y doble tap
        │   │   ├── MapPin.tsx              # Pin visual SVG (emoji + precio)
        │   │   └── QuickSpottingSheet.tsx  # Bottom Sheet de carga rápida (< 4s)
        │   ├── keypad/
        │   │   └── CustomNumberPad.tsx     # Teclado numérico mayorista (0-9, 000, 0, 00, DEL)
        │   └── product/
        │       ├── ProductGridPicker.tsx   # Grilla de productos + selector de unidades + "+ Nuevo"
        │       └── NewProductModal.tsx     # Modal de alta dinámica de productos
        ├── database/
        │   ├── database.ts                 # Conexión singleton SQLite, WAL y Foreign Keys
        │   ├── schema.ts                   # Tablas e índices SQLite
        │   ├── seed.ts                     # Carga idempotente de mercado demo y 54 productos
        │   ├── dao.ts                      # Consultas y mutaciones (productos, sesiones, pines)
        │   └── utils.ts                    # Generación de UUIDs e ISO timestamps
        └── types/
            └── index.ts                    # Tipos TypeScript espejo del esquema SQLite
```

---

## Modelo de Datos Local (SQLite)

| Tabla | Descripción |
|---|---|
| `venues` | Mercados concentradores con `layout_svg` y dimensiones lógicas (`canvas_width`, `canvas_height`). |
| `products` | Catálogo de productos (`name` único, `emoji` único entre activos, `category`, `default_unit`). |
| `shopping_sessions` | Jornadas de compra (*Runs*) asociadas a un mercado (`PLANNING`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`). |
| `shopping_list_items` | Checklist previo por sesión con cantidad objetivo y estado completado. |
| `price_spottings` | Precios observados en el mapa con coordenadas `(coord_x, coord_y)`, unidad y visibilidad del pin. |
| `purchases` | Compras confirmadas vinculadas opcionalmente a un `spotting_id` y total pagado. |

---

## Cómo ejecutar el proyecto en desarrollo

### Requisitos previos
- Node.js (LTS recomendado)
- App **Expo Go** en iOS/Android o emulador configurado

### Instalación y arranque

```bash
cd mobile
npm install
npx expo start
```

> **Nota sobre pruebas offline:** La base de datos SQLite funciona 100% offline desde el día 1. Sin embargo, al ejecutar en **Expo Go**, el teléfono necesita conectividad con el servidor Metro para descargar el bundle de desarrollo. Para probar la app completamente desconectada de internet/servidor, se requiere un build standalone con EAS (`eas build`).

### Verificación estática (TypeScript y Lint)

```bash
cd mobile
npx tsc --noEmit
npx expo lint
```

---

## Documentación Técnica Continua

El archivo [`mobile/AGENTS.md`](./mobile/AGENTS.md) funciona como bitácora viva del proyecto y contiene:
- Reglas de trabajo con Expo/React Native y gotchas resueltos.
- Detalle de reglas ACID y estructura de datos.
- Historial de pruebas en dispositivo, errores detectados, correcciones aplicadas e inclusiones de desarrollo.
- Registro cronológico de versiones Git y pushes a GitHub.

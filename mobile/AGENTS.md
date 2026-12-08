This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md
- *Nota actual:* En Sprint 1 la app arranca directamente desde `App.tsx` mostrando `RunActiveScreen` como demo offline mientras se completa el flujo de pantallas antes de migrar a Expo Router.

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

---

# DIGIFRUT — Contexto Rápido para IAs y Registro de Evolución

> **Objetivo del proyecto:** App móvil **offline-first** para organizar compras mayoristas en mercados concentradores, con mapas 2D esquemáticos (SVG), carga rápida de precios (< 4s) y analítica de precios. Plan maestro completo en `../digifrut-plan.md`.

## Stack Actual (`mobile/package.json`)

- **Expo:** `~58.1.0` | **React Native:** `0.88.1` | **React:** `19.3.0` | **TypeScript:** `~6.0.3`
- **DB Local:** `expo-sqlite` (`~58.0.18`) + `expo-crypto` (`~58.0.9`)
- **Mapas & Gestos:** `react-native-svg` (`15.16.0`), `react-native-gesture-handler` (`~3.3.0`), `react-native-reanimated` (`4.7.1`)
- **Estilos:** `nativewind` (`^4.2.7`) + `tailwindcss` (`^3.4.19`)

> [!IMPORTANT]
> **Gotcha conocido (NativeWind v4 + `Pressable`):** Evitar pasar una función `style={({ pressed }) => [...]}` a `Pressable`, ya que NativeWind v4 puede anular los estilos del `StyleSheet`. Usar `TouchableOpacity` o un array plano `style={[...]}`.

---

## Estructura del Proyecto (`mobile/`)

```text
mobile/
├── App.tsx                                 # Inicializa SQLite (initDatabase) y renderiza RunActiveScreen
└── src/
    ├── screens/
    │   └── RunActiveScreen.tsx             # Pantalla principal de jornada: mapa SVG, pines, alta de precios y productos
    ├── components/
    │   ├── map/
    │   │   ├── MapCanvas.tsx               # Canvas SVG interactivo (pan, pinch-to-zoom focal, doble tap, tap a coords SVG)
    │   │   ├── MapPin.tsx                  # Pin visual SVG (círculo, emoji y precio)
    │   │   └── QuickSpottingSheet.tsx      # Bottom sheet de carga rápida (< 4s)
    │   ├── keypad/
    │   │   └── CustomNumberPad.tsx         # Teclado numérico embebido (0-9, 000, 0, 00, DEL)
    │   └── product/
    │       ├── ProductGridPicker.tsx       # Grilla rápida de productos + selector de unidad + botón "+ Nuevo"
    │       └── NewProductModal.tsx         # Modal de creación dinámica de productos
    ├── database/
    │   ├── database.ts                     # Singleton SQLite (digifrut.db), WAL mode y foreign_keys = ON
    │   ├── schema.ts                       # DDL de tablas e índices
    │   ├── seed.ts                         # Datos iniciales (mercado demo y catálogo base)
    │   ├── dao.ts                          # Consultas y mutaciones (productos, sesiones, spottings)
    │   └── utils.ts                        # Generación de UUID local y timestamps ISO
    └── types/
        └── index.ts                        # Tipos TS espejo de SQLite (UnitType, SessionStatus, modelos)
```

---

## Estructura de Datos y Reglas ACID / Offline-First

### Tablas SQLite (`src/database/schema.ts`)
Espejo local del modelo relacional PostgreSQL del backend, con `synced_at` (`NULL` = pendiente de sincronización idempotente):

1. `venues` — Mercados con `layout_svg`, `canvas_width`, `canvas_height`.
2. `products` — Catálogo (`id`, `name` `UNIQUE`, `emoji`, `category`, `default_unit`, `is_active`).
3. `shopping_sessions` — Jornadas / "Runs" (`venue_id` FK, `status`: `PLANNING | IN_PROGRESS | COMPLETED | CANCELLED`, `total_spent`).
4. `shopping_list_items` — Checklist previo (`session_id` FK `ON DELETE CASCADE`, `product_id` FK, `UNIQUE(session_id, product_id)`).
5. `price_spottings` — Precios observados en el mapa (`session_id` FK `ON DELETE CASCADE`, `product_id` FK, `coord_x`, `coord_y`, `is_visible`).
6. `purchases` — Compras confirmadas (`session_id` FK `ON DELETE CASCADE`, `product_id` FK, `spotting_id` FK, `total_paid`).

**Índices:** `idx_spottings_session_visible`, `idx_spottings_product_time`, `idx_purchases_session`, `idx_purchases_product`.

### Reglas ACID y Persistencia
- **Atomicidad y Durabilidad:** `PRAGMA journal_mode = WAL;` activado al iniciar (`database.ts`) para escrituras locales seguras y rápidas sin bloqueos. Toda operación multi-tabla (ej. confirmar compra + ocultar pin + actualizar `total_spent`) debe ejecutarse dentro de una transacción explícita (`withTransactionAsync`).
- **Consistencia e Integridad Referencial:** `PRAGMA foreign_keys = ON;` obligatorio en cada apertura de DB; restricciones `NOT NULL`, `UNIQUE` (`products.name`, `(session_id, product_id)` en checklist) y `ON DELETE CASCADE` en ítems dependientes de una sesión.
- **Aislamiento e Idempotencia Offline:** La app **siempre** escribe primero en SQLite local con UUIDs generados en el dispositivo (`generateId()`). La columna `synced_at` controla qué registros deben enviarse al servidor sin duplicar datos al reintentar.
- **Convenciones de tipos en SQLite:** Los booleanos se almacenan como `INTEGER` (`0` / `1`) y las fechas como `TEXT` en formato ISO 8601 (`nowISO()`).

---

## Reglas Obligatorias de Documentación Continua (Para toda IA)

Al trabajar en este repositorio, toda IA debe mantener actualizado este archivo (`mobile/AGENTS.md`) bajo las siguientes reglas:

1. **Plan vs. Avance:** Registrar qué se fue implementando y qué entregables del plan (`digifrut-plan.md`) quedaron cumplidos o pendientes.
2. **Tests realizados:** Documentar qué pruebas se ejecutaron (pruebas manuales en dispositivo/Expo Go, `npx tsc --noEmit`, `npx expo lint`, tests unitarios, etc.).
3. **Resultados y Correcciones:** Documentar el resultado de cada prueba. Si hubo errores o bugs, explicar **qué falló, qué se cambió y cómo se resolvió**.
4. **Inclusiones y Exclusiones:** Si durante el desarrollo se agrega o se quita una funcionalidad respecto al plan original, documentarla explícitamente como **Inclusión** o **Exclusión**, explicando **por qué** se tomó la decisión y **en qué archivos/módulos participa**.
5. **Control de Versiones (Git y GitHub):** Cada vez que se cree un commit/versión en Git, registrar **fecha y hora**, **hash** y **mensaje exacto del commit**. Registrar también **fecha y hora** cada vez que se haga `push` a GitHub.

---

## Registro de Evolución del Proyecto

### Estado del Plan por Sprint
- **Sprint 1 — Core Móvil Offline:** Cumplido (verificado en dispositivo iOS vía Expo Go; pendiente solo definir mejora visual de grilla de emojis y generar build standalone para prueba offline sin Metro).
  - [x] Setup Expo + TypeScript + SQLite (`digifrut.db`, WAL, FKs, seed inicial).
  - [x] Mapa SVG interactivo con pan, pinch-to-zoom, doble tap y pines (`MapCanvas`, `MapPin`).
  - [x] Bottom Sheet de carga rápida `< 4s` (`QuickSpottingSheet`, `ProductGridPicker`, `CustomNumberPad`).
  - [x] Creación dinámica de productos (`+ Nuevo`, ver Inclusiones).
- **Sprint 2 — Flujo de Jornada:** Pendiente (editor de mapas SVG, checklist previo, confirmación de compra que oculta pines, resumen de gastos).
- **Sprint 3 — Backend + Sync:** Pendiente (API Node.js + Fastify + TypeORM + PostgreSQL + Docker + `SyncService` idempotente).
- **Sprint 4 — Analytics:** Pendiente (KPIs, curva horaria, histórico, estacionalidad).

### Inclusiones y Exclusiones durante el Desarrollo

- **[Inclusión] Creación dinámica de productos (`+ Nuevo`)**
  - **Motivo:** Durante el recorrido real en el mercado pueden aparecer productos o variedades que no están en el catálogo inicial (`seed.ts`). Obligar a salir de la carga rápida rompería el objetivo de `< 4s` por registro.
  - **Participa en:**
    - `src/components/product/ProductGridPicker.tsx` (botón `+ Nuevo` integrado en la grilla).
    - `src/components/product/NewProductModal.tsx` (paleta rápida de emojis + teclado nativo, nombre, categoría y unidad por defecto).
    - `src/components/map/QuickSpottingSheet.tsx` (orquesta apertura del modal y selecciona automáticamente el producto creado).
    - `src/database/dao.ts` (`createProduct`) y `src/screens/RunActiveScreen.tsx` (`handleCreateProduct`).

### Historial de Tests, Hallazgos y Correcciones

#### 2026-12-04 — Prueba manual Sprint 1 (iPhone / Expo Go) + Verificación estática
- **Tests ejecutados:**
  - Re-test funcional en dispositivo iOS vía Expo Go tras las correcciones del 2026-11-28 (zoom con dos dedos, doble tap, precisión de pines, modal y creación de productos, selector de unidades).
  - Verificación estática post-fixes: `npx tsc --noEmit` y `npx expo lint`.
- **Resultados y Hallazgos:**
  - *Re-test final del día:* Confirmado en dispositivo que el **zoom con dos dedos**, la colocación exacta de pines tras **zoom + pan**, el **arrastre rápido sin falsos taps**, la visibilidad de **`UNIDAD`** y la **restricción de emojis únicos** funcionan correctamente.
  - *Catálogo inicial (`seed.ts`):* Se decidió mantener la tira horizontal de emojis en `NewProductModal.tsx` (optimiza espacio) y ampliar `INITIAL_PRODUCTS` en `seed.ts` a 54 productos cubriendo toda la checklist real de Mercofrut (esenciales, zapallos, hojas verdes, hortalizas, frutas y generales), con emojis únicos e inserción idempotente que respeta nombres y emojis ya existentes. Se sumaron marcadores de respaldo en `NewProductModal.tsx` para productos nuevos.
  - *Pines, doble tap `1x`/`2x` y cierre de teclado/modal:* Funcionando correctamente.
  - *Pinch-to-zoom con dos dedos seguía sin responder:* **Causa:** El helper `clamp` en `MapCanvas.tsx` no tenía la directiva `'worklet';`, por lo que al ser invocado dentro de `pinchGesture.onUpdate` (worklet en UI thread de Reanimated 4) fallaba silenciosamente. **Fix (`MapCanvas.tsx`):** Se agregó `'worklet';` en `clamp`.
  - *Opción de unidad `UNIDAD` no visible a primera vista:* **Causa:** `UNIDAD` ya existía en `UNITS`, pero `UnitSelector` usaba un `ScrollView` horizontal y la 6.ª opción quedaba cortada fuera de pantalla. **Fix (`ProductGridPicker.tsx`):** Se cambió `UnitSelector` a `View` con `flexWrap: 'wrap'` para mostrar las 6 unidades (`KG`, `CAJON`, `BOLSA`, `ATADO`, `DOCENA`, `UNIDAD`) juntas sin scroll oculto.
  - *Emojis duplicados entre productos y paleta corta:* Permitir dos productos con el mismo emoji generaba ambigüedad en los pines del mapa (que muestran solo el emoji y el precio). **Fix (`dao.ts`, `NewProductModal.tsx`, `QuickSpottingSheet.tsx`, `RunActiveScreen.tsx`):**
    - Validación en `createProduct` (`dao.ts`) que impide crear un producto activo con un emoji ya asignado.
    - Bloqueo visual de emojis ya usados en la paleta de `NewProductModal` + mensaje de error si se ingresa uno repetido por teclado.
    - Ampliación de `QUICK_EMOJIS` (frutas, verduras, hierbas, raíces, hongos, envases y fichas de colores `🟢🟡🟠🔴🟣🔵🟤⚪` para variedades).

#### 2026-11-28 — Prueba manual Sprint 1 (iPhone / Expo Go) + Verificación estática
- **Tests ejecutados:**
  - Prueba funcional en dispositivo iOS vía Expo Go (gestos de mapa, colocación de pines, teclado numérico, creación de producto, validaciones, reinicio en frío y prueba offline).
  - Verificación estática post-fixes: `npx tsc --noEmit` y `npx expo lint`.
- **Resultados y Hallazgos:**
  - *Pines desplazados:* Los pines no caían en el punto tocado. **Causa:** `GestureDetector` estaba sobre el `Animated.View` transformado y `tapGesture` volvía a aplicar `translate`/`scale` asumiendo origen top-left. **Fix (`MapCanvas.tsx`):** Se movió `GestureDetector` al contenedor estático exterior, se fijó `transformOrigin: 'top left'` y dimensiones explícitas en el canvas.
  - *Zoom roto:* El pinch-to-zoom no respondía correctamente ni mantenía el foco. **Causa:** `pinchGesture` no calculaba el punto focal y competía con `panGesture` sin `maxPointers`. **Fix (`MapCanvas.tsx`):** Zoom focalizado en `(e.focalX, e.focalY)`, `panGesture` limitado a `maxPointers(1)` con `minDistance(8)`, y doble tap que alterna `1x` / `2x` centrado en el toque.
  - *Arrastrar rápido abría el formulario:* Al soltar rápido tras arrastrar (< 500ms), `tapGesture` se disparaba. **Fix (`MapCanvas.tsx`):** Se agregó `.maxDistance(10)` y `.requireExternalGestureToFail(panGesture, pinchGesture)` a `tapGesture` y `doubleTapGesture`.
  - *Keypad roto visualmente y poco cómodo:* Los botones aparecían sin fondo ni ancho, apilados a la izquierda. **Causa:** `NumberKey` usaba `style={({ pressed }) => [...]}` en `Pressable`, incompatible con NativeWind v4. **Fix (`CustomNumberPad.tsx`):** Reemplazado por `TouchableOpacity` con array plano, bordes visibles en cada tecla, teclas más grandes (`minHeight: 62`, fuente `26`), `000`/`0`/`00` unificados en verde y `DEL` centrado con `10%` de margen lateral.
  - *Teclado en modal de nuevo producto:* No se cerraba al tocar fuera del input. **Fix (`NewProductModal.tsx`):** Envoltorio con `TouchableWithoutFeedback` + `Keyboard.dismiss()` dentro de la tarjeta y cierre en backdrop.
  - *Modo offline en Expo Go:* La DB SQLite persistió correctamente al reiniciar en frío, pero Expo Go requiere red para cargar el bundle de desarrollo. Se aclaró que el modo 100% offline aplica en builds standalone (`eas build`).
- **Resultado post-fixes:** `npx tsc --noEmit` y `npx expo lint` finalizaron con código `0` (sin errores). Pendiente re-test manual en dispositivo.

### Registro de Versiones (Git & GitHub)

- *Sin repositorio Git inicializado todavía.* Cuando se inicialice Git y se generen commits/pushes, registrar aquí con formato:
  `- [YYYY-MM-DD HH:mm] Commit <hash> — "<mensaje exacto>"`
  `- [YYYY-MM-DD HH:mm] Push a GitHub (<rama>)`

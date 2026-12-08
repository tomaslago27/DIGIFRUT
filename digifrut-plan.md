# DIGIFRUT — Plan Maestro

> App móvil offline-first para organizar compras mayoristas en mercados concentradores, con mapas 2D esquemáticos y analítica de precios.

---

## Stack Tecnológico (Confirmado)

| Capa | Tecnología |
|---|---|
| **Mobile** | Expo / React Native + TypeScript |
| **UI & Mapas** | react-native-svg + react-native-gesture-handler |
| **Estilos** | NativeWind (Tailwind CSS) |
| **DB Local** | expo-sqlite (offline-first) |
| **Gráficos** | react-native-gifted-charts |
| **Backend API** | Node.js + Fastify + TypeScript ✅ |
| **ORM** | TypeORM |
| **DB Servidor** | PostgreSQL 15+ |
| **Infraestructura** | Docker + Docker Compose |
| **Hosting Fase 2** | Cloud (Railway/Render) → luego migra a Homelab sin cambios |

> [!IMPORTANT]
> El Docker Compose está diseñado para ser **portátil**: funciona igual en cloud (VPS) y en el homelab.
> Cuando el rack esté listo, solo se cambia la URL base de la API en la app. Nada más.

---

## Arquitectura General

```
📱 App Mobile (Expo)
    │  SQLite local → funciona 100% offline
    │
    │  SyncService (cuando hay red)
    ▼
🐳 Docker Compose (homelab / cloud)
    ├── API (Node.js / C# .NET)
    └── PostgreSQL
```

### Patrón Offline-First + Sync
- La app **siempre** escribe en SQLite local
- Al recuperar red → `SyncService` envía datos al backend
- Sincronización **idempotente** (UUID local evita duplicados)
- El usuario nunca pierde datos aunque no haya internet

## Estrategia Cloud → Homelab (Migración sin fricción)

La infraestructura está diseñada para que **mover de cloud a tu rack sea cambiar una URL**, no reescribir nada.

### Cómo funciona:

```
HOY (sin rack)                     CUANDO TENGAS EL RACK
─────────────────                  ──────────────────────────────
Railway / Render                   Tu servidor en casa
  └─ Docker Compose                  └─ Mismo Docker Compose
       ├─ API Node.js                      ├─ API Node.js
       └─ PostgreSQL                       └─ PostgreSQL

App mobile apunta a:               App mobile apunta a:
  https://api.railway.app            https://digifrut.tudominio.com
```

### Lo que se configura desde el día 1 (para que la migración sea trivial):

1. **Variable de entorno `API_BASE_URL`** en la app — un solo lugar para cambiar la URL
2. **Docker Compose idéntico** — se copia al rack y funciona igual
3. **Volumen persistente para PostgreSQL** — los datos se exportan con `pg_dump` y se importan en el nuevo servidor
4. **Dominio propio** (opcional pero recomendado) — apuntá el DNS al cloud hoy, y al rack mañana sin que la app note la diferencia
5. **Cloudflare Tunnel en el rack** — no necesitás abrir puertos en el router, Cloudflare hace el trabajo

> [!TIP]
> Con Cloudflare Tunnel, tu rack en casa funciona igual que un servidor cloud desde el punto de vista de la app. Sin IP pública estática, sin abrir el router.

---



### Fase 1 — MVP Offline (Prioridad actual)
- Setup Expo + SQLite + TypeScript
- Mapa SVG interactivo (pan, zoom, pines)
- Bottom Sheet de carga rápida (< 4s por registro)
- Teclado numérico embebido (0-9, 00, 000, Borrar)
- **Creación dinámica de productos ("+ Nuevo producto"):**
  - Botón `+ Nuevo` integrado en la grilla rápida de productos
  - Paleta rápida de emojis de mercado (1 toque) + campo opcional con teclado nativo de emojis
  - Configuración de nombre, categoría (`VERDURA`, `FRUTA`, `GENERAL`) y unidad por defecto (`KG`, `CAJON`, `BOLSA`, `ATADO`, `DOCENA`, `UNIDAD`)
  - Persistencia inmediata en SQLite local (con `synced_at` pendiente para sync futuro)
- Ciclo de jornada "Run" completo
- Checklist previo de compras planificadas

### Fase 2 — Backend + Sync
- API REST en Docker (Node.js o C#)
- PostgreSQL en contenedor
- SyncService desde la app
- Homelab o cloud provider

### Fase 3 — Analytics
- Dashboard de KPIs
- Curva horaria de precios
- Histórico por producto
- Análisis de estacionalidad

### Fase 4 — Postergadas
- Multiusuario colaborativo
- WebSockets / tiempo real
- GPS
- Pasarelas de pago

---

## Modelo de Datos

### SQLite Local (Mobile)
Espejo simplificado del modelo relacional de PostgreSQL, con columnas `synced_at` y `local_id` para control de sincronización.

### PostgreSQL (Backend)
```sql
venues              -- Mercados con layout SVG
products            -- Catálogo de productos (emoji + categoría)
shopping_sessions   -- Jornadas de compra ("Runs")
shopping_list_items -- Checklist previo por sesión
price_spottings     -- Precios observados (con coordenadas x,y)
purchases           -- Compras realizadas
```

---

## Funcionalidad de Mapas (Clave del Producto)

- El usuario **dibuja** el plano esquemático de su mercado (SVG)
- Puede crear **múltiples mercados** con formas distintas
- El plano soporta: pasillos largos, callejitas transversales, puestos perimetrales
- Los pines de precios se fijan con un **toque sobre el mapa**
- Los pines se **ocultan reactivamente** al confirmar una compra

---

## Infraestructura Docker (Fase 2)

```yaml
services:
  api:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://user:pass@db:5432/digifrut
    depends_on:
      - db

  db:
    image: postgres:16
    volumes:
      - pgdata:/var/lib/postgresql/data
    environment:
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=pass
      - POSTGRES_DB=digifrut

volumes:
  pgdata:
```

> [!TIP]
> Para el homelab: usá **Cloudflare Tunnel** en vez de abrir puertos en el router. Es gratis y más seguro.

---

## Sprints

| Sprint | Enfoque | Entregables |
|---|---|---|
| 1 | Core Móvil Offline | Expo + SQLite, mapa SVG con gestos, Bottom Sheet < 4s |
| 2 | Flujo de Jornada | Checklist, pines dinámicos, resumen de gastos |
| 3 | Backend + Sync | API + PostgreSQL + Docker + sync idempotente |
| 4 | Analytics | KPIs, gráficos históricos, estacionalidad |

---

## Decisiones Pendientes

- [x] **¿Node.js o C# para el backend?** → ✅ Node.js + TypeScript
- [x] **¿Nombre de la app?** → ✅ DIGIFRUT
- [x] **¿Hosting?** → ✅ Cloud primero (Railway/Render), migración a homelab cuando esté el rack
- [ ] **¿Qué cloud provider para Fase 2?** → Railway o Render (a definir cuando llegue el Sprint 3)

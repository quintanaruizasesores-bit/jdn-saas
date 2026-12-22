# Cartera JDN

SaaS profesional para gestión de cartera de seguros. Next.js 15, Supabase, TypeScript.

## Stack

- **Frontend:** Next.js 15 (App Router), TypeScript, Tailwind CSS v4, shadcn/ui
- **Estado:** TanStack Query, Zustand
- **Backend:** Supabase (PostgreSQL, Auth, RLS)
- **Gráficos:** Recharts
- **Reportes:** ExcelJS, jsPDF
- **Deploy:** Vercel

## Requisitos

- Node.js 20+
- Proyecto Supabase

## Configuración

1. Clonar e instalar:

```bash
npm install
```

2. Copiar variables de entorno:

```bash
cp .env.example .env.local
```

Completar:

| Variable | Descripción |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave anónima |
| `SUPABASE_SERVICE_ROLE_KEY` | Solo servidor / migración |
| `NEXT_PUBLIC_SITE_URL` | URL de la app (ej. `http://localhost:3000`) |

3. Aplicar migraciones en Supabase SQL Editor o CLI:

- `supabase/migrations/001_initial_schema.sql`
- `supabase/migrations/002_views_and_functions.sql`

4. Migrar datos del prototipo HTML:

```bash
npm run migrate:prototype
```

5. Crear usuario admin en Supabase Auth (o usar `/register` en desarrollo).

6. Iniciar desarrollo:

```bash
npm run dev
```

## Scripts

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run lint` | ESLint |
| `npm run typecheck` | Verificación TypeScript |
| `npm test` | Tests unitarios (Vitest) |
| `npm run test:watch` | Tests en modo watch |
| `npm run migrate:prototype` | Importar JSON desde `cartera_jdn-5.html` |

## Arquitectura

```
src/
├── app/              # Rutas App Router
├── components/       # UI y dashboard
├── features/         # Lógica por dominio
├── hooks/
├── lib/              # Supabase, riesgo, utils
├── services/         # Acceso a datos
├── store/            # Zustand
├── types/
└── validations/      # Esquemas Zod
```

## Módulos

- **Dashboard:** KPIs, gráficos por compañía/ramo, producción mensual
- **Clientes:** CRUD, ficha con pólizas, siniestros, tareas, score de riesgo
- **Pólizas:** CRUD, renovación, baja, historial, alertas 30/15/7 días
- **Siniestros:** CRUD completo (listado, alta, detalle, edición, eliminación con confirmación) y análisis
- **Riesgo:** Motor de score 0–100 (Bajo / Medio / Alto)
- **Tareas:** Seguimiento comercial
- **Reportes:** Export Excel, CSV, PDF

## Deploy en Vercel

1. Conectar repositorio GitHub
2. Configurar variables de entorno (mismas que `.env.local`, sin `SERVICE_ROLE` en runtime cliente)
3. Deploy automático en cada push a `main`

### Recuperación de contraseña con Supabase Auth

1. En Vercel, configurá `NEXT_PUBLIC_SITE_URL=https://quintanaruiz.com.ar` en
   **Production**. Volvé a desplegar después de cambiar la variable.
2. En Supabase, abrí **Authentication → URL Configuration**. Guardá
   `https://quintanaruiz.com.ar` en **Site URL** y agregá
   `https://quintanaruiz.com.ar/auth/callback?type=recovery` a **Redirect URLs**.
   Si vas a probar con
   `NEXT_PUBLIC_SITE_URL=http://localhost:3000`, agregá también
   `http://localhost:3000/auth/callback?type=recovery`.
3. En **Authentication → Email Templates → Reset Password**, el enlace del correo
   debe ser el siguiente (no uses `{{ .ConfirmationURL }}`: ese enlace solo funciona
   en el navegador que lo pidió y un filtro de correo puede consumirlo):

   ```html
   <a href="{{ .SiteURL }}/recuperar/nueva-contrasena?token_hash={{ .TokenHash }}">Restablecer contraseña</a>
   ```

   Desplegá la app antes de cambiar la plantilla. Configurá SMTP propio en Supabase
   Auth para enviar a usuarios que no sean miembros del proyecto. El correo de
   recuperación lo envía Supabase Auth.
4. Abrí `/login`, elegí **¿Olvidaste tu contraseña?** y pedí un enlace para una
   cuenta de prueba. Abrilo en cualquier navegador, tocá **Continuar**, guardá la
   nueva contraseña y verificá que podés iniciar sesión con ella.

Referencias de Supabase. [URL de redirección](https://supabase.com/docs/guides/auth/redirect-urls) ·
[Plantillas de correo](https://supabase.com/docs/guides/auth/auth-email-templates) ·
[SMTP personalizado](https://supabase.com/docs/guides/auth/auth-smtp).

## Tests

- **Vitest** para unit/integration (`npm test`).
- Cobertura actual: motor de riesgo (`src/lib/riesgo/calculate-risk-score.test.ts`) y
  generación de reportes CSV/Excel/PDF (`src/lib/reportes/format.test.ts`).
- E2E (Playwright) aún no configurado: requiere una instancia de Supabase en vivo con
  datos y sesión de auth sembrados. Queda como próximo paso.

## Seguridad — deuda arquitectónica conocida

El sistema está diseñado como **mono-corredor**:

- RLS está habilitado en las 9 tablas.
- `profiles` se restringe a la fila propia (`id = auth.uid()`).
- El resto de las tablas (`clientes`, `companias`, `ramos`, `polizas`, `poliza_historial`,
  `siniestros`, `tareas`, `actividad`) usan políticas `FOR ALL TO authenticated USING (true)`:
  **cualquier usuario autenticado puede leer y modificar todos los datos**.
- No existe `user_id` / `organization_id` / `tenant_id` en el modelo.

Para convertirlo en **multi-tenant** haría falta: agregar columna de propietario/organización
a cada tabla, backfill de datos existentes, reescribir las RLS para acotar por
`auth.uid()` / membresía, y setear el propietario en cada `insert`. Es un cambio estructural
que debe planificarse como bloque propio antes de exponer la app a múltiples organizaciones.

## Seguridad

- RLS: solo usuarios autenticados acceden a datos de negocio
- Modelo single-admin (sin multi-productor)
- Deshabilitar registro público en Supabase en producción

## Licencia

Privado — Cartera JDN

### Identidad visual — Quintana Ruiz

La interfaz adopta el brandbook de Quintana Ruiz facilitado el 17/10/2026.
Los tokens están en `src/app/globals.css`: azul `#1E5BBF`, navy `#1A2556`,
blanco, fondos `#F5F8FD`/`#F0F4FA` y bordes `#E4E8F0`. Poppins se usa en
encabezados y cifras; Inter en lectura y controles. Ambas se sirven localmente
mediante `next/font/local`; sus licencias OFL se incluyen en `public/fonts`.

La adaptación solicitada para el panel usa **acciones azules con texto blanco**,
en lugar del dorado comercial del sitio público. Los estados de éxito y error
conservan su función con verdes/rojos legibles sobre fondo claro. La escala azul
de las series de gráficos y los estados de foco/disabled son adaptaciones de la
app, no variantes oficiales adicionales del brandbook.

El PNG original (sin recolorear ni deformar) y el monograma provienen de
`gonbenedetto1/quintanaseguros`, commit
`b5878efd652a41bf26918152e56b9cae28d818f8`, rutas `assets/img/logo.png` y
`assets/img/favicon-64.png`. Se guardan en `public/brand/quintana-ruiz/`.
El favicon ICO agrega un lienzo cuadrado blanco conservando la proporción del
monograma original. No se usa el SVG divergente.

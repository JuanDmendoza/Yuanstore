# Yuan Store

Tienda web e-commerce minimalista para la venta de ítems digitales de Blox Fruits (frutas permanentes/físicas, gamepasses y skins), con catálogo en MongoDB Atlas, imágenes en Cloudinary, soporte multimoneda y checkout directo vía WhatsApp.

## Stack

- **Framework:** Next.js 16 (App Router) + React 19
- **Estilos:** Tailwind CSS v4
- **Base de datos:** MongoDB Atlas con Mongoose
- **Imágenes:** Cloudinary
- **Hosting:** Cloudflare Workers con [OpenNext](https://opennext.js.org/cloudflare)

## Variables de entorno

Copia `.env.example` a `.env.local` y completa los valores:

```bash
cp .env.example .env.local
```

| Variable | Descripción |
| --- | --- |
| `MONGODB_URI` | Cadena de conexión a MongoDB Atlas. |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloud name de Cloudinary para construir URLs públicas optimizadas. |
| `CLOUDINARY_URL` | Credenciales de Cloudinary (`cloudinary://<api_key>:<api_secret>@<cloud_name>`) para subir y eliminar imágenes desde el panel admin. |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Número de WhatsApp en formato internacional sin `+` ni espacios (ej. `573001234567`). |
| `SESSION_SECRET` | Secreto aleatorio (mínimo 32 caracteres) para firmar la cookie de sesión del admin. |
| `NEXT_PUBLIC_SITE_URL` | URL pública del sitio para metadatos Open Graph (ej. `https://yuanstore.com`). |

## Desarrollo local

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## Panel de administración

El acceso al panel está en `/admin/login` (las rutas `/admin/*` sin sesión responden `404`).

Para crear o actualizar la contraseña de un usuario administrador (la contraseña debe tener al menos 8 caracteres y se almacena con `scrypt`):

**PowerShell (Windows):**

```powershell
$env:ADMIN_USER="yuanso"
$env:ADMIN_PASSWORD="tu_password_segura"
npm run crear-admin
```

**Bash (macOS / Linux):**

```bash
ADMIN_USER=yuanso ADMIN_PASSWORD='tu_password_segura' npm run crear-admin
```

> El script `crear-admin` lee automáticamente `MONGODB_URI` desde `.env.local` (`node --env-file=.env.local scripts/crear-admin.mjs`).

## Despliegue en Cloudflare

La app corre en Cloudflare Workers con `@opennextjs/cloudflare`. La caché de Next (catálogo, tasas, sorteo) se guarda en R2 y sus tags en D1, así el admin invalida la caché de todas las instancias a la vez.

**Una sola vez:**

```bash
npx wrangler login
npx wrangler r2 bucket create yuan-store-cache
npx wrangler d1 create yuan-store-tags   # copia el database_id a wrangler.jsonc
```

**Variables:** en el panel de Cloudflare (Workers → yuan-store → Settings):

- *Variables and secrets* (en tiempo de ejecución): `MONGODB_URI`, `CLOUDINARY_URL` y `SESSION_SECRET` como secretos, más `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`.
- *Build variables* (si usas Workers Builds desde GitHub): todas las `NEXT_PUBLIC_*`, porque se incrustan en el código del navegador al compilar. Si despliegas desde tu equipo, se toman de `.env.local`.

En MongoDB Atlas, *Network Access* debe permitir `0.0.0.0/0`: Cloudflare no tiene IPs de salida fijas.

**Desplegar:**

```bash
npm run preview   # prueba local en el runtime de Workers (http://localhost:8787)
npm run deploy    # compila y sube; --keep-vars conserva las variables del panel
```

> En Windows, OpenNext recomienda compilar en WSL o en CI (GitHub Actions / Workers Builds). Desde PowerShell funciona, pero sin garantías.

## Scripts disponibles

- `npm run dev` — Inicia el servidor de desarrollo.
- `npm run build` — Genera el build de producción.
- `npm run start` — Ejecuta el build de producción en Node.
- `npm run preview` — Compila para Cloudflare y lo sirve en local con Wrangler.
- `npm run deploy` — Compila y despliega en Cloudflare Workers.
- `npm run lint` — Ejecuta ESLint.
- `npm run crear-admin` — Crea o actualiza el usuario administrador en MongoDB.

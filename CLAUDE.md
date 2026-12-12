# Contexto del Proyecto: Yuan Store

Estamos construyendo **Yuan Store**, una tienda web e-commerce minimalista y mobile-first para la venta de ítems digitales de juegos (Blox Fruits: frutas permanentes, gamepasses y best sellers), con catálogo de ~100 productos, carrito persistente y checkout directo vía WhatsApp.

## 1. Stack Tecnológico
- **Framework:** Next.js (App Router) + Tailwind CSS
- **Base de Datos:** MongoDB Atlas con Mongoose (`MONGODB_URI`)
- **Imágenes / CDN:** Cloudinary (`NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`) usando transformaciones `f_auto,q_auto,w_500` para optimizar créditos y velocidad.
- **Checkout:** Generación de enlace `https://wa.me/<telefono>?text=<mensaje_codificado>` (`NEXT_PUBLIC_WHATSAPP_NUMBER`).

## 2. Identidad Visual y Paleta de Colores (Estricto)
Inspirado en el logo oficial ubicado en `public/logo-yuan.jpeg` (fondo negro abismo, luna verde neón y tipografía blanca cromada):
- **Fondo Principal:** `#060907` (negro profundo)
- **Superficies (Navbar, Cards, Drawer):** `#0D130F` (verde bosque muy oscuro)
- **Bordes sutiles:** `#1B2820` (con efecto glow `#00E639` en hover/activo)
- **Color de Acento Principal:** `#00E639` (verde neón luna; texto negro `#060907` en negrita sobre botones verdes)
- **Texto Principal:** `#F8FAFC` (blanco cromado)
- **Texto Secundario:** `#8A9990` (gris menta suave)

**Temporada navideña (excepción temporal):** acentos rojo `#D7263D` y dorado `#F2C14E` en badges, brillo de las cards y la decoración de `src/components/Navidad.tsx`. Los botones y precios siguen en verde.

*(Si existen capturas de referencia en `.tmp/stitch-desktop.png` y `.tmp/stitch-mobile.png`, úsalas como guía visual base respetando estas mejoras).*

## 3. Reglas de Diseño UI/UX (Mobile-First + Desktop)
- **CRÍTICO EN MÓVIL:** Es una página web responsive, **NO** una app nativa. **NO pongas barra de navegación inferior ni barra fija abajo.** Todo va en el **Header superior sticky**.
- **Navbar Superior Sticky:**
  - Izquierda: Logo (`public/logo-yuan.jpeg`) + título **"YUAN STORE"**.
  - Centro (o segunda fila en móvil): Buscador en tiempo real (`"Buscar frutas o gamepasses..."`).
  - Derecha: Selector de país/moneda empezando con **"🇨🇴 COP"** (arquitectura preparada para agregar más países/tasas en el futuro) + Botón de **Carrito** con contador y subtotal que abre el drawer lateral.
  - *Sin ícono de perfil/login y sin links redundantes en el navbar.*
- **Barra de Filtros (Píldoras horizontales):**
  - `"Todos"`, `"Best Seller"`, `"Fruta"`, `"Gamepass"` + contador de artículos disponibles.
- **Grid de Productos y Cards Minimalistas:**
  - Responsive: **2 columnas en móvil**, **4 a 5 columnas en escritorio**.
  - **Sin relleno:** Nada de descripciones largas ni ratings. Cada card lleva únicamente:
    1. Recuadro superior oscuro con badge en esquina superior izquierda (`BEST SELLER`, `GAMEPASS`, `FRUTA` / rareza) e imagen centrada desde Cloudinary (`loading="lazy"`).
    2. Nombre del producto limpio (sin truncar en exceso).
    3. Fila inferior con precio formateado en **una sola línea** (`whitespace-nowrap`, ej: `$ 10.200 COP`) a la izquierda y botón cuadrado **`+`** a la derecha.
- **Drawer Lateral del Carrito:**
  - Lista de productos agregados con miniatura, nombre, controles `- 1 +` y subtotal.
  - Formulario de cierre: **Tu Nombre \*** (obligatorio), **Usuario de Roblox \*** (obligatorio), Total en COP y botón verde neón **`#00E639`** **"Pedir por WhatsApp"**.

## 4. Arquitectura de Carpetas y Clases
Mantén separada la lógica de dominio de los componentes visuales:
- `src/lib/mongodb.ts`: Conexión cacheada a MongoDB Atlas (en Cloudflare Workers, una por petición; en Node, global). Los modelos se obtienen de esa conexión: `modeloProducto(await connectDB())`.
- `src/models/Producto.ts`: Esquema Mongoose (`nombre`, `categoria`, `precio`, `cloudinaryPublicId`, `imagenUrl`, `disponible`, `bestSeller`).
- `src/services/CloudinaryService.ts`: Clase para construir URLs optimizadas (`f_auto,q_auto,w_500`).
- `src/services/ProductoService.ts`: Clase repositorio para consultar y serializar el catálogo activo desde MongoDB.
- `src/domain/Carrito.ts`: Clase pura para gestión de ítems, cantidades, persistencia en `localStorage` y cálculo de totales.
- `src/domain/PedidoWhatsApp.ts`: Clase para formatear el mensaje del pedido (nombre, usuario de juego, lista de ítems y total) y generar la URL `wa.me`.
- `src/models/Configuracion.ts` + `src/services/ConfiguracionService.ts`: tasas de cambio y comisiones editables desde `/admin` (colección `configuraciones`, `clave: "monedas"`). Las de `src/domain/monedas.ts` son solo los valores por defecto; `aplicarAjustes` las combina. La tienda las lee cacheadas con `monedasVigentes()` (`src/services/catalogo.ts`, tag `monedas`).
- `src/domain/producto.ts`: Tipo `ProductoDTO`, contrato compartido entre `ProductoService.serializar`, las páginas y los componentes.
- `src/components/`: Componentes React (`TiendaClient.tsx`, `Navbar.tsx`, `ProductoCard.tsx`, `CarritoDrawer.tsx`).

## 5. Notas del repo
- Todo `src/` y `app/` está en TypeScript (`strict`). El dominio no lee `process.env` ni `localStorage`: la UI los inyecta.
- `src/lib/password.mjs` se queda en JS porque `scripts/crear-admin.mjs` lo ejecuta con Node; sus tipos están en `password.d.mts`.
- `app/` está en la raíz (no en `src/`); el alias `@/*` apunta a la raíz, así que se importa como `@/src/...`.
- Despliegue en **Cloudflare Workers** con `@opennextjs/cloudflare` (`wrangler.jsonc`, `open-next.config.ts`). La caché de Next vive en R2 (datos) y D1 (tags); en Workers no se reutilizan sockets entre peticiones.
- Next.js 16 con `cacheComponents: true`: lee `node_modules/next/dist/docs/` antes de escribir código de páginas/datos (ver `AGENTS.md`).

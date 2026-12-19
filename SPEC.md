# Especificación del Proyecto — La Correspondencia de Santa

## Objetivo

**La Correspondencia de Santa** es una aplicación web festiva donde cualquier persona puede escribir y enviar una carta al Polo Norte y recibir al instante una postal de respuesta de Santa Claus.

El proyecto sirve como base funcional limpia, lista para ejecutarse en local y desplegarse en **Google Cloud Run**, con puntos de extensión bien definidos para incorporar en el futuro respuestas generadas por un modelo de IA y persistencia permanente de datos.

---

## Stack técnico

- **Framework:** Next.js `14.2.35` (App Router, salida `standalone` para contenedor ligero).
- **UI y librería:** React `18.3.1` y React DOM `18.3.1`.
- **Lenguaje:** TypeScript `^5.7.2`.
- **Estilos:** Tailwind CSS `^3.4.17` con PostCSS (`^8.4.49`) y Autoprefixer (`^10.4.20`).
- **Tipografías:** Google Fonts (`Fraunces` para títulos/serif y `Plus Jakarta Sans` para cuerpo/sans).
- **Runtime / Contenedor:** Node.js 20 (`node:20-alpine`) con `Dockerfile` multietapa ejecutándose como usuario no root (`nextjs`).
- **API interna:** Route Handler de Next.js en `src/app/api/carta/route.ts` (`GET` y `POST`, `dynamic = 'force-dynamic'`).
- **Despliegue objetivo:** Google Cloud Run (puerto `8080`, `HOSTNAME="0.0.0.0"`).

---

## Funcionalidades

La interfaz se organiza en dos paneles principales: el formulario a la izquierda y el **Buzón Postal Navideño** a la derecha (con dos pestañas: **Postal de Santa** y **Cartas recientes**).

### Formulario (`Escribe tu carta`)

- Campos obligatorios con validación tanto en cliente como en servidor:
  - **Tu nombre** (`nombre`): máximo `80` caracteres.
  - **Tu ciudad** (`ciudad`): máximo `80` caracteres.
  - **Tu carta para Santa** (`carta`): máximo `500` caracteres, con contador en vivo (`X/500`) que cambia de color al quedar `40` caracteres o menos.
- **Sugerencias rápidas:** cuatro chips que rellenan el texto de la carta con un clic (*Paz para mi familia*, *Un regalo creativo*, *Un libro mágico*, *Solo agradecer*).
- **Estados de envío y error:** muestra errores por campo, errores generales en caso de fallo de red o validación, y un botón con indicador de carga mientras se procesa la solicitud (`POST /api/carta`).

### Postal (`Postal de Santa`)

- Muestra la respuesta de Santa en un formato de postal con borde de correo aéreo, cabecera con **sello de origen**, destinatario (nombre y ciudad), fecha/hora formateada en español (`es-ES`) y un **sello postal decorativo** (*Polo Norte · 25 DIC · Franquicia Real*).
- Incluye saludo personalizado, cuerpo de la respuesta, despedida, firma y una caja con el texto original de la carta recibida.
- Maneja tres estados visuales: **vacío** (invita a escribir o abrir una carta reciente), **cargando** (animación mientras los elfos entregan la carta) y **postal activa**.

### Cartas recientes (`Cartas recientes`)

- Pestaña con contador de cartas disponibles que consulta `GET /api/carta` (`cache: 'no-store'`).
- Lista las cartas más recientes (orden inverso cronológico, hasta `20` mostradas por defecto desde el endpoint) con nombre, ciudad, fecha y vista previa del mensaje.
- Al hacer clic en cualquier tarjeta, abre su postal completa en la pestaña **Postal de Santa**.
- Al iniciar el servidor por primera vez, el buzón se precarga con una carta de ejemplo (*Sofía Mendoza*, Ciudad de México) para que la vista nunca aparezca vacía.

---

## Estructura de archivos

```text
correspondencia-santa/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── carta/
│   │   │       └── route.ts    # Route Handler (GET y POST) con validación y control de caché
│   │   ├── globals.css         # Estilos base de Tailwind, variables de fuente y utilidades visuales
│   │   ├── layout.tsx          # Layout raíz en español, metadatos y carga de Google Fonts
│   │   └── page.tsx            # Página principal cliente: formulario, postal y cartas recientes
│   └── lib/
│       └── santa.ts            # Lógica de negocio: tipos, límites, plantillas y almacén en memoria
├── .dockerignore               # Exclusiones para la construcción de la imagen Docker
├── .gcloudignore               # Exclusiones para subir el contexto a Cloud Build / Cloud Run
├── .gitignore                  # Exclusiones de Git
├── Dockerfile                  # Build multietapa (deps → builder → runner) para Cloud Run
├── next.config.mjs             # Configuración de Next.js (output: 'standalone', reactStrictMode)
├── package.json                # Dependencias y scripts npm
├── postcss.config.mjs          # Configuración de PostCSS
├── tailwind.config.ts          # Paleta personalizada (lino, arándano, abeto, latón, tinta) y fuentes
└── tsconfig.json               # Configuración de TypeScript
```

---

## Cómo correr en local

### Requisitos previos

- **Node.js 20** (o compatible con Next.js 14) y `npm`.

### Pasos

1. Instalar dependencias:

   ```bash
   npm install
   ```

2. Iniciar el servidor de desarrollo:

   ```bash
   npm run dev
   ```

3. Abrir [http://localhost:3000](http://localhost:3000) en el navegador.

### Otros scripts útiles

```bash
npm run build   # Compila la aplicación en modo producción (standalone)
npm run start   # Ejecuta el build de producción
npm run lint    # Ejecuta ESLint de Next.js
```

---

## Cómo desplegar en Cloud Run

La aplicación ya está preparada para **Google Cloud Run**: `next.config.mjs` usa `output: 'standalone'`, el `Dockerfile` expone el puerto `8080` con `HOSTNAME="0.0.0.0"` y `.gcloudignore` evita subir archivos innecesarios (`node_modules`, `.next`, `.env*`, etc.).

### Requisitos previos

- Cuenta y proyecto en Google Cloud con facturación habilitada.
- [Google Cloud CLI (`gcloud`)](https://cloud.google.com/sdk/docs/install) instalado y autenticado.

### Despliegue directo desde el código fuente

```bash
gcloud config set project TU_PROJECT_ID

gcloud run deploy correspondencia-santa \
  --source . \
  --region us-central1 \
  --allow-unauthenticated
```

`gcloud run deploy --source .` utiliza el `Dockerfile` de la raíz del proyecto para construir la imagen con Cloud Build, publicarla en Artifact Registry y levantar el servicio en Cloud Run.

### Prueba local opcional con Docker

```bash
docker build -t correspondencia-santa .
docker run -p 8080:8080 correspondencia-santa
```

Luego accede a [http://localhost:8080](http://localhost:8080).

---

## Decisiones tomadas

- **Respuestas prediseñadas por ahora:** `generarRespuesta()` en `src/lib/santa.ts` selecciona entre `5` plantillas locales en español usando una semilla determinista combinada con un índice rotativo. Esto permite probar todo el flujo de extremo a extremo sin depender de claves de API externas ni latencia de red.
- **Contrato preparado para IA:** `generarRespuesta()` recibe `CartaInput` (`nombre`, `ciudad`, `carta`) y devuelve `RespuestaSanta` (`id`, `saludo`, `cuerpo`, `despedida`, `firma`, `sello`, `fechaRespuesta`), pensado como único punto de cambio para conectar un modelo de IA.
- **Cartas guardadas en memoria:** las cartas se almacenan en `globalThis.__correspondenciaSantaCartas` con un tope de `50` registros (`MAX_CARTAS_EN_MEMORIA`). En desarrollo persiste entre *hot-reloads*, pero en producción los datos se reinician cuando se redeploya o escala a cero la instancia, y no se comparten entre múltiples réplicas de Cloud Run.
- **Carta de ejemplo inicial:** se inserta una carta precargada si el almacén está vacío para mostrar el diseño y flujo de la pestaña **Cartas recientes** desde la primera visita.
- **Validación duplicada (cliente y servidor):** el formulario valida campos en el navegador para feedback inmediato y `POST /api/carta` vuelve a validar y recortar espacios para proteger la API.
- **Build `standalone` y `force-dynamic`:** `output: 'standalone'` reduce el tamaño de la imagen Docker para arranques más rápidos en Cloud Run, y `export const dynamic = 'force-dynamic'` junto con `Cache-Control: no-store` asegura que `GET /api/carta` devuelva siempre el estado actual en memoria.
- **Identidad visual propia:** paleta personalizada en `tailwind.config.ts` (`lino`, `arandano`, `abeto`, `laton`, `tinta`) con tipografías `Fraunces` y `Plus Jakarta Sans`, y sin dependencias de librerías de iconos externas (SVGs inline).

---

## Pendientes

- **Conectar un modelo de IA para que Santa responda:** reemplazar la lógica de plantillas en `generarRespuesta()` (`src/lib/santa.ts`) por una llamada a un LLM (por ejemplo, **Gemini** vía `@google/genai` o Vertex AI), convirtiendo la función en `async` y ajustando la llamada en `POST /api/carta`, manteniendo el contrato `CartaInput` → `RespuestaSanta`. Incluir manejo de variables de entorno (Secret Manager en Cloud Run), tiempos límite, moderación básica y respaldo en caso de error.
- **Guardar las cartas de forma permanente:** reemplazar el almacén en memoria (`globalThis.__correspondenciaSantaCartas`) por una base de datos persistente (por ejemplo, **Cloud Firestore**, **Cloud SQL / PostgreSQL** o **Supabase**) para que las cartas no se pierdan al reiniciar o escalar instancias en Cloud Run y se compartan entre todas las réplicas.
- **Mejoras opcionales a futuro:** paginación en **Cartas recientes**, filtros o moderación de contenido enviado antes de mostrarlo públicamente, limitación de tasa (*rate limiting*) en `POST /api/carta`, tests automatizados (unitarios para `santa.ts` y de integración para `/api/carta`), y botón para compartir o descargar la postal como imagen.

# Q'Parche | Camisetas Barranquilla

Tienda web de camisetas personalizadas estilo automovilismo en Barranquilla, Colombia, con asistente comercial real impulsado por Gemini (`@google/genai`) en `/api/chat`.

## Requisitos

- Node.js 22+
- npm
- Una clave válida de Gemini API (`GEMINI_API_KEY`)
- Para producción en Vercel: una base Redis REST (por ejemplo Upstash Redis o Vercel KV) para límites de consumo persistentes

## Instalación local

1. Instala las dependencias:
   ```bash
   npm install
   ```

2. Crea tu archivo `.env.local` a partir de `.env.example` (nunca subas `.env.local` a Git):
   ```bash
   cp .env.example .env.local
   ```

3. Configura al menos `GEMINI_API_KEY` en `.env.local`:
   ```env
   GEMINI_API_KEY=tu_clave_de_gemini
   GEMINI_MODEL=auto
   ```

4. Inicia el servidor de desarrollo (puerto `3000`):
   ```bash
   npm run dev
   ```

## Variables de entorno

| Variable | Uso | Obligatoria |
|---|---|---|
| `GEMINI_API_KEY` | Clave privada de Google Gemini (solo servidor) | Sí |
| `GEMINI_MODEL` | Modelo usado por `/api/chat` (`auto` por defecto: consulta `models.list()` y elige un modelo rápido/económico compatible con `generateContent`, o puedes fijar un ID exacto) | No |
| `UPSTASH_REDIS_REST_URL` | URL REST de Upstash Redis (también admite `KV_REST_API_URL`) | Sí en producción |
| `UPSTASH_REDIS_REST_TOKEN` | Token REST de Upstash Redis (también admite `KV_REST_API_TOKEN`) | Sí en producción |
| `ALLOWED_ORIGINS` | Lista separada por comas de orígenes permitidos en `/api/chat` | No |
| `RATE_LIMIT_SALT` | Salt opcional para hash de IPs en el limitador | No |

## Cómo verificar modelos disponibles y probar una respuesta real de Gemini

Para consultar qué modelos tiene habilitados tu `GEMINI_API_KEY` con `generateContent`:

```bash
curl -s "https://generativelanguage.googleapis.com/v1beta/models?key=TU_GEMINI_API_KEY"
```

Con `GEMINI_API_KEY` configurada en `.env.local` y el servidor corriendo (`npm run dev`):

```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [
      { "role": "user", "content": "Busco una camiseta para regalo, talla M, presupuesto 70 mil, me gusta Ferrari" }
    ]
  }'
```

O abre la aplicación en `http://localhost:3000`, ve a la sección **«Encuentra tu camiseta con IA»** (o toca **Asesor IA** en la barra superior en móvil) y conversa con el asistente.

## Datos comerciales editables

Los datos reales del catálogo, precios, envíos, tiempos y pagos están centralizados en `data/storeCatalog.ts`. Allí también encontrarás la sección `pendingSellerDetails` para completar datos que aún no existen en el proyecto (medidas exactas por talla en cm, gramaje de tela, descuentos al por mayor, horarios, dirección o correo).

## Despliegue en Vercel

1. Sube el repositorio a GitHub e impórtalo en Vercel.
2. En **Project Settings > Environment Variables**, agrega:
   - `GEMINI_API_KEY`
   - `GEMINI_MODEL=auto` (o un ID específico verificado en `models.list()`)
   - `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN` (puedes crear una base gratuita en Upstash o desde el Marketplace de Vercel)
   - `ALLOWED_ORIGINS=https://tu-dominio.vercel.app` (recomendado)
3. Comando de build: `npm run build` · Directorio de salida: `dist`.
4. `vercel.json` enruta `/api/*` hacia la función serverless `/api/chat.ts` y el resto hacia la SPA.

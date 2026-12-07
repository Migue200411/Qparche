# Q'Parche | Camisetas Barranquilla — Q'Parche AI & Actinexo Analytics

Tienda web de camisetas personalizadas estilo automovilismo en Barranquilla, Colombia, con asistente comercial real impulsado por Gemini (`@google/genai`), protección persistente en Upstash Redis, persistencia en Supabase PostgreSQL y panel administrativo privado `/admin` (**Q'Parche Analytics — Powered by Actinexo**).

## Requisitos

- Node.js 22+
- `GEMINI_API_KEY`
- Upstash Redis REST (`UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN`) para límites persistentes en producción
- Proyecto en Supabase (PostgreSQL + Auth)

## Instalación local

1. Instala las dependencias:
   ```bash
   npm install
   ```
2. Crea `.env.local` a partir de `.env.example` (nunca subas `.env.local` a Git).
3. Ejecuta la migración SQL de `supabase/migrations/001_qparche_actinexo_schema.sql` en tu proyecto de Supabase.
4. Inicia el servidor de desarrollo (puerto `3000`):
   ```bash
   npm run dev
   ```

## Configuración de Supabase y usuario administrador

1. En **Supabase > SQL Editor**, ejecuta el contenido completo de `supabase/migrations/001_qparche_actinexo_schema.sql`.
2. En **Supabase > Authentication > Users**, crea el usuario administrador con correo y contraseña reales (desactiva auto-registro público si no deseas altas abiertas).
3. Registra su correo en la tabla `business_admins` o en la variable `ADMIN_ALLOWED_EMAILS` de Vercel:
   ```sql
   INSERT INTO public.business_admins (business_id, user_id, email, role)
   VALUES ('qparche', '<UUID_DEL_USUARIO_EN_AUTH>', 'tu-correo@dominio.com', 'owner')
   ON CONFLICT (business_id, email) DO UPDATE SET is_active = true, user_id = EXCLUDED.user_id;
   ```
4. Accede al panel privado en `/admin` (por ejemplo `https://qparche.vercel.app/admin` o `/#/admin`).

## Variables de entorno en Vercel

### Privadas (solo servidor, sin prefijo `VITE_`)
- `GEMINI_API_KEY`: Clave privada de Google Gemini.
- `GEMINI_MODEL`: `auto` o ID específico compatible con `generateContent`.
- `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN`: Credenciales REST de Upstash Redis.
- `SUPABASE_URL`: URL del proyecto Supabase.
- `SUPABASE_SERVICE_ROLE_KEY`: Clave `service_role` de Supabase (exclusiva del servidor).
- `ADMIN_ALLOWED_EMAILS`: Correos autorizados separados por coma.
- `ALLOWED_ORIGINS`: Ej. `https://qparche.vercel.app`.
- `RATE_LIMIT_SALT`: Cadena aleatoria para anonimizar hashes.
- `DEFAULT_BUSINESS_ID`: `qparche`.
- `AI_RATE_LIMIT_HOURLY=10`
- `AI_RATE_LIMIT_DAILY_GLOBAL=100`
- `AI_MAX_OUTPUT_TOKENS=300`
- `AI_MAX_INPUT_CHARS=600`
- `AI_MAX_HISTORY_MESSAGES=6`
- `AI_RETENTION_DAYS=30`

### Públicas (frontend, prefijo `VITE_`)
- `VITE_SUPABASE_URL`: URL del proyecto Supabase.
- `VITE_SUPABASE_ANON_KEY`: Clave `anon` pública de Supabase para el inicio de sesión en `/admin`.

## Retención y limpieza de datos

- Por defecto, el texto completo de los mensajes solo se almacena si el visitante marca el consentimiento explícito y expira a los 30 días (`retention_days` editable desde `/admin`).
- Desde `/admin > Límites y retención` puedes ejecutar **Purgar expirados ahora** manualmente, o programar en Supabase (`pg_cron` en plan Pro / cron externo) `SELECT * FROM public.cleanup_expired_assistant_data('qparche');`.

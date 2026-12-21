# APLICACIONWEBCHAT

Chat con IA. Arquitectura cliente-servidor:

- `client/`: Next.js 16 + React 19 + Tailwind 4 (TypeScript)
- `server/`: Node + Express 5 en ESM (API, LLM, tools, base de datos)

## Estructura

```
package.json        scripts para levantar cliente y servidor juntos

client/src/
  app/
    page.tsx                     inicio: elegir repositorio
    repos/[owner]/[repo]/        chat de un repositorio
  components/
    ui/             piezas genéricas: Button, Card, Badge, Logo, ThemeToggle
    layout/         AppShell (sidebar + menú móvil), Sidebar, RepoList, TopBar
    home/           formulario de repositorio y video demo
    chat/           vista del chat, mensajes, estados (carga/error), input, feedback
    triage/         resultado del análisis: tabla/tarjetas de issues, badges, RepoCard
    debug/          panel de debug (lateral en desktop, hoja inferior en celular)
  contexts/         ShellContext (abrir el menú móvil desde cualquier TopBar)
  data/             datos de ejemplo mientras no hay conexión con el server
  hooks/            useTheme (claro/oscuro)
  utils/            funciones puras: cn, formato de números, parseRepo, script del tema
  types/            tipos compartidos (chat, repo, triage)

server/
  index.js          levanta el servidor (y exporta la app para Vercel)
  src/
    app.js          configuración de Express (middlewares + rutas)
    config/
      env.js        variables de entorno validadas con Zod
      logger.js     logger estructurado (pino)
      redis.js      cliente de Upstash Redis (opcional)
    routes/         definición de endpoints (/api/...)
    controllers/    reciben el request y arman la respuesta
    services/
      llm/          integración con OpenAI y prompts
      tools/        tools que el LLM puede llamar
      external/     clientes de APIs externas
    schemas/        esquemas Zod (requests y outputs del LLM)
    middleware/
      httpLogger.js       log por request + X-Request-Id
      handleRateLimit.js  rate limit (Upstash o memoria)
      errorHandler.js     respuesta de error centralizada
      notFound.js         404
    database/       SQL y acceso a datos
    utils/
      AppError.js          error con código HTTP
      ExternalApiError.js  error tipado de APIs externas
      fetchWithTimeout.js  fetch con timeout, reintentos y validación
```

## Correr en local

Requiere Node 20 o superior.

```bash
# 1. Variables de entorno
cp server/.env.example server/.env
cp client/.env.example client/.env.local

# 2. Dependencias (raíz, server y client)
npm run install:all

# 3. Levantar todo
npm run dev
```

- Cliente: http://localhost:3000
- Servidor: http://localhost:4000/api/health

También se pueden levantar por separado con `npm run dev:server` y `npm run dev:client`.

## Variables de entorno

### server/.env

| Variable | Obligatoria | Descripción |
|---|---|---|
| `NODE_ENV` | No | `development` (default), `production` o `test` |
| `PORT` | No | Puerto del server (default `4000`) |
| `CLIENT_URL` | No | Origen permitido por CORS (default `http://localhost:3000`) |
| `LOG_LEVEL` | No | Nivel de log (default `info`) |
| `OPENAI_API_KEY` | Sí* | API key de OpenAI |
| `SUPABASE_URL` | Sí* | URL del proyecto de Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Sí* | Key de servicio de Supabase (solo server) |
| `UPSTASH_REDIS_REST_URL` | En producción | Redis para el rate limit compartido |
| `UPSTASH_REDIS_REST_TOKEN` | En producción | Token de Upstash |

\* Pasan a ser obligatorias cuando se implementan el chat y la persistencia.

Si una variable obligatoria falta o es inválida, el server no arranca y muestra cuál es.

### client/.env.local

| Variable | Descripción |
|---|---|
| `NEXT_PUBLIC_API_URL` | URL del server (default local `http://localhost:4000`) |

## Decisiones técnicas

### Cliente y servidor separados
El server concentra todo lo sensible (API keys, LLM, base de datos). El cliente solo habla con el server por HTTP. Cada uno se despliega como un proyecto independiente en Vercel.

### Rate limiting
En Vercel cada request puede ejecutarse en una instancia distinta, así que un contador en memoria no limita de verdad. Por eso:

- **Con Upstash configurado**: contador compartido en Redis con ventana deslizante (`@upstash/ratelimit`).
- **Sin Upstash** (desarrollo local): contador en memoria con `express-rate-limit`, y un warning al arrancar.
- **Si Redis falla**: el request se permite (fail-open) y se loguea. Se prioriza la disponibilidad del chat sobre el límite.

Hay dos limiters: uno general (60 req/min por IP) y otro para el endpoint del chat (10 req/min por IP), que es el que consume tokens del LLM.

### Logging y trazabilidad
Logs estructurados con `pino`: JSON en producción y formato legible en desarrollo. Cada request recibe un `X-Request-Id` (o reutiliza el que manda el cliente). Ese id se devuelve en el header y en las respuestas de error, así que un error que ve el usuario se puede encontrar en los logs. Los headers sensibles se ocultan.

### Llamadas a APIs externas
Todas pasan por `fetchWithTimeout`:

- **Timeout** de 5 s por intento.
- **Reintentos** con backoff exponencial para timeouts, errores de red, 5xx y 429. En 429 respeta `Retry-After`.
- **Solo GET/HEAD se reintentan** por defecto, para no duplicar operaciones.
- **Validación** de la respuesta con un esquema Zod.
- **Errores tipados** (`ExternalApiError` con `kind`: `TIMEOUT`, `NOT_FOUND`, `RATE_LIMITED`, etc.). Así una tool puede decidir qué hacer; por ejemplo, avisarle al LLM que una ciudad no existe en vez de cortar la conversación.

El peor caso con los valores por defecto es de unos 10 s, por debajo del límite de duración de una función en Vercel.

### Manejo de errores
Express 5 reenvía los errores de handlers async al `errorHandler`, que los traduce a respuestas consistentes (`{ error, requestId }`). Cubre validación de Zod, JSON inválido, body demasiado grande, fallas de APIs externas y errores inesperados (500, sin filtrar detalles internos).

### ESM
El server usa módulos ES (`import`/`export`), igual que el cliente y que los SDKs actuales.

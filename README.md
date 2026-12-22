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
      database/     una función por archivo con las consultas SQL (pg)
      llm/          integración con OpenAI y prompts
      tools/        tools que el LLM puede llamar
      github/       cliente de GitHub: githubClient + una función por archivo (fetchRepo, fetchIssues…)
    schemas/        esquemas Zod (requests, respuestas de GitHub y outputs del LLM)
    middleware/
      httpLogger.js       log por request + X-Request-Id
      handleRateLimit.js  rate limit (Upstash o memoria)
      errorHandler.js     respuesta de error centralizada
      notFound.js         404
    database/       schema.sql (tablas de Supabase)
    utils/
      AppError.js          error con código HTTP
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
| `GITHUB_TOKEN` | Recomendada | Token de GitHub de solo lectura. Sin token: 60 requests/hora; con token: 5.000 |
| `GITHUB_API_URL` | No | Base de la API de GitHub (default `https://api.github.com`). Útil para tests |
| `OPENAI_API_KEY` | Sí | API key de OpenAI |
| `OPENAI_MODEL` | No | Modelo de OpenAI. Por defecto `gpt-4o-mini` |
| `DATABASE_URL` | Sí | Conexión a Postgres de Supabase. Usar la URL del **Transaction pooler** (puerto 6543): Supabase → Connect → Transaction pooler |
| `UPSTASH_REDIS_REST_URL` | En producción | Redis para el rate limit compartido |
| `UPSTASH_REDIS_REST_TOKEN` | En producción | Token de Upstash |

Si una variable obligatoria falta o es inválida, el server no arranca y muestra cuál es.

### client/.env.local

| Variable | Descripción |
|---|---|
| `NEXT_PUBLIC_API_URL` | URL del server (default local `http://localhost:4000`) |

## API del servidor

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/health` | Estado del servidor (para monitoreo) |
| GET | `/api/github/repos/:owner/:repo` | Datos del repositorio: estrellas, issues y PRs abiertos, lenguaje |
| GET | `/api/github/repos/:owner/:repo/issues?state=open&limit=10` | Issues (sin pull requests). `limit` de 1 a 30 |
| GET | `/api/github/repos/:owner/:repo/pulls?state=open&limit=10` | Pull requests |
| GET | `/api/github/rate-limit` | Cuota restante de la API de GitHub |
| GET | `/api/chat/:owner/:repo` | Historial del chat de ese repo en este navegador (requiere `X-Client-Id`) |
| POST | `/api/chat/:owner/:repo` | Manda un mensaje: body `{ "message": "..." }`. Responde OpenAI y se guardan los dos mensajes. Máx. 10 por minuto |
| GET | `/api/conversations` | Repos analizados por este navegador (requiere `X-Client-Id`) |
| PUT | `/api/messages/:id/feedback` | Guarda 👍/👎: body `{ "value": "up" \| "down" \| null }` |

Los errores siempre responden `{ error, requestId }` con el código HTTP correspondiente.

## Tests

Con **Vitest**, en una carpeta `tests/` en el server y otra en el cliente:

```bash
npm test                  # server y cliente
npm test --prefix server  # solo el server
npm test --prefix client  # solo el cliente
```

Los tests **no llaman a GitHub, OpenAI ni Supabase**: esas llamadas se reemplazan por respuestas falsas (*mocks*), así corren en un segundo y sin claves.

| Archivo | Qué prueba |
|---|---|
| `server/tests/schemas/schemas.test.js` | Validación de lo que entra: mensaje del chat, owner/repo, voto y argumentos de las herramientas |
| `server/tests/github/githubClient.test.js` | Cada error de GitHub (404, cuota agotada con hora de renovación, límite secundario, 5xx, timeout, sin conexión, formato inesperado) |
| `server/tests/llm/tools.test.js` | Las herramientas de la IA: argumentos inválidos, herramienta inexistente, errores que vuelven a la IA sin cortar el chat |
| `server/tests/llm/classifyIssues.test.js` | La clasificación: caché, JSON estructurado con few-shot, reglas después de la IA, orden, destacado y JSON inválido |
| `client/tests/utils/github.test.ts` | `parseRepo`: formatos de repo y URL aceptados y rechazados |
| `client/tests/utils/format.test.ts` | Números, duraciones y fechas relativas ("hace 3 horas") |
| `client/tests/utils/apiFetch.test.ts` | Pedidos al server: ID anónimo del navegador, errores de la API y server apagado |

## Decisiones técnicas

### Cliente y servidor separados
El server concentra todo lo sensible (API keys, LLM, base de datos). El cliente solo habla con el server por HTTP. Cada uno se despliega como un proyecto independiente en Vercel.

### Rate limiting
En Vercel cada request puede ejecutarse en una instancia distinta, así que un contador en memoria no limita de verdad. Por eso:

- **Con Upstash configurado**: contador compartido en Redis con ventana deslizante (`@upstash/ratelimit`).
- **Sin Upstash** (desarrollo local): contador en memoria con `express-rate-limit`, y un warning al arrancar.
- **Si Redis falla**: el request se permite (fail-open) y se loguea. Se prioriza la disponibilidad del chat sobre el límite.

Hay dos limiters: uno general (300 req/min por IP, holgado porque abrir un repo ya hace varios pedidos) y otro para el endpoint del chat (10 req/min por IP), que es el que consume tokens del LLM.

### Logging y trazabilidad
Logs estructurados con `pino`: JSON en producción y formato legible en desarrollo. Cada request recibe un `X-Request-Id` (o reutiliza el que manda el cliente). Ese id se devuelve en el header y en las respuestas de error, así que un error que ve el usuario se puede encontrar en los logs. Los headers sensibles se ocultan.

### Chat con IA (OpenAI)
Cada mensaje pasa por `POST /api/chat/:owner/:repo`:

1. Se consultan los **datos actuales del repo** en GitHub. Si el repo no existe, se corta acá.
2. Se busca (o crea) la conversación de este navegador y se traen los **mensajes anteriores** (los últimos 20), para que el bot recuerde la charla.
3. Se llama a OpenAI con un *system prompt* que le da los datos generales del repo, las **herramientas** disponibles y reglas claras: responder en español, no inventar datos y usar las herramientas en vez de responder de memoria.
4. Si la IA pide herramientas, se ejecutan y se le devuelven los resultados; se repite hasta que responde con texto (ver abajo).
5. Recién con la respuesta lista se **guardan los dos mensajes**, la respuesta con sus fuentes. Si OpenAI falla, no queda un mensaje sin contestar en el historial.

- **Modelo**: `gpt-4o-mini` por defecto (barato y rápido), configurable con `OPENAI_MODEL`.
- **Errores claros**: clave inválida, cuenta sin crédito, demasiadas consultas o timeout (30 s) se traducen a mensajes para el usuario, que puede reintentar desde el chat.
- **Rate limit propio**: 10 mensajes por minuto, porque cada mensaje gasta tokens.

### Herramientas (tool calling)
La IA decide qué consultar según la pregunta, con *function calling* nativo de OpenAI (`services/llm/tools/`, un archivo por herramienta):

| Herramienta | Cuándo la usa | Qué hace |
|---|---|---|
| `list_issues` | Preguntas sobre bugs, pedidos o problemas | Issues recientes (sin PRs) con etiquetas y el comienzo de la descripción |
| `list_pull_requests` | Preguntas sobre PRs | PRs recientes con estado (abierto, cerrado, mergeado) y si es borrador |
| `get_issue` | Preguntas por un issue puntual (`#123`) | El issue completo, con su descripción |
| `classify_issues` | Pedidos de clasificar, priorizar o "qué atiendo primero" | Clasifica los issues abiertos (ver abajo) y los muestra en una tabla |

- **La IA elige, el código controla**: no hay `if` que decidan por palabras clave. Pero los argumentos que manda la IA se **validan con Zod** (por ejemplo, `limit` de 1 a 20) antes de llamar a GitHub.
- **Los errores no cortan el chat**: si una herramienta falla (issue inexistente, cuota agotada, argumentos inválidos), se le devuelve el error a la IA para que se lo explique al usuario.
- **Máximo 4 vueltas** por mensaje: en la última se le prohíbe pedir herramientas (`tool_choice: "none"`), así nunca queda en un bucle.
- **Fuentes**: cada herramienta usada se guarda como fuente y se muestra debajo de la respuesta, con link a GitHub. Los `#123` del texto también son links.
- **Panel de debug**: muestra qué herramientas eligió la IA, con qué argumentos, cuánto tardó cada una, cuántas vueltas hubo con el modelo y los tokens de todas las vueltas.

### Clasificación de issues (JSON estructurado)
La herramienta `classify_issues` (`services/llm/classifyIssues.js`) devuelve, para cada issue: tipo (`bug`, `feature`, `docs`, `question`), prioridad (`high`, `medium`, `low`), área, motivo, confianza (0 a 1) y etiquetas sugeridas.

1. **Caché**: antes de llamar a OpenAI se buscan en `issue_classifications` los issues ya clasificados. Si su `updated_at` en GitHub no cambió, se reutilizan: no se gastan tokens ni se cambia el resultado.
2. **Structured outputs**: a OpenAI se le pide la respuesta con un JSON Schema generado desde el schema de Zod (`schemas/classification.js`), con `temperature: 0` para que la misma entrada dé el mismo resultado.
3. **Few-shot**: el prompt incluye 2 ejemplos resueltos (un bug de regresión, una pregunta, un pedido de feature y un error de documentación), con el criterio de prioridad explicado. Así la IA clasifica igual en todos los repositorios.
4. **Validación con Zod**: la respuesta se valida aunque OpenAI respete el formato. Si no cumple, se devuelve un error claro y no se guarda nada.
5. **Lógica de negocio después del LLM**: solo se aceptan los issues que se mandaron (se descartan números inventados), la confianza se acota entre 0 y 1, el área y el motivo se recortan y se dejan como máximo 5 etiquetas.
6. Se guarda en Supabase, se ordena por prioridad y se destaca el issue de prioridad alta con más confianza.

En el chat se ve como tabla, con el motivo de cada issue y un botón **Copiar JSON** con el resultado estructurado. El panel de debug muestra si salió de la caché y suma los tokens de la clasificación.

### Persistencia (Supabase)
El esquema está en `server/src/database/schema.sql` (se aplica desde el SQL Editor de Supabase). Hay 4 tablas: `conversations`, `messages`, `issue_classifications` y `feedback`.

- **Sin login**: cada navegador genera un UUID, lo guarda en `localStorage` y lo manda en el header `X-Client-Id`. El server valida el formato y filtra todo por ese ID, así cada persona ve solo su historial. *Limitación*: si se borran los datos del navegador se pierde el historial. *Mejora futura*: login con GitHub usando Supabase Auth.
- **Acceso con SQL (`pg`)**: las consultas están escritas en SQL plano, una función por archivo en `services/database/`. Se eligió SQL sobre el cliente JS de Supabase porque es más legible (sobre todo con joins) y los errores se lanzan solos, sin revisar `{ data, error }` en cada consulta.
- **Conexiones en serverless**: en Vercel cada instancia abre sus propias conexiones, por eso se usa el *pooler* de Supabase (puerto 6543) y un pool chico (`max: 5`).
- **Seguridad**: RLS activado y sin políticas públicas, así nadie accede desde el navegador; solo el server, con la conexión directa. Las consultas usan parámetros (`$1`, `$2`), nunca texto concatenado, para evitar inyección SQL.
- **Caché de clasificaciones**: la clasificación de cada issue se guarda junto con su `updated_at` de GitHub. Si el issue no cambió, se reutiliza en vez de volver a llamar al LLM (ahorra tokens y tiempo).
- **Errores**: si una consulta falla, `pg` lanza el error y llega al `errorHandler`, que responde 500 y lo registra en el log.
- **Prueba de conexión**: `npm run db:check --prefix server` crea datos de prueba con las mismas funciones que usa la app, verifica que se lean bien y los borra.

### Integración con GitHub
Se eligió la API REST de GitHub porque es el centro del producto: el asistente analiza repositorios reales. Todos los pedidos pasan por una sola función, `githubGet` (`services/github/githubClient.js`), que:

- corta el pedido a los **8 segundos** (timeout),
- traduce cada código de error de GitHub a un **mensaje claro** para el usuario,
- **valida la respuesta con Zod** antes de usarla.

Cada respuesta se transforma a un formato propio, así el resto de la app no depende de la forma exacta de los datos de GitHub. No hay reintentos automáticos a propósito: simplifica el código y evita gastar cuota; el usuario puede reintentar desde la interfaz.

- **Issues vs. pull requests**: el endpoint `/issues` de GitHub también devuelve PRs. Se filtran por el campo `pull_request`, y se piden de más para completar el `limit`.
- **Conteo de issues**: `open_issues_count` de GitHub suma issues y PRs. Se cuentan los PRs con la API de búsqueda y se restan. Si esa búsqueda falla (tiene su propio límite), el repo se devuelve igual con esos dos números en `null`.
- **Rate limit de GitHub**: cuando se agota la cuota, GitHub responde **403** (no 429) con `x-ratelimit-remaining: 0`. Se detecta y se informa a qué hora se renueva. Si es el límite secundario (muchas consultas seguidas), se pide esperar unos segundos.
- **Errores claros**: repo inexistente o privado → 404 con mensaje para el usuario; issues desactivados (410) → 404; formato inesperado → 502; timeout → 504; cuota agotada → 503.
- **Cuerpo de los issues**: se recorta a 2.000 caracteres para no gastar tokens del LLM de más.
- **Validación de parámetros**: `owner`, `repo`, `state` y `limit` se validan con Zod antes de llamar a GitHub, con las mismas reglas de nombres que usa GitHub.

### Manejo de errores
Express 5 reenvía los errores de handlers async al `errorHandler`, que los traduce a respuestas consistentes (`{ error, requestId }`). Cubre validación de Zod, JSON inválido, body demasiado grande, fallas de APIs externas y errores inesperados (500, sin filtrar detalles internos).

### ESM
El server usa módulos ES (`import`/`export`), igual que el cliente y que los SDKs actuales.

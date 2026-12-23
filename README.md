# <img src="docs/logo.png" alt="" width="36" align="top"> GitHub Assistance

**Asistente de triage para issues y pull requests de GitHub.** Pegás un repositorio público y la IA lee sus issues y PRs reales, los clasifica por tipo, prioridad y área, y te explica qué atender primero. Después seguís preguntando en lenguaje natural.

🔗 **App:** https://github-assistance.vercel.app

🔌 **API:** https://github-assistance-api.vercel.app/api/health

### Demo en escritorio

https://github.com/user-attachments/assets/645792cc-22ea-4403-919a-f07b291a5724


### Demo en celular

https://github.com/user-attachments/assets/52f83449-4674-46cc-a3d4-5d2b48ca5d93



---

## Índice

1. [Definición del producto](#definición-del-producto)
2. [User stories](#user-stories)
3. [Funcionalidades y bonus](#funcionalidades-y-bonus)
4. [Decisiones técnicas y trade-offs](#decisiones-técnicas-y-trade-offs)
5. [Limitaciones conocidas](#limitaciones-conocidas)
6. [Mejoras futuras](#mejoras-futuras)
7. [Arquitectura](#arquitectura)
8. [Correr en local](#correr-en-local)
9. [Variables de entorno](#variables-de-entorno)
10. [API del servidor](#api-del-servidor)
11. [Tests](#tests)
12. [Bonus que no implementé y por qué](#bonus-que-no-implementé-y-por-qué)

---

## Definición del producto

### Problema que resuelve
Un repositorio activo acumula decenas de issues y PRs sin ordenar: bugs críticos mezclados con preguntas, pedidos de features y errores de tipeo en la documentación. Decidir qué atender primero obliga a abrir uno por uno, leerlos y clasificarlos a mano. Es lento, y lo urgente se pierde entre lo que no lo es.

### Público objetivo
- **Mantenedores** de proyectos open source que reciben más issues de los que pueden leer.
- **Equipos de desarrollo** que hacen triage semanal y quieren llegar a la reunión con todo ya ordenado.
- **Contribuidores nuevos** que quieren entender en qué está un proyecto y dónde pueden ayudar.

### Propuesta de valor
- **En segundos sabés qué atender primero**: cada issue sale con tipo, prioridad, área y el motivo de la decisión.
- **Datos reales, no inventados**: la IA consulta GitHub en vivo con herramientas y cita las fuentes con link a cada issue o PR.
- **Conversación, no un reporte fijo**: después del análisis seguís preguntando ("¿qué PRs esperan revisión?", "contame del #123").
- **IA solo donde aporta**: para ver la lista cruda de los últimos issues o PRs hay botones que van directo a GitHub, sin IA: es instantáneo y no gasta tokens.
- **Sin registro**: pegás el repo y empezás. Tu historial queda guardado en tu navegador.
- **Transparente**: un panel de debug muestra qué herramientas eligió la IA, cuánto tardó cada paso y cuántos tokens usó.

---

## User stories

### 1. Priorizar los issues de un repositorio
**Como** mantenedor de un proyecto open source
**quiero** que los issues abiertos se clasifiquen por tipo y prioridad
**para** saber en qué trabajar primero sin leerlos uno por uno.

Criterios de aceptación:
- [x] Al pedir "Clasificá los issues", cada issue muestra tipo (`bug`, `feature`, `docs`, `question`), prioridad (`alta`, `media`, `baja`), área y el motivo.
- [x] Los issues se ordenan por prioridad y se destaca el más urgente.
- [x] Cada issue tiene un link a GitHub.
- [x] Si un issue no cambió desde la última clasificación, se reutiliza el resultado sin volver a llamar a la IA.
- [x] El resultado se puede copiar como JSON.

### 2. Preguntar en lenguaje natural sobre el repositorio
**Como** integrante de un equipo de desarrollo
**quiero** preguntar por los bugs, PRs o un issue puntual en mis palabras
**para** obtener respuestas con datos actuales sin navegar GitHub.

Criterios de aceptación:
- [x] La IA elige sola qué consultar (issues, PRs, un issue puntual o la clasificación) según la pregunta.
- [x] La respuesta muestra las fuentes que usó, con link a GitHub, y los `#123` del texto son links.
- [x] Si pregunto por un issue que no existe, la respuesta lo dice claramente en vez de inventar.
- [x] Si GitHub o OpenAI fallan, veo un mensaje claro y puedo reintentar.

### 3. Retomar un análisis anterior
**Como** usuario que analiza varios repositorios
**quiero** que mis conversaciones queden guardadas
**para** volver a un repo otro día sin empezar de cero.

Criterios de aceptación:
- [x] La barra lateral lista los repos que analicé, en orden fijo.
- [x] Al abrir un repo veo la conversación completa, con tablas y fuentes.
- [x] Funciona sin crear una cuenta.
- [x] Cada navegador ve solo su propio historial.

### 4. Evaluar y auditar las respuestas de la IA
**Como** desarrollador que evalúa la herramienta
**quiero** ver cómo decidió la IA y calificar sus respuestas
**para** confiar en el resultado y detectar errores.

Criterios de aceptación:
- [x] El panel de debug muestra las herramientas usadas con sus argumentos, la duración de cada paso, las vueltas con el modelo y los tokens.
- [x] Puedo marcar cada respuesta con 👍 o 👎, y el voto queda guardado.
- [x] Si guardar el voto falla, el botón vuelve a su estado anterior.

---

## Funcionalidades y bonus

**Requisitos base**
- ✅ Chat web desplegado en Vercel (cliente y servidor por separado).
- ✅ Historial persistente en Supabase (Postgres).
- ✅ Validación de entradas con Zod en el cliente y el servidor.
- ✅ Estados claros de carga, error y éxito, con reintento.
- ✅ OpenAI para interpretar la intención, generar respuestas y devolver JSON estructurado.
- ✅ API externa real: GitHub REST, con manejo de errores HTTP, rate limit, timeout y validación de la respuesta.
- ✅ 4 herramientas que la IA elige sola.
- ✅ `.env.example` en cliente y servidor.

**Bonus**
- ⭐ **Tool calling nativo** de OpenAI, con argumentos validados y máximo 4 vueltas.
- ⭐ **Few-shot prompting** en la clasificación.
- ⭐ **Structured outputs**: JSON Schema generado desde Zod.
- ⭐ **Panel de debug**: decisión de la IA, pasos, tokens y latencia.
- ⭐ **Feedback 👍/👎** persistido, con actualización optimista.
- ⭐ **Caché de clasificaciones** según el `updated_at` de cada issue.
- ⭐ **Rate limiting** con Upstash Redis.
- ⭐ **Tests automáticos** con Vitest (63 tests, sin llamar a servicios reales).
- ⭐ **Observabilidad (parcial)**: logs estructurados con `pino`, un `X-Request-Id` en cada request para seguirlo en los logs, y el panel de debug con herramientas, tiempos y tokens de cada respuesta. Es parcial porque no guarda el historial de las llamadas a la IA en una plataforma de traces (ver [abajo](#bonus-que-no-implementé-y-por-qué)).
- ⭐ **Accesibilidad básica**: botones con nombre para lectores de pantalla (ARIA), navegación completa con teclado (foco visible, Escape, link "Saltar al contenido"), las respuestas del chat se anuncian solas y el contraste pasa en modo claro y oscuro (verificado con axe).
- ⭐ **Modo claro/oscuro** y diseño responsive.

---

## Decisiones técnicas y trade-offs

### ¿Por qué estas APIs y herramientas?

**GitHub REST API.** Es el centro del producto: el asistente analiza repositorios reales. Es pública, está bien documentada y tiene datos que cambian todo el tiempo, así que la IA necesita consultarla en vivo y no responder de memoria. Con un token de solo lectura la cuota sube de 60 a 5.000 requests por hora.

**OpenAI (`gpt-4o-mini`).** Barato y rápido, y soporta tool calling y structured outputs, que son las dos piezas del producto. El modelo se cambia con `OPENAI_MODEL`.

**Supabase (Postgres).** Base relacional gestionada, gratis para empezar y con un pooler preparado para serverless. Guarda 4 tablas: `conversations`, `messages`, `issue_classifications` y `feedback`.

**Las 4 herramientas de la IA** (`server/src/services/llm/tools/`, un archivo por herramienta):

| Herramienta | Cuándo la usa | Qué hace |
|---|---|---|
| `list_issues` | Preguntas sobre bugs, pedidos o problemas | Issues recientes (sin PRs) con etiquetas y el comienzo de la descripción |
| `list_pull_requests` | Preguntas sobre PRs | PRs recientes con estado (abierto, cerrado, mergeado) y si es borrador |
| `get_issue` | Preguntas por un issue puntual (`#123`) | El issue completo, con su descripción |
| `classify_issues` | "Clasificá", "priorizá", "qué atiendo primero" | Clasifica los issues abiertos y los muestra en una tabla |

Se eligieron herramientas chicas y específicas en vez de una sola genérica: la IA elige mejor, cada una valida sus propios argumentos y el panel de debug muestra exactamente qué consultó.

**Trade-offs:**
- **Cliente y servidor separados**: más configuración (CORS, dos deploys), pero las claves de API, el LLM y la base de datos nunca llegan al navegador.
- **SQL plano con `pg` en vez del cliente de Supabase**: las consultas son más legibles, sobre todo con joins, y los errores se lanzan solos. A cambio, no se usa Supabase Auth ni Realtime.
- **Sin login**: se empieza al instante, pero el historial depende del navegador (ver limitaciones).

### ¿Cómo se manejan los errores y edge cases?

**Errores centralizados.** Express 5 reenvía los errores de handlers async al `errorHandler`, que responde siempre `{ error, requestId }` con el código HTTP correcto. Los errores inesperados responden 500 sin filtrar detalles internos, y el `requestId` permite encontrarlos en los logs.

**GitHub** (`services/github/githubClient.js`): todos los pedidos pasan por `githubGet`, que:
- corta a los **8 segundos** → 504;
- detecta la **cuota agotada** (GitHub responde 403 con `x-ratelimit-remaining: 0`, no 429) e informa a qué hora se renueva → 503;
- distingue el **límite secundario** y pide esperar unos segundos;
- traduce repo inexistente o privado → 404, e issues desactivados (410) → 404;
- **valida la respuesta con Zod**: si GitHub devuelve un formato inesperado → 502.

No hay reintentos automáticos a propósito: simplifica el código y evita gastar cuota. El usuario reintenta desde la interfaz.

**OpenAI** (`services/llm/openAiError.js`): clave inválida, cuenta sin crédito, demasiadas consultas y timeout (30 s) se traducen a mensajes claros. Los dos mensajes se guardan **recién cuando la respuesta está lista**, así nunca queda una pregunta sin contestar en el historial.

**Herramientas de la IA:**
- Los argumentos que manda la IA se **validan con Zod** antes de llamar a GitHub (por ejemplo, `limit` de 1 a 20).
- Si una herramienta falla (issue inexistente, un PR pedido como issue, cuota agotada), el error **vuelve a la IA** para que se lo explique al usuario, sin cortar el chat.
- **Máximo 4 vueltas** por mensaje: en la última se fuerza `tool_choice: "none"`, así nunca queda en un bucle.
- **Máximo 4 herramientas distintas** por mensaje, sumando todas las vueltas. Si la IA pide la misma herramienta con los mismos argumentos varias veces (por ejemplo, "clasificá 10 veces"), se ejecuta una sola vez y se reutiliza el resultado. Así un pedido malicioso no multiplica el gasto de tokens ni la cuota de GitHub.

**Edge cases resueltos:**
- El endpoint `/issues` de GitHub también devuelve PRs: se filtran y se piden de más para completar el `limit`.
- `open_issues_count` suma issues y PRs: se cuentan los PRs aparte y se restan. Si esa búsqueda falla, el repo se muestra igual.
- Descripciones larguísimas: se recortan a 2.000 caracteres para no gastar tokens.
- Repos con formato inválido o URLs completas: el cliente acepta `owner/repo` y `https://github.com/owner/repo` y rechaza el resto con un mensaje claro.
- Variables de entorno: se validan al arrancar, y si falta una el error dice cuál.

**Rate limiting.** En Vercel cada request puede caer en una instancia distinta, así que el contador se comparte en **Upstash Redis** (ventana deslizante). Hay un límite general (60/min por IP) y uno para el chat (10/min), que es el que gasta tokens. Si Redis falla o tarda más de 1 segundo, el request se rechaza con un 503 ("probá en otro momento"): sin contador no hay forma de frenar a alguien que gaste tokens sin límite. En local, sin Upstash, el rate limit se desactiva: el único que hace pedidos es quien desarrolla.

**Seguridad.** RLS activado en Supabase sin políticas públicas (solo accede el server), consultas con parámetros (`$1`, `$2`) contra inyección SQL, `helmet`, CORS limitado al dominio del cliente y headers sensibles ocultos en los logs.

### ¿Qué estrategia se usa para estructurar los prompts?

Los prompts están separados del código en `server/src/services/llm/prompts/`.

**Prompt del chat** (`chatPrompt.js`):
- **Contexto real**: recibe los datos actuales del repo (nombre, estrellas, cantidad de issues y PRs).
- **Reglas explícitas**: responder en español, no inventar datos, usar las herramientas en vez de responder de memoria y citar los números de issue.
- **Memoria**: se mandan los últimos mensajes de la conversación para que la IA recuerde la charla.
- **La IA decide, el código controla**: no hay `if` por palabras clave. La IA elige las herramientas, pero el código valida sus argumentos y limita las vueltas.

**Prompt de clasificación** (`classifyPrompt.js`):
1. **Criterio explícito**: qué cuenta como prioridad alta, media y baja.
2. **Few-shot**: ejemplos resueltos (un bug de regresión, una pregunta, un pedido de feature y un error de documentación), para que la IA clasifique igual en cualquier repositorio.
3. **Structured outputs**: la respuesta se pide con un JSON Schema generado desde el schema de Zod, con `temperature: 0` para que la misma entrada dé el mismo resultado.
4. **Validación después del LLM**: la respuesta se valida con Zod igual, se descartan números de issue inventados, la confianza se acota entre 0 y 1 y se dejan como máximo 5 etiquetas.
5. **Caché**: si el `updated_at` del issue no cambió, se reutiliza la clasificación sin llamar a la IA.

---

## Limitaciones conocidas

- **El historial depende del navegador**: sin login, cada navegador tiene un ID anónimo en `localStorage`. Si se borran los datos del navegador o se cambia de dispositivo, se pierde el historial.
- **Solo repositorios públicos**: el token de GitHub es de solo lectura y no accede a repos privados.
- **Se analizan los issues más recientes**, no todo el repositorio: un límite pensado para cuidar tokens y la cuota de GitHub.
- **Cuota compartida de GitHub**: todos los usuarios usan el mismo token (5.000 requests por hora).
- **Sin streaming**: la respuesta aparece completa cuando termina, no palabra por palabra.
- **La clasificación es una sugerencia**: la IA puede equivocarse; por eso se muestra el motivo y la confianza de cada decisión.
- **Solo en español.**

## Mejoras futuras

- **Login con GitHub** (Supabase Auth): historial entre dispositivos, repos privados y cuota de GitHub por usuario.
- **Streaming** de las respuestas para ver el texto mientras se genera.
- **Acciones sobre GitHub**: aplicar las etiquetas sugeridas o comentar en el issue desde el chat, con confirmación del usuario.
- **Análisis de PRs más profundo**: leer el diff y resumir los cambios.
- **Usar el feedback** 👍/👎 para medir la calidad y ajustar los prompts.
- **Más idiomas.**
- **Menos tokens por mensaje**: resumir el historial largo en vez de mandarlo completo.

---

## Arquitectura

```
Navegador ──HTTP──▶ Cliente (Next.js, Vercel)
                         │  fetch + X-Client-Id
                         ▼
                    Servidor (Express, Vercel) ──▶ GitHub REST API
                         │                    ──▶ OpenAI
                         │                    ──▶ Upstash Redis (rate limit)
                         ▼
                    Supabase (Postgres)
```

- `client/`: Next.js 16 + React 19 + Tailwind 4 (TypeScript)
- `server/`: Node + Express 5 en ESM (API, LLM, herramientas, base de datos)

```
client/src/
  app/                      páginas: inicio y chat de cada repo (repos/[owner]/[repo])
  components/
    ui/                     piezas genéricas: Button, Card, Badge, Logo, ThemeToggle
    layout/                 AppShell, Sidebar, TopBar, menú móvil
    home/                   landing: formulario del repo, demo, comparación
    chat/                   mensajes, fuentes, input, feedback, estados de carga y error
    triage/                 tabla de clasificación, tarjeta del repo
    debug/                  panel de debug (lateral en escritorio, hoja inferior en celular)
  contexts/                 conversaciones compartidas entre la barra y el chat
  hooks/                    useRepo, useChat, useTheme
  utils/                    apiFetch, parseRepo, formato de números y fechas
  types/                    tipos compartidos
  tests/                    tests de Vitest

server/
  index.js                  levanta el server (y exporta la app para Vercel)
  src/
    app.js                  Express: middlewares y rutas
    config/                 env (validado con Zod), logger, openai, database, redis
    routes/                 endpoints /api/...
    controllers/            reciben el request y arman la respuesta
    services/
      github/               githubClient + una función por archivo
      llm/                  generateReply, classifyIssues, prompts/, tools/
      database/             una consulta SQL por archivo
    schemas/                esquemas Zod: requests, GitHub, clasificación, herramientas
    middleware/             logs, rate limit, errores, 404
    database/schema.sql     tablas de Supabase
  tests/                    tests de Vitest
```

---

## Correr en local

Requiere Node 20 o superior.

```bash
# 1. Variables de entorno
cp server/.env.example server/.env
cp client/.env.example client/.env.local

# 2. Dependencias (raíz, server y client)
npm run install:all

# 3. Base de datos: ejecutar server/src/database/schema.sql en el SQL Editor de Supabase

# 4. Levantar todo
npm run dev
```

- Cliente: http://localhost:3000
- Servidor: http://localhost:4000/api/health

También se pueden levantar por separado con `npm run dev:server` y `npm run dev:client`. Para probar la conexión con la base: `npm run db:check --prefix server`.

## Variables de entorno

### server/.env

| Variable | Obligatoria | Descripción |
|---|---|---|
| `OPENAI_API_KEY` | Sí | API key de OpenAI |
| `DATABASE_URL` | Sí | Postgres de Supabase. Usar la URL del **Transaction pooler** (puerto 6543): Supabase → Connect → Transaction pooler |
| `GITHUB_TOKEN` | Recomendada | Token de GitHub de solo lectura. Sin token: 60 requests/hora; con token: 5.000 |
| `CLIENT_URL` | En producción | Dominio del cliente permitido por CORS (default `http://localhost:3000`) |
| `UPSTASH_REDIS_REST_URL` | En producción | Redis para el rate limit compartido |
| `UPSTASH_REDIS_REST_TOKEN` | En producción | Token de Upstash |
| `OPENAI_MODEL` | No | Modelo de OpenAI (default `gpt-4o-mini`) |
| `NODE_ENV` | No | `development` en local. **No definirla en Vercel**: Vercel ya usa `production` |
| `PORT` | No | Puerto del server (default `4000`) |
| `LOG_LEVEL` | No | Nivel de log (default `info`) |
| `GITHUB_API_URL` | No | Base de la API de GitHub (default `https://api.github.com`). Útil para tests |

### client/.env.local

| Variable | Descripción |
|---|---|
| `NEXT_PUBLIC_API_URL` | URL del server (en local `http://localhost:4000`) |

## API del servidor

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/health` | Estado del servidor |
| GET | `/api/github/repos/:owner/:repo/issues?state=open&limit=10` | Issues (sin PRs). `limit` de 1 a 30. Lo usa el botón "Últimos issues" |
| GET | `/api/github/repos/:owner/:repo/pulls?state=open&limit=10` | Pull requests. Lo usa el botón "Últimos PRs" |
| GET | `/api/github/rate-limit` | Cuota restante de la API de GitHub |
| GET | `/api/chat/:owner/:repo` | Ficha del repo + historial del chat en este navegador, en un solo pedido (requiere `X-Client-Id`). Si el repo no existe, 404 y no se crea la conversación |
| POST | `/api/chat/:owner/:repo` | Manda un mensaje: body `{ "message": "..." }`. Máx. 10 por minuto |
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
| `server/tests/github/githubClient.test.js` | Cada error de GitHub: 404, cuota agotada con hora de renovación, límite secundario, 5xx, timeout, sin conexión, formato inesperado |
| `server/tests/llm/tools.test.js` | Herramientas de la IA: argumentos inválidos, herramienta inexistente, errores que vuelven a la IA sin cortar el chat |
| `server/tests/llm/classifyIssues.test.js` | Clasificación: caché, JSON estructurado con few-shot, reglas después de la IA, orden, destacado y JSON inválido |
| `server/tests/llm/generateReply.test.js` | Límite de herramientas: pedidos repetidos se ejecutan una vez, máximo 4 por mensaje sumando las vueltas |
| `server/tests/middleware/handleRateLimit.test.js` | Rate limit: deja pasar, 429 al pasarse del límite y 503 si Redis falla o tarda |
| `client/tests/utils/github.test.ts` | `parseRepo`: formatos de repo y URL aceptados y rechazados |
| `client/tests/utils/format.test.ts` | Números, duraciones y fechas relativas ("hace 3 horas") |
| `client/tests/utils/apiFetch.test.ts` | Pedidos al server: ID anónimo del navegador, errores de la API y server apagado |

## Bonus que no implementé y por qué

- **Framework de IA (LangChain, LlamaIndex).** El flujo de la app (tool calling con 4 herramientas, máximo 4 vueltas y validación con Zod) entra en unas 100 líneas con el SDK oficial de OpenAI. Un framework sumaría una dependencia pesada y una capa más para entender y depurar, sin resolver nada que hoy falte.
- **RAG con embeddings.** RAG sirve para buscar en muchos documentos propios que cambian poco. Acá los datos son issues y PRs que cambian todo el tiempo: es mejor que la IA los consulte en vivo con herramientas que mantener una base de embeddings que se desactualiza.
- **Streaming.** Con tool calling, la respuesta pasa por varias vueltas antes del texto final, así que hacer streaming bien implica mandar por separado los pasos de las herramientas y el texto. Lo dejé para después y, mientras tanto, la app muestra los pasos con su estado mientras espera (ver [Mejoras futuras](#mejoras-futuras)).
- **Traces externos (LangSmith, Helicone).** Por eso la observabilidad es parcial: cada request se puede seguir en los logs y el panel de debug muestra el detalle de la última respuesta, pero no queda un historial de cada llamada a la IA (prompt, respuesta, costo) para buscar y comparar en el tiempo. Agregar Helicone sería el siguiente paso: alcanza con cambiar la URL del cliente de OpenAI y sumar un header.

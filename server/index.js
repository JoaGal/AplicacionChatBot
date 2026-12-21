import { pathToFileURL } from "node:url";
import env from "./src/config/env.js";
import logger from "./src/config/logger.js";
import app from "./src/app.js";

// Solo escucha cuando se ejecuta directo (node index.js).
// En Vercel el módulo se importa y la plataforma usa el `app` exportado.
const isMainModule = import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMainModule) {
  app.listen(env.PORT, () => {
    logger.info(`Server listening on http://localhost:${env.PORT}`);
  });
}

export default app;

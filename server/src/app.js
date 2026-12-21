import express from "express";
import helmet from "helmet";
import cors from "cors";
import env from "./config/env.js";
import httpLogger from "./middleware/httpLogger.js";
import { generalLimiter } from "./middleware/handleRateLimit.js";
import notFound from "./middleware/notFound.js";
import errorHandler from "./middleware/errorHandler.js";
import routes from "./routes/index.js";

const app = express();
app.set("trust proxy", 1);

app.use(httpLogger);
app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true, exposedHeaders: ["X-Request-Id"] }));
app.use(express.json({ limit: "100kb" }));
app.use(generalLimiter);

app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

export default app;

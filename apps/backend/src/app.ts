import express from "express";
import cors from "cors";
import helmet from "helmet";

import { env } from "./config/env.js";
import healthRoutes from "./modules/health/health.routes.js";

const API_PREFIX = "/api/v1";

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
  }),
);

app.use(express.json());

app.use(`${API_PREFIX}/health`, healthRoutes);

export default app;

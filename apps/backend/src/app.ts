import express from "express";
import cors from "cors";
import helmet from "helmet";

import { env } from "./config/env.js";
import healthRoutes from "./modules/health/health.routes.js";
import authRoutes from "./modules/auth/auth.routes.js";
import organizationRoutes from "./modules/organizations/organization.routes.js";
import invitationsRoutes from "./modules/invitations/invitations.routes.js";
import clientsRoutes from "./modules/clients/clients.routes.js";
import cookieParser from "cookie-parser";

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

app.use(cookieParser());

app.use(`${API_PREFIX}/health`, healthRoutes);

// Auth routes
app.use(`${API_PREFIX}/auth`, authRoutes);

// Organizations routes
app.use(`${API_PREFIX}/organizations`, organizationRoutes);

// Invitations routes
app.use(`${API_PREFIX}`, invitationsRoutes);

// Clients routes
app.use(`${API_PREFIX}/clients`, clientsRoutes);

export default app;

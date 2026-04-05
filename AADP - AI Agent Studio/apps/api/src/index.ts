import { createServer } from "node:http";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { randomUUID } from "node:crypto";
import type { Request, Response, NextFunction } from "express";

import { env } from "./config/env.js";
import { logger } from "./lib/logger.js";
import { setupSocketIO } from "./lib/socket.js";
import { redis } from "./lib/redis.js";
import { prisma } from "./lib/prisma.js";
import { errorHandler } from "./middleware/errorHandler.js";

// Route imports
import authRoutes from "./routes/auth.routes.js";
import agentRoutes from "./routes/agents.routes.js";
import flowRoutes from "./routes/flows.routes.js";
import executionRoutes from "./routes/executions.routes.js";
import mcpServerRoutes from "./routes/mcpServers.routes.js";
import customRuleRoutes from "./routes/customRules.routes.js";
import chatRoutes from "./routes/chat.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import promptTemplateRoutes from "./routes/promptTemplates.routes.js";
import poWorkspaceRoutes from "./routes/poWorkspace.routes.js";

// ─── App Setup ────────────────────────────────────────────────────────────────

const app = express();
const httpServer = createServer(app);

// ─── Security & Parsing Middleware ────────────────────────────────────────────

app.use(helmet());

app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Request-ID"],
  }),
);

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

// ─── Request ID ───────────────────────────────────────────────────────────────

app.use((req: Request, _res: Response, next: NextFunction) => {
  req.requestId = (req.headers["x-request-id"] as string) ?? randomUUID();
  next();
});

// ─── Rate Limiting ────────────────────────────────────────────────────────────

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: "Too many requests, please try again later." },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: "Too many authentication attempts." },
});

app.use(globalLimiter);

// ─── Health Check ─────────────────────────────────────────────────────────────

app.get("/health", (_req, res) => {
  res.json({
    success: true,
    data: {
      status: "ok",
      version: process.env.npm_package_version ?? "0.1.0",
      env: env.NODE_ENV,
      timestamp: new Date().toISOString(),
    },
  });
});

// ─── Routes ───────────────────────────────────────────────────────────────────

app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/agents", agentRoutes);
app.use("/api/flows", flowRoutes);
app.use("/api/executions", executionRoutes);
app.use("/api/mcp-servers", mcpServerRoutes);
app.use("/api/custom-rules", customRuleRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/prompt-templates", promptTemplateRoutes);
app.use("/api/po", poWorkspaceRoutes);

// ─── 404 Handler ─────────────────────────────────────────────────────────────

app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, error: "Route not found" });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────

app.use(errorHandler);

// ─── Socket.IO ────────────────────────────────────────────────────────────────

setupSocketIO(httpServer);

// ─── Start Server ─────────────────────────────────────────────────────────────

async function startServer() {
  try {
    // Verify DB connection
    await prisma.$connect();
    logger.info("Database connected");

    // Verify Redis connection
    await redis.ping();
    logger.info("Redis connected");

    httpServer.listen(env.API_PORT, () => {
      logger.info(
        { port: env.API_PORT, env: env.NODE_ENV, url: env.API_BASE_URL },
        "AADP API server listening",
      );
    });
  } catch (err) {
    logger.error({ err }, "Failed to start server");
    process.exit(1);
  }
}

// ─── Graceful Shutdown ────────────────────────────────────────────────────────

async function shutdown(signal: string) {
  logger.info({ signal }, "Shutdown signal received");

  // Stop accepting new connections
  httpServer.close(async () => {
    logger.info("HTTP server closed");

    try {
      await prisma.$disconnect();
      logger.info("Database disconnected");

      redis.disconnect();
      logger.info("Redis disconnected");
    } catch (err) {
      logger.error({ err }, "Error during shutdown cleanup");
    }

    process.exit(0);
  });

  // Force exit after 10 seconds
  setTimeout(() => {
    logger.warn("Forced shutdown after timeout");
    process.exit(1);
  }, 10_000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

process.on("unhandledRejection", (reason) => {
  logger.error({ reason }, "Unhandled promise rejection");
});

process.on("uncaughtException", (err) => {
  logger.fatal({ err }, "Uncaught exception — shutting down");
  process.exit(1);
});

startServer();

export { app, httpServer };

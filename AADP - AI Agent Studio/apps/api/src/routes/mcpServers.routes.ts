import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/rbac.js";
import { validate } from "../middleware/validate.js";
import { AppError } from "../middleware/errorHandler.js";
import { type McpAuthType, type McpHealthStatus } from "@aadp/db";
import { type Prisma } from "@prisma/client";

const router = Router();

router.use(requireAuth);

// ─── Schemas ──────────────────────────────────────────────────────────────────

const authTypeValues = ["NONE", "API_KEY", "OAUTH2", "BEARER_TOKEN"] as const;

const createMcpServerSchema = z.object({
  name: z.string().min(2).max(100),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/),
  description: z.string().optional(),
  category: z.string().min(2),
  icon: z.string(),
  url: z.string().url(),
  authType: z.enum(authTypeValues).default("API_KEY"),
  authConfig: z.record(z.unknown()).optional(),
});

const updateMcpServerSchema = createMcpServerSchema.partial().omit({ slug: true });

const listQuerySchema = z.object({
  category: z.string().optional(),
  healthStatus: z.enum(["HEALTHY", "UNHEALTHY", "UNKNOWN"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

// ─── Routes ───────────────────────────────────────────────────────────────────

// GET /api/mcp-servers
router.get("/", validate({ query: listQuerySchema }), async (req, res, next) => {
  try {
    const { category, healthStatus, page, limit } = req.query as unknown as z.infer<typeof listQuerySchema>;
    const skip = (page - 1) * limit;

    const where = {
      ...(category && { category }),
      ...(healthStatus && { healthStatus: healthStatus as McpHealthStatus }),
    };

    const [servers, total] = await Promise.all([
      prisma.mcpServer.findMany({
        where,
        skip,
        take: limit,
        include: {
          _count: { select: { agents: true } },
        },
        orderBy: { name: "asc" },
      }),
      prisma.mcpServer.count({ where }),
    ]);

    res.json({
      success: true,
      data: servers,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/mcp-servers
router.post(
  "/",
  requireRole("ADMIN", "TEAM_LEAD"),
  validate({ body: createMcpServerSchema }),
  async (req, res, next) => {
    try {
      const body = req.body as z.infer<typeof createMcpServerSchema>;

      const server = await prisma.mcpServer.create({
        data: {
          ...body,
          authType: body.authType as McpAuthType,
          authConfig: body.authConfig as Prisma.InputJsonValue | undefined,
          healthStatus: "UNKNOWN",
        },
      });

      res.status(201).json({ success: true, data: server });
    } catch (err) {
      next(err);
    }
  },
);

// PUT /api/mcp-servers/:id
router.put(
  "/:id",
  requireRole("ADMIN", "TEAM_LEAD"),
  validate({ body: updateMcpServerSchema }),
  async (req, res, next) => {
    try {
      const body = req.body as z.infer<typeof updateMcpServerSchema>;

      const server = await prisma.mcpServer.update({
        where: { id: req.params.id as string },
        data: {
          ...body,
          authConfig: body.authConfig as Prisma.InputJsonValue | undefined,
        },
      });

      res.json({ success: true, data: server });
    } catch (err) {
      next(err);
    }
  },
);

// DELETE /api/mcp-servers/:id
router.delete("/:id", requireRole("ADMIN"), async (req, res, next) => {
  try {
    const server = await prisma.mcpServer.findUnique({ where: { id: req.params.id as string } });
    if (!server) throw new AppError(404, "MCP Server not found");

    await prisma.mcpServer.delete({ where: { id: req.params.id as string } });

    res.json({ success: true, data: { message: "MCP Server removed successfully" } });
  } catch (err) {
    next(err);
  }
});

// POST /api/mcp-servers/:id/test
router.post("/:id/test", async (req, res, next) => {
  try {
    const server = await prisma.mcpServer.findUnique({ where: { id: req.params.id as string } });
    if (!server) throw new AppError(404, "MCP Server not found");

    // Stub connection test
    const latencyMs = Math.floor(Math.random() * 300) + 50;
    const success = Math.random() > 0.1; // 90% success rate in stub

    const result = {
      serverId: server.id,
      serverName: server.name,
      url: server.url,
      connectionSuccess: success,
      latencyMs,
      testedAt: new Date().toISOString(),
      tools: success
        ? [
            { name: "query", description: "Execute a query" },
            { name: "get_schema", description: "Retrieve schema information" },
          ]
        : [],
      error: success ? null : "Connection refused (stub simulation)",
    };

    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

// POST /api/mcp-servers/:id/health
router.post("/:id/health", async (req, res, next) => {
  try {
    const server = await prisma.mcpServer.findUnique({ where: { id: req.params.id as string } });
    if (!server) throw new AppError(404, "MCP Server not found");

    // Stub health check — update health status in DB
    const isHealthy = Math.random() > 0.15;
    const newStatus: McpHealthStatus = isHealthy ? "HEALTHY" : "UNHEALTHY";

    const updated = await prisma.mcpServer.update({
      where: { id: req.params.id as string },
      data: {
        healthStatus: newStatus,
        lastHealthCheck: new Date(),
      },
    });

    res.json({
      success: true,
      data: {
        serverId: updated.id,
        serverName: updated.name,
        healthStatus: updated.healthStatus,
        lastHealthCheck: updated.lastHealthCheck,
        checkedAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;

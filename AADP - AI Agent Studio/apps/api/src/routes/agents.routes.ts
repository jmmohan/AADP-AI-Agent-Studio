import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/rbac.js";
import { validate } from "../middleware/validate.js";
import { AppError } from "../middleware/errorHandler.js";
import type { AgentCategory } from "@aadp/db";

const router = Router();

// All agent routes require authentication
router.use(requireAuth);

// ─── Schemas ──────────────────────────────────────────────────────────────────

const agentCategoryValues = [
  "REQUIREMENTS",
  "ARCHITECTURE",
  "TESTING",
  "DEVELOPMENT",
  "DEPLOYMENT",
  "QUALITY",
  "MONITORING",
  "CUSTOM",
] as const;

const createAgentSchema = z.object({
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with dashes"),
  name: z.string().min(2).max(100),
  description: z.string().min(10),
  icon: z.string(),
  color: z.string().default("#7F77DD"),
  category: z.enum(agentCategoryValues),
  model: z.string().default("claude-sonnet-4"),
  systemPrompt: z.string().min(10),
  temperature: z.number().min(0).max(2).default(0.3),
  maxTokens: z.number().int().min(256).max(200000).default(4096),
  isActive: z.boolean().default(true),
});

const updateAgentSchema = createAgentSchema.partial().omit({ slug: true });

const listQuerySchema = z.object({
  category: z.enum(agentCategoryValues).optional(),
  status: z.enum(["active", "inactive"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().optional(),
});

// ─── Routes ───────────────────────────────────────────────────────────────────

// GET /api/agents
router.get("/", validate({ query: listQuerySchema }), async (req, res, next) => {
  try {
    const { category, status, page, limit, search } = req.query as unknown as z.infer<typeof listQuerySchema>;
    const skip = (page - 1) * limit;

    const where = {
      ...(category && { category: category as AgentCategory }),
      ...(status === "active" && { isActive: true }),
      ...(status === "inactive" && { isActive: false }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" as const } },
          { description: { contains: search, mode: "insensitive" as const } },
        ],
      }),
    };

    const [agents, total] = await Promise.all([
      prisma.agent.findMany({
        where,
        skip,
        take: limit,
        include: {
          mcpServers: {
            include: { mcpServer: { select: { id: true, name: true, slug: true, icon: true } } },
          },
          _count: { select: { executionSteps: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.agent.count({ where }),
    ]);

    res.json({
      success: true,
      data: agents,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/agents/:slug
router.get("/:slug", async (req, res, next) => {
  try {
    const agent = await prisma.agent.findUnique({
      where: { slug: req.params.slug as string },
      include: {
        mcpServers: {
          include: { mcpServer: true },
        },
        customRules: { where: { isActive: true }, orderBy: { priority: "desc" } },
      },
    });

    if (!agent) throw new AppError(404, "Agent not found");

    res.json({ success: true, data: agent });
  } catch (err) {
    next(err);
  }
});

// POST /api/agents
router.post(
  "/",
  requireRole("ADMIN", "TEAM_LEAD"),
  validate({ body: createAgentSchema }),
  async (req, res, next) => {
    try {
      const body = req.body as z.infer<typeof createAgentSchema>;

      const agent = await prisma.agent.create({
        data: body,
        include: { mcpServers: { include: { mcpServer: true } } },
      });

      res.status(201).json({ success: true, data: agent });
    } catch (err) {
      next(err);
    }
  },
);

// PUT /api/agents/:slug
router.put(
  "/:slug",
  requireRole("ADMIN", "TEAM_LEAD"),
  validate({ body: updateAgentSchema }),
  async (req, res, next) => {
    try {
      const body = req.body as z.infer<typeof updateAgentSchema>;

      const agent = await prisma.agent.update({
        where: { slug: req.params.slug as string },
        data: body,
        include: { mcpServers: { include: { mcpServer: true } } },
      });

      res.json({ success: true, data: agent });
    } catch (err) {
      next(err);
    }
  },
);

// PATCH /api/agents/:slug/toggle
router.patch("/:slug/toggle", requireRole("ADMIN", "TEAM_LEAD"), async (req, res, next) => {
  try {
    const current = await prisma.agent.findUnique({ where: { slug: req.params.slug as string } });
    if (!current) throw new AppError(404, "Agent not found");

    const agent = await prisma.agent.update({
      where: { slug: req.params.slug as string },
      data: { isActive: !current.isActive },
    });

    res.json({ success: true, data: { id: agent.id, slug: agent.slug, isActive: agent.isActive } });
  } catch (err) {
    next(err);
  }
});

// POST /api/agents/:slug/test
router.post("/:slug/test", async (req, res, next) => {
  try {
    const agent = await prisma.agent.findUnique({ where: { slug: req.params.slug as string } });
    if (!agent) throw new AppError(404, "Agent not found");

    const { prompt = "Test prompt" } = req.body as { prompt?: string };

    // Stub response — real LLM call would go here
    const stubbedResponse = {
      agentSlug: agent.slug,
      agentName: agent.name,
      prompt,
      response: `[Stub] ${agent.name} processed: "${prompt}". In production this will call ${agent.model} with the configured system prompt.`,
      tokensUsed: Math.floor(Math.random() * 500) + 100,
      latencyMs: Math.floor(Math.random() * 800) + 200,
      model: agent.model,
      temperature: agent.temperature,
    };

    res.json({ success: true, data: stubbedResponse });
  } catch (err) {
    next(err);
  }
});

// GET /api/agents/:slug/stats
router.get("/:slug/stats", async (req, res, next) => {
  try {
    const agent = await prisma.agent.findUnique({ where: { slug: req.params.slug as string } });
    if (!agent) throw new AppError(404, "Agent not found");

    const [totalSteps, completedSteps, failedSteps, tokenStats] = await Promise.all([
      prisma.executionStep.count({ where: { agentId: agent.id } }),
      prisma.executionStep.count({ where: { agentId: agent.id, status: "COMPLETED" } }),
      prisma.executionStep.count({ where: { agentId: agent.id, status: "FAILED" } }),
      prisma.executionStep.aggregate({
        where: { agentId: agent.id },
        _sum: { tokensUsed: true, costUsd: true },
        _avg: { tokensUsed: true },
      }),
    ]);

    const successRate = totalSteps > 0 ? ((completedSteps / totalSteps) * 100).toFixed(1) : "0.0";

    res.json({
      success: true,
      data: {
        agentId: agent.id,
        agentSlug: agent.slug,
        totalExecutionSteps: totalSteps,
        completedSteps,
        failedSteps,
        successRate: `${successRate}%`,
        totalTokensUsed: tokenStats._sum.tokensUsed ?? 0,
        totalCostUsd: tokenStats._sum.costUsd ?? 0,
        avgTokensPerRun: Math.round(tokenStats._avg.tokensUsed ?? 0),
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;

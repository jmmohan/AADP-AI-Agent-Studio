import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/rbac.js";
import { validate } from "../middleware/validate.js";
import { AppError } from "../middleware/errorHandler.js";

const router = Router();

router.use(requireAuth);

// ─── Schemas ──────────────────────────────────────────────────────────────────

const createSchema = z.object({
  agentId: z.string().uuid(),
  name: z.string().min(2).max(100).regex(/^[a-z0-9-]+$/, "Name must be lowercase alphanumeric with dashes"),
  label: z.string().min(2).max(200),
  description: z.string().optional(),
  template: z.string().min(10),
  isActive: z.boolean().default(true),
});

const updateSchema = z.object({
  label: z.string().min(2).max(200).optional(),
  description: z.string().optional(),
  template: z.string().min(10).optional(),
  isActive: z.boolean().optional(),
});

const listQuerySchema = z.object({
  agentId: z.string().uuid().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

// ─── Routes ───────────────────────────────────────────────────────────────────

// GET /api/prompt-templates
router.get("/", validate({ query: listQuerySchema }), async (req, res, next) => {
  try {
    const { agentId, page, limit } = req.query as unknown as z.infer<typeof listQuerySchema>;
    const skip = (page - 1) * limit;

    const where = {
      ...(agentId && { agentId }),
    };

    const [templates, total] = await Promise.all([
      prisma.agentPromptTemplate.findMany({
        where,
        skip,
        take: limit,
        include: {
          agent: { select: { id: true, slug: true, name: true, icon: true } },
        },
        orderBy: { name: "asc" },
      }),
      prisma.agentPromptTemplate.count({ where }),
    ]);

    res.json({
      success: true,
      data: templates,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/prompt-templates/:id
router.get("/:id", async (req, res, next) => {
  try {
    const template = await prisma.agentPromptTemplate.findUnique({
      where: { id: req.params.id as string },
      include: {
        agent: { select: { id: true, slug: true, name: true } },
      },
    });

    if (!template) throw new AppError(404, "Prompt template not found");

    res.json({ success: true, data: template });
  } catch (err) {
    next(err);
  }
});

// POST /api/prompt-templates
router.post(
  "/",
  requireRole("ADMIN", "TEAM_LEAD"),
  validate({ body: createSchema }),
  async (req, res, next) => {
    try {
      const body = req.body as z.infer<typeof createSchema>;

      const agent = await prisma.agent.findUnique({ where: { id: body.agentId } });
      if (!agent) throw new AppError(404, "Agent not found");

      const template = await prisma.agentPromptTemplate.create({
        data: {
          ...body,
          createdBy: req.user!.id,
        },
        include: {
          agent: { select: { id: true, slug: true, name: true } },
        },
      });

      res.status(201).json({ success: true, data: template });
    } catch (err) {
      next(err);
    }
  },
);

// PUT /api/prompt-templates/:id
router.put(
  "/:id",
  requireRole("ADMIN", "TEAM_LEAD"),
  validate({ body: updateSchema }),
  async (req, res, next) => {
    try {
      const body = req.body as z.infer<typeof updateSchema>;

      const existing = await prisma.agentPromptTemplate.findUnique({
        where: { id: req.params.id as string },
      });
      if (!existing) throw new AppError(404, "Prompt template not found");

      const template = await prisma.agentPromptTemplate.update({
        where: { id: req.params.id as string },
        data: {
          ...body,
          version: existing.version + 1,
        },
        include: {
          agent: { select: { id: true, slug: true, name: true } },
        },
      });

      res.json({ success: true, data: template });
    } catch (err) {
      next(err);
    }
  },
);

// DELETE /api/prompt-templates/:id
router.delete("/:id", requireRole("ADMIN", "TEAM_LEAD"), async (req, res, next) => {
  try {
    const existing = await prisma.agentPromptTemplate.findUnique({
      where: { id: req.params.id as string },
    });
    if (!existing) throw new AppError(404, "Prompt template not found");

    await prisma.agentPromptTemplate.delete({ where: { id: req.params.id as string } });

    res.json({ success: true, data: { message: "Prompt template deleted" } });
  } catch (err) {
    next(err);
  }
});

export default router;

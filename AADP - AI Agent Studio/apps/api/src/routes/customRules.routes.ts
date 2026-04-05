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

const createRuleSchema = z.object({
  scope: z.string().min(2).max(100),
  agentId: z.string().uuid().optional(),
  rule: z.string().min(10),
  priority: z.number().int().min(0).max(100).default(0),
  isActive: z.boolean().default(true),
});

const updateRuleSchema = createRuleSchema.partial();

const listQuerySchema = z.object({
  scope: z.string().optional(),
  agentId: z.string().uuid().optional(),
  isActive: z.enum(["true", "false"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

// ─── Routes ───────────────────────────────────────────────────────────────────

// GET /api/custom-rules
router.get("/", validate({ query: listQuerySchema }), async (req, res, next) => {
  try {
    const { scope, agentId, isActive, page, limit } = req.query as unknown as z.infer<typeof listQuerySchema>;
    const skip = (page - 1) * limit;

    const where = {
      ...(scope && { scope }),
      ...(agentId && { agentId }),
      ...(isActive !== undefined && { isActive: isActive === "true" }),
    };

    const [rules, total] = await Promise.all([
      prisma.customRule.findMany({
        where,
        skip,
        take: limit,
        include: {
          agent: { select: { id: true, slug: true, name: true, icon: true } },
        },
        orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
      }),
      prisma.customRule.count({ where }),
    ]);

    res.json({
      success: true,
      data: rules,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/custom-rules
router.post(
  "/",
  requireRole("ADMIN", "TEAM_LEAD"),
  validate({ body: createRuleSchema }),
  async (req, res, next) => {
    try {
      const body = req.body as z.infer<typeof createRuleSchema>;

      if (body.agentId) {
        const agent = await prisma.agent.findUnique({ where: { id: body.agentId } });
        if (!agent) throw new AppError(404, "Agent not found");
      }

      const rule = await prisma.customRule.create({
        data: {
          ...body,
          createdBy: req.user!.id,
        },
        include: { agent: { select: { id: true, slug: true, name: true } } },
      });

      res.status(201).json({ success: true, data: rule });
    } catch (err) {
      next(err);
    }
  },
);

// PUT /api/custom-rules/:id
router.put(
  "/:id",
  requireRole("ADMIN", "TEAM_LEAD"),
  validate({ body: updateRuleSchema }),
  async (req, res, next) => {
    try {
      const body = req.body as z.infer<typeof updateRuleSchema>;

      const existing = await prisma.customRule.findUnique({ where: { id: req.params.id as string } });
      if (!existing) throw new AppError(404, "Custom rule not found");

      const rule = await prisma.customRule.update({
        where: { id: req.params.id as string },
        data: {
          ...body,
          version: existing.version + 1,
        },
        include: { agent: { select: { id: true, slug: true, name: true } } },
      });

      res.json({ success: true, data: rule });
    } catch (err) {
      next(err);
    }
  },
);

// DELETE /api/custom-rules/:id
router.delete("/:id", requireRole("ADMIN", "TEAM_LEAD"), async (req, res, next) => {
  try {
    const existing = await prisma.customRule.findUnique({ where: { id: req.params.id as string } });
    if (!existing) throw new AppError(404, "Custom rule not found");

    await prisma.customRule.delete({ where: { id: req.params.id as string } });

    res.json({ success: true, data: { message: "Custom rule deleted successfully" } });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/custom-rules/:id/toggle
router.patch("/:id/toggle", requireRole("ADMIN", "TEAM_LEAD"), async (req, res, next) => {
  try {
    const existing = await prisma.customRule.findUnique({ where: { id: req.params.id as string } });
    if (!existing) throw new AppError(404, "Custom rule not found");

    const rule = await prisma.customRule.update({
      where: { id: req.params.id as string },
      data: { isActive: !existing.isActive },
    });

    res.json({ success: true, data: { id: rule.id, isActive: rule.isActive } });
  } catch (err) {
    next(err);
  }
});

export default router;

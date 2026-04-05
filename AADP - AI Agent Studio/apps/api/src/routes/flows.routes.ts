import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/rbac.js";
import { validate } from "../middleware/validate.js";
import { AppError } from "../middleware/errorHandler.js";
import { type FlowTrigger } from "@aadp/db";
import { type Prisma } from "@prisma/client";

const router = Router();

router.use(requireAuth);

// ─── Schemas ──────────────────────────────────────────────────────────────────

const flowTriggerValues = [
  "MANUAL",
  "JIRA_TICKET",
  "PR_CREATED",
  "SCHEDULE",
  "PAGERDUTY_ALERT",
  "WEBHOOK",
] as const;

const flowStageSchema = z.object({
  agentId: z.string().uuid(),
  name: z.string().min(2),
  order: z.number().int().min(0),
  promptTemplate: z.string().min(5),
  inputMapping: z.record(z.unknown()).optional(),
  outputSchema: z.record(z.unknown()).optional(),
  timeoutSeconds: z.number().int().default(300),
  retryCount: z.number().int().min(0).max(5).default(1),
  continueOnFail: z.boolean().default(false),
});

const createFlowSchema = z.object({
  name: z.string().min(2).max(100),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with dashes"),
  description: z.string().min(10),
  trigger: z.enum(flowTriggerValues),
  triggerConfig: z.record(z.unknown()).optional(),
  teamId: z.string().uuid().optional(),
  isActive: z.boolean().default(true),
  stages: z.array(flowStageSchema).min(1),
});

const updateFlowSchema = createFlowSchema.partial().omit({ slug: true });

const listQuerySchema = z.object({
  teamId: z.string().uuid().optional(),
  status: z.enum(["active", "inactive"]).optional(),
  trigger: z.enum(flowTriggerValues).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().optional(),
});

const executeFlowSchema = z.object({
  triggerRef: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});

// ─── Routes ───────────────────────────────────────────────────────────────────

// GET /api/flows
router.get("/", validate({ query: listQuerySchema }), async (req, res, next) => {
  try {
    const { teamId, status, trigger, page, limit, search } = req.query as unknown as z.infer<typeof listQuerySchema>;
    const skip = (page - 1) * limit;

    const where = {
      ...(teamId && { teamId }),
      ...(status === "active" && { isActive: true }),
      ...(status === "inactive" && { isActive: false }),
      ...(trigger && { trigger: trigger as FlowTrigger }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" as const } },
          { description: { contains: search, mode: "insensitive" as const } },
        ],
      }),
    };

    const [flows, total] = await Promise.all([
      prisma.flow.findMany({
        where,
        skip,
        take: limit,
        include: {
          team: { select: { id: true, name: true } },
          stages: {
            include: { agent: { select: { id: true, slug: true, name: true, icon: true, color: true } } },
            orderBy: { order: "asc" },
          },
          _count: { select: { executions: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.flow.count({ where }),
    ]);

    res.json({
      success: true,
      data: flows,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/flows/:slug
router.get("/:slug", async (req, res, next) => {
  try {
    const flow = await prisma.flow.findUnique({
      where: { slug: req.params.slug as string },
      include: {
        team: true,
        stages: {
          include: {
            agent: {
              include: {
                mcpServers: { include: { mcpServer: true } },
              },
            },
          },
          orderBy: { order: "asc" },
        },
        _count: { select: { executions: true } },
      },
    });

    if (!flow) throw new AppError(404, "Flow not found");

    res.json({ success: true, data: flow });
  } catch (err) {
    next(err);
  }
});

// POST /api/flows
router.post(
  "/",
  requireRole("ADMIN", "TEAM_LEAD"),
  validate({ body: createFlowSchema }),
  async (req, res, next) => {
    try {
      const { stages, ...flowData } = req.body as z.infer<typeof createFlowSchema>;

      const flow = await prisma.flow.create({
        data: {
          ...flowData,
          trigger: flowData.trigger as FlowTrigger,
          triggerConfig: (flowData.triggerConfig ?? {}) as Prisma.InputJsonValue,
          stages: {
            create: stages.map((stage) => ({
              agent: { connect: { id: stage.agentId } },
              name: stage.name,
              order: stage.order,
              promptTemplate: stage.promptTemplate,
              inputMapping: (stage.inputMapping ?? {}) as Prisma.InputJsonValue,
              outputSchema: (stage.outputSchema ?? {}) as Prisma.InputJsonValue,
              timeoutSeconds: stage.timeoutSeconds,
              retryCount: stage.retryCount,
              continueOnFail: stage.continueOnFail,
            })),
          },
        },
        include: {
          stages: {
            include: { agent: { select: { id: true, slug: true, name: true, icon: true } } },
            orderBy: { order: "asc" },
          },
        },
      });

      res.status(201).json({ success: true, data: flow });
    } catch (err) {
      next(err);
    }
  },
);

// PUT /api/flows/:slug
router.put(
  "/:slug",
  requireRole("ADMIN", "TEAM_LEAD"),
  validate({ body: updateFlowSchema }),
  async (req, res, next) => {
    try {
      const { stages, ...flowData } = req.body as z.infer<typeof updateFlowSchema>;

      const existing = await prisma.flow.findUnique({ where: { slug: req.params.slug as string } });
      if (!existing) throw new AppError(404, "Flow not found");

      if (stages) {
        // Replace all stages
        await prisma.flowStage.deleteMany({ where: { flowId: existing.id } });
      }

      const flow = await prisma.flow.update({
        where: { slug: req.params.slug as string },
        data: {
          name: flowData.name,
          description: flowData.description,
          trigger: flowData.trigger,
          triggerConfig: flowData.triggerConfig as Prisma.InputJsonValue | undefined,
          isActive: flowData.isActive,
          teamId: flowData.teamId,
          version: existing.version + 1,
          updatedAt: new Date(),
          ...(stages && {
            stages: {
              create: stages.map((stage) => ({
                agent: { connect: { id: stage.agentId } },
                name: stage.name,
                order: stage.order,
                promptTemplate: stage.promptTemplate,
                inputMapping: (stage.inputMapping ?? {}) as Prisma.InputJsonValue,
                outputSchema: (stage.outputSchema ?? {}) as Prisma.InputJsonValue,
                timeoutSeconds: stage.timeoutSeconds,
                retryCount: stage.retryCount,
                continueOnFail: stage.continueOnFail,
              })),
            },
          }),
        },
        include: {
          stages: {
            include: { agent: { select: { id: true, slug: true, name: true, icon: true } } },
            orderBy: { order: "asc" },
          },
        },
      });

      res.json({ success: true, data: flow });
    } catch (err) {
      next(err);
    }
  },
);

// DELETE /api/flows/:slug — soft delete (deactivate)
router.delete("/:slug", requireRole("ADMIN", "TEAM_LEAD"), async (req, res, next) => {
  try {
    const flow = await prisma.flow.findUnique({ where: { slug: req.params.slug as string } });
    if (!flow) throw new AppError(404, "Flow not found");

    // Soft delete by deactivating
    await prisma.flow.update({
      where: { slug: req.params.slug as string },
      data: { isActive: false },
    });

    res.json({ success: true, data: { message: "Flow deactivated successfully" } });
  } catch (err) {
    next(err);
  }
});

// POST /api/flows/:slug/execute
router.post(
  "/:slug/execute",
  validate({ body: executeFlowSchema }),
  async (req, res, next) => {
    try {
      const { triggerRef, metadata } = req.body as z.infer<typeof executeFlowSchema>;

      const flow = await prisma.flow.findUnique({
        where: { slug: req.params.slug as string },
        include: { stages: { orderBy: { order: "asc" } } },
      });

      if (!flow) throw new AppError(404, "Flow not found");
      if (!flow.isActive) throw new AppError(400, "Flow is not active");

      const execution = await prisma.execution.create({
        data: {
          flowId: flow.id,
          teamId: flow.teamId,
          triggeredBy: req.user!.id,
          triggerRef: triggerRef ?? null,
          status: "PENDING",
          metadata: (metadata ?? {}) as Prisma.InputJsonValue,
          steps: {
            create: flow.stages.map((stage) => ({
              flowStageId: stage.id,
              agentId: stage.agentId,
              status: "PENDING",
            })),
          },
        },
        include: {
          steps: true,
        },
      });

      res.status(202).json({
        success: true,
        data: {
          executionId: execution.id,
          status: execution.status,
          stepsCreated: execution.steps.length,
        },
      });
    } catch (err) {
      next(err);
    }
  },
);

// POST /api/flows/:slug/clone
router.post("/:slug/clone", requireRole("ADMIN", "TEAM_LEAD"), async (req, res, next) => {
  try {
    const original = await prisma.flow.findUnique({
      where: { slug: req.params.slug as string },
      include: { stages: true },
    });

    if (!original) throw new AppError(404, "Flow not found");

    const timestamp = Date.now();
    const cloneSlug = `${original.slug}-copy-${timestamp}`;

    const cloned = await prisma.flow.create({
      data: {
        name: `${original.name} (Copy)`,
        slug: cloneSlug,
        description: original.description,
        trigger: original.trigger,
        triggerConfig: (original.triggerConfig ?? {}) as Prisma.InputJsonValue,
        teamId: original.teamId,
        isActive: false,
        stages: {
          create: original.stages.map((stage) => ({
            agent: { connect: { id: stage.agentId } },
            name: stage.name,
            order: stage.order,
            promptTemplate: stage.promptTemplate,
            inputMapping: (stage.inputMapping ?? {}) as Prisma.InputJsonValue,
            outputSchema: (stage.outputSchema ?? {}) as Prisma.InputJsonValue,
            timeoutSeconds: stage.timeoutSeconds,
            retryCount: stage.retryCount,
            continueOnFail: stage.continueOnFail,
          })),
        },
      },
      include: {
        stages: {
          include: { agent: { select: { id: true, slug: true, name: true, icon: true } } },
          orderBy: { order: "asc" },
        },
      },
    });

    res.status(201).json({ success: true, data: cloned });
  } catch (err) {
    next(err);
  }
});

export default router;

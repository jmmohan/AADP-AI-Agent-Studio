import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { AppError } from "../middleware/errorHandler.js";
import type { ExecutionStatus } from "@aadp/db";

const router = Router();

router.use(requireAuth);

// ─── Schemas ──────────────────────────────────────────────────────────────────

const executionStatusValues = [
  "PENDING",
  "RUNNING",
  "COMPLETED",
  "FAILED",
  "CANCELLED",
  "PAUSED",
] as const;

const listQuerySchema = z.object({
  status: z.enum(executionStatusValues).optional(),
  flowId: z.string().uuid().optional(),
  teamId: z.string().uuid().optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

// ─── Routes ───────────────────────────────────────────────────────────────────

// GET /api/executions
router.get("/", validate({ query: listQuerySchema }), async (req, res, next) => {
  try {
    const { status, flowId, teamId, from, to, page, limit } = req.query as unknown as z.infer<typeof listQuerySchema>;
    const skip = (page - 1) * limit;

    const where = {
      ...(status && { status: status as ExecutionStatus }),
      ...(flowId && { flowId }),
      ...(teamId && { teamId }),
      ...((from || to) && {
        createdAt: {
          ...(from && { gte: new Date(from) }),
          ...(to && { lte: new Date(to) }),
        },
      }),
    };

    const [executions, total] = await Promise.all([
      prisma.execution.findMany({
        where,
        skip,
        take: limit,
        include: {
          flow: { select: { id: true, slug: true, name: true } },
          team: { select: { id: true, name: true } },
          _count: { select: { steps: true, logs: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.execution.count({ where }),
    ]);

    res.json({
      success: true,
      data: executions,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/executions/:id
router.get("/:id", async (req, res, next) => {
  try {
    const execution = await prisma.execution.findUnique({
      where: { id: req.params.id as string },
      include: {
        flow: { select: { id: true, slug: true, name: true, trigger: true } },
        team: { select: { id: true, name: true } },
        steps: {
          include: {
            agent: { select: { id: true, slug: true, name: true, icon: true, color: true } },
            flowStage: { select: { id: true, name: true, order: true } },
          },
          orderBy: { createdAt: "asc" },
        },
        logs: {
          orderBy: { createdAt: "asc" },
          take: 500,
        },
      },
    });

    if (!execution) throw new AppError(404, "Execution not found");

    res.json({ success: true, data: execution });
  } catch (err) {
    next(err);
  }
});

// POST /api/executions/:id/cancel
router.post("/:id/cancel", async (req, res, next) => {
  try {
    const execution = await prisma.execution.findUnique({ where: { id: req.params.id as string } });
    if (!execution) throw new AppError(404, "Execution not found");

    if (execution.status === "COMPLETED" || execution.status === "CANCELLED") {
      throw new AppError(400, `Cannot cancel an execution with status: ${execution.status}`);
    }

    const updated = await prisma.execution.update({
      where: { id: req.params.id as string },
      data: {
        status: "CANCELLED",
        completedAt: new Date(),
      },
    });

    // Cancel all pending/running steps
    await prisma.executionStep.updateMany({
      where: {
        executionId: req.params.id as string,
        status: { in: ["PENDING", "RUNNING"] },
      },
      data: { status: "SKIPPED" },
    });

    res.json({ success: true, data: { id: updated.id, status: updated.status } });
  } catch (err) {
    next(err);
  }
});

// POST /api/executions/:id/retry
router.post("/:id/retry", async (req, res, next) => {
  try {
    const original = await prisma.execution.findUnique({
      where: { id: req.params.id as string },
      include: { flow: { include: { stages: { orderBy: { order: "asc" } } } } },
    });

    if (!original) throw new AppError(404, "Execution not found");

    if (original.status === "RUNNING" || original.status === "PENDING") {
      throw new AppError(400, "Execution is already running or pending");
    }

    const retried = await prisma.execution.create({
      data: {
        flowId: original.flowId,
        teamId: original.teamId,
        triggeredBy: req.user!.id,
        triggerRef: original.triggerRef,
        status: "PENDING",
        metadata: {
          ...(original.metadata as Record<string, unknown>),
          retriedFrom: original.id,
        },
        steps: {
          create: original.flow.stages.map((stage) => ({
            flowStageId: stage.id,
            agentId: stage.agentId,
            status: "PENDING",
          })),
        },
      },
    });

    res.status(202).json({
      success: true,
      data: { executionId: retried.id, status: retried.status, retriedFrom: original.id },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/executions/:id/steps/:stepId/approve
router.post("/:id/steps/:stepId/approve", async (req, res, next) => {
  try {
    const step = await prisma.executionStep.findFirst({
      where: { id: req.params.stepId as string, executionId: req.params.id as string },
    });

    if (!step) throw new AppError(404, "Execution step not found");

    if (step.status !== "WAITING_APPROVAL") {
      throw new AppError(400, `Step is not awaiting approval. Current status: ${step.status}`);
    }

    const { comment } = req.body as { comment?: string };

    const updated = await prisma.executionStep.update({
      where: { id: req.params.stepId as string },
      data: { status: "RUNNING" },
    });

    // Log the approval
    await prisma.executionLog.create({
      data: {
        executionId: req.params.id as string,
        userId: req.user!.id,
        level: "INFO",
        message: `Step "${step.id}" approved by ${req.user!.name}${comment ? `: ${comment}` : ""}`,
        metadata: { stepId: step.id, approvedBy: req.user!.id, comment },
      },
    });

    res.json({ success: true, data: { id: updated.id, status: updated.status } });
  } catch (err) {
    next(err);
  }
});

export default router;

import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();

router.use(requireAuth);

// ─── Schemas ──────────────────────────────────────────────────────────────────

const tokenUsageQuerySchema = z.object({
  period: z.enum(["7d", "30d", "90d"]).default("30d"),
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

function daysAgo(days: number): Date {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

function periodToDays(period: string): number {
  if (period === "7d") return 7;
  if (period === "90d") return 90;
  return 30;
}

// ─── Routes ───────────────────────────────────────────────────────────────────

// GET /api/dashboard/stats
router.get("/stats", async (req, res, next) => {
  try {
    const since30d = daysAgo(30);

    const [
      totalAgents,
      activeAgents,
      totalFlows,
      activeFlows,
      totalExecutions,
      recentExecutions,
      runningExecutions,
      failedExecutions,
      tokenAgg,
      totalMcpServers,
      healthyMcpServers,
    ] = await Promise.all([
      prisma.agent.count(),
      prisma.agent.count({ where: { isActive: true } }),
      prisma.flow.count(),
      prisma.flow.count({ where: { isActive: true } }),
      prisma.execution.count(),
      prisma.execution.count({ where: { createdAt: { gte: since30d } } }),
      prisma.execution.count({ where: { status: "RUNNING" } }),
      prisma.execution.count({ where: { status: "FAILED", createdAt: { gte: since30d } } }),
      prisma.execution.aggregate({
        where: { createdAt: { gte: since30d } },
        _sum: { totalTokensUsed: true, totalCostUsd: true },
      }),
      prisma.mcpServer.count(),
      prisma.mcpServer.count({ where: { healthStatus: "HEALTHY" } }),
    ]);

    const successCount = await prisma.execution.count({
      where: { status: "COMPLETED", createdAt: { gte: since30d } },
    });
    const successRate =
      recentExecutions > 0
        ? ((successCount / recentExecutions) * 100).toFixed(1)
        : "0.0";

    res.json({
      success: true,
      data: {
        agents: { total: totalAgents, active: activeAgents, inactive: totalAgents - activeAgents },
        flows: { total: totalFlows, active: activeFlows, inactive: totalFlows - activeFlows },
        executions: {
          total: totalExecutions,
          last30d: recentExecutions,
          running: runningExecutions,
          failed30d: failedExecutions,
          successRate: `${successRate}%`,
        },
        tokens: {
          used30d: tokenAgg._sum.totalTokensUsed ?? 0,
          costUsd30d: Number((tokenAgg._sum.totalCostUsd ?? 0).toFixed(4)),
        },
        mcpServers: {
          total: totalMcpServers,
          healthy: healthyMcpServers,
          unhealthy: totalMcpServers - healthyMcpServers,
        },
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/dashboard/activity
router.get("/activity", async (req, res, next) => {
  try {
    const since7d = daysAgo(7);

    const [recentExecutions, recentLogs, recentRules] = await Promise.all([
      prisma.execution.findMany({
        where: { createdAt: { gte: since7d } },
        include: { flow: { select: { name: true, slug: true } } },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
      prisma.executionLog.findMany({
        where: { createdAt: { gte: since7d }, level: { in: ["WARN", "ERROR"] } },
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
      prisma.customRule.findMany({
        where: { createdAt: { gte: since7d } },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);

    type ActivityItem = {
      type: string;
      id: string;
      message: string;
      status?: string;
      level?: string;
      createdAt: Date;
    };

    const activity: ActivityItem[] = [
      ...recentExecutions.map((e) => ({
        type: "execution",
        id: e.id,
        message: `Flow "${e.flow.name}" execution ${e.status.toLowerCase()}`,
        status: e.status,
        createdAt: e.createdAt,
      })),
      ...recentLogs.map((l) => ({
        type: "log",
        id: l.id,
        message: l.message,
        level: l.level,
        createdAt: l.createdAt,
      })),
      ...recentRules.map((r) => ({
        type: "rule_created",
        id: r.id,
        message: `New custom rule created for scope "${r.scope}"`,
        createdAt: r.createdAt,
      })),
    ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, 20);

    res.json({ success: true, data: activity });
  } catch (err) {
    next(err);
  }
});

// GET /api/dashboard/agent-health
router.get("/agent-health", async (req, res, next) => {
  try {
    const agents = await prisma.agent.findMany({
      select: {
        id: true,
        slug: true,
        name: true,
        icon: true,
        color: true,
        category: true,
        isActive: true,
        _count: { select: { executionSteps: true } },
      },
    });

    const stepStats = await prisma.executionStep.groupBy({
      by: ["agentId", "status"],
      _count: { status: true },
      where: {
        createdAt: { gte: daysAgo(7) },
      },
    });

    // Build a per-agent status map
    const agentStepMap: Record<string, Record<string, number>> = {};
    for (const stat of stepStats) {
      if (!agentStepMap[stat.agentId]) agentStepMap[stat.agentId] = {};
      agentStepMap[stat.agentId][stat.status] = stat._count.status;
    }

    const health = agents.map((agent) => {
      const stats = agentStepMap[agent.id] ?? {};
      const completed = stats["COMPLETED"] ?? 0;
      const failed = stats["FAILED"] ?? 0;
      const total = Object.values(stats).reduce((a, b) => a + b, 0);
      const successRate = total > 0 ? ((completed / total) * 100).toFixed(1) : null;

      let healthStatus = "idle";
      if (total > 0) {
        if (failed / total > 0.3) healthStatus = "degraded";
        else if (agent.isActive) healthStatus = "healthy";
        else healthStatus = "inactive";
      } else if (!agent.isActive) {
        healthStatus = "inactive";
      }

      return {
        ...agent,
        healthStatus,
        recentExecutions: total,
        successRate: successRate ? `${successRate}%` : null,
      };
    });

    res.json({ success: true, data: health });
  } catch (err) {
    next(err);
  }
});

// GET /api/dashboard/token-usage
router.get(
  "/token-usage",
  validate({ query: tokenUsageQuerySchema }),
  async (req, res, next) => {
    try {
      const { period } = req.query as z.infer<typeof tokenUsageQuerySchema>;
      const days = periodToDays(period);
      const since = daysAgo(days);

      // Aggregate token usage per day
      const executions = await prisma.execution.findMany({
        where: { createdAt: { gte: since } },
        select: {
          totalTokensUsed: true,
          totalCostUsd: true,
          createdAt: true,
          flow: { select: { name: true } },
        },
      });

      // Group by date
      const byDate: Record<string, { tokens: number; cost: number; runs: number }> = {};

      for (const exec of executions) {
        const dateKey = exec.createdAt.toISOString().split("T")[0];
        if (!byDate[dateKey]) byDate[dateKey] = { tokens: 0, cost: 0, runs: 0 };
        byDate[dateKey].tokens += exec.totalTokensUsed;
        byDate[dateKey].cost += exec.totalCostUsd;
        byDate[dateKey].runs += 1;
      }

      // Fill in missing days with zeros
      const result: Array<{ date: string; tokens: number; cost: number; runs: number }> = [];
      for (let i = days - 1; i >= 0; i--) {
        const date = daysAgo(i).toISOString().split("T")[0];
        result.push({
          date,
          tokens: byDate[date]?.tokens ?? 0,
          cost: Number((byDate[date]?.cost ?? 0).toFixed(4)),
          runs: byDate[date]?.runs ?? 0,
        });
      }

      const totals = result.reduce(
        (acc, d) => ({ tokens: acc.tokens + d.tokens, cost: acc.cost + d.cost, runs: acc.runs + d.runs }),
        { tokens: 0, cost: 0, runs: 0 },
      );

      res.json({
        success: true,
        data: {
          period,
          series: result,
          totals: { ...totals, cost: Number(totals.cost.toFixed(4)) },
        },
      });
    } catch (err) {
      next(err);
    }
  },
);

export default router;

import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/rbac.js";
import { validate } from "../middleware/validate.js";
import { AppError } from "../middleware/errorHandler.js";
import { JiraClient, AgentRunner, PromptBuilder, OutputParser } from "@aadp/agent-engine";
import { env } from "../config/env.js";
import type { Prisma } from "@prisma/client";

const router = Router();
router.use(requireAuth);

// ─── Helpers ──────────────────────────────────────────────────────────────────

function buildJiraClient(mcpServer: { url: string; authConfig: unknown }) {
  const cfg = mcpServer.authConfig as Record<string, string> | null;
  if (!cfg?.email || (!cfg?.apiToken && !cfg?.apiKey)) {
    throw new AppError(400, "Jira MCP server missing email/apiToken in authConfig");
  }
  return new JiraClient({
    baseUrl: mcpServer.url,
    email: cfg.email,
    apiToken: cfg.apiToken ?? cfg.apiKey,
    storyPointsField: cfg.storyPointsField,
  });
}

// ─── Schemas ──────────────────────────────────────────────────────────────────

const epicQuerySchema = z.object({
  mcpServerId: z.string().uuid(),
  projectKey: z.string().min(1).max(20),
});

const generateSchema = z.object({
  mcpServerId: z.string().uuid(),
  agentSlug: z.string().default("product-owner"),
  model: z.string().optional(),
});

const updateStorySchema = z.object({
  title: z.string().min(2).optional(),
  description: z.string().optional(),
  storyPoints: z.number().int().min(0).max(100).nullable().optional(),
  priority: z.enum(["CRITICAL", "HIGH", "MEDIUM", "LOW"]).optional(),
  order: z.number().int().optional(),
  acceptanceCriteria: z.array(z.object({
    id: z.string().uuid().optional(),
    given: z.string(),
    when: z.string(),
    then: z.string(),
    order: z.number().int().default(0),
  })).optional(),
});

const statusSchema = z.object({
  status: z.enum(["DRAFT", "REVIEWED"]),
});

const publishSchema = z.object({
  storyIds: z.array(z.string().uuid()).min(1),
  mcpServerId: z.string().uuid(),
});

// ─── Jira Connection ──────────────────────────────────────────────────────────

// POST /api/po/jira/test
router.post("/jira/test", validate({ body: z.object({ mcpServerId: z.string().uuid() }) }), async (req, res, next) => {
  try {
    const { mcpServerId } = req.body as { mcpServerId: string };
    const server = await prisma.mcpServer.findUnique({ where: { id: mcpServerId } });
    if (!server) throw new AppError(404, "MCP server not found");

    const client = buildJiraClient(server);
    const result = await client.testConnection();
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

// ─── Epics ────────────────────────────────────────────────────────────────────

// GET /api/po/epics
router.get("/epics", validate({ query: epicQuerySchema }), async (req, res, next) => {
  try {
    const { mcpServerId, projectKey } = req.query as unknown as z.infer<typeof epicQuerySchema>;

    const server = await prisma.mcpServer.findUnique({ where: { id: mcpServerId } });
    if (!server) throw new AppError(404, "MCP server not found");

    const client = buildJiraClient(server);
    const jiraEpics = await client.getEpics(projectKey);

    // Upsert into local cache
    for (const epic of jiraEpics) {
      await prisma.epic.upsert({
        where: { mcpServerId_jiraKey: { mcpServerId, jiraKey: epic.key } },
        update: {
          summary: epic.summary,
          description: epic.description,
          status: epic.status,
          priority: epic.priority,
          labels: epic.labels,
          assignee: epic.assignee,
          syncedAt: new Date(),
        },
        create: {
          jiraId: epic.id,
          jiraKey: epic.key,
          projectKey: epic.projectKey,
          summary: epic.summary,
          description: epic.description,
          status: epic.status,
          priority: epic.priority,
          labels: epic.labels,
          assignee: epic.assignee,
          mcpServerId,
        },
      });
    }

    // Return cached epics with story counts
    const epics = await prisma.epic.findMany({
      where: { mcpServerId, projectKey },
      include: { _count: { select: { userStories: true } } },
      orderBy: { syncedAt: "desc" },
    });

    res.json({ success: true, data: epics });
  } catch (err) {
    next(err);
  }
});

// GET /api/po/epics/:id
router.get("/epics/:id", async (req, res, next) => {
  try {
    const epic = await prisma.epic.findUnique({
      where: { id: req.params.id as string },
      include: {
        _count: { select: { userStories: true } },
        userStories: {
          include: { acceptanceCriteria: { orderBy: { order: "asc" } } },
          orderBy: { order: "asc" },
        },
      },
    });
    if (!epic) throw new AppError(404, "Epic not found");
    res.json({ success: true, data: epic });
  } catch (err) {
    next(err);
  }
});

// ─── Story Generation ─────────────────────────────────────────────────────────

// POST /api/po/epics/:id/generate
router.post(
  "/epics/:id/generate",
  validate({ body: generateSchema }),
  async (req, res, next) => {
    try {
      const { mcpServerId, agentSlug, model: modelOverride } = req.body as z.infer<typeof generateSchema>;

      const epic = await prisma.epic.findUnique({ where: { id: req.params.id as string } });
      if (!epic) throw new AppError(404, "Epic not found");

      // Load agent config
      const agent = await prisma.agent.findUnique({
        where: { slug: agentSlug },
        include: {
          promptTemplates: { where: { isActive: true } },
          customRules: { where: { isActive: true } },
        },
      });
      if (!agent) throw new AppError(404, `Agent "${agentSlug}" not found`);

      const templates = Object.fromEntries(
        agent.promptTemplates.map((t) => [t.name, t.template]),
      );

      const agentModel = modelOverride ?? agent.model;
      const aiApiKey = env.GITHUB_MODELS_TOKEN || env.ANTHROPIC_API_KEY;
      const runner = new AgentRunner(aiApiKey, env.ANTHROPIC_BASE_URL);
      const promptBuilder = new PromptBuilder();
      const parser = new OutputParser();

      const customRules = agent.customRules.map((r) => ({
        scope: r.scope,
        rule: r.rule,
        priority: r.priority,
      }));

      const epicVars = {
        epicKey: epic.jiraKey,
        epicSummary: epic.summary,
        epicDescription: epic.description ?? "No description provided",
        epicLabels: epic.labels.join(", "),
      };

      // Step 1: Epic Analysis
      let epicAnalysisText = "";
      let suggestedCount = 5;
      if (templates["epic-analysis"]) {
        const { system, userMessage } = promptBuilder.buildFromTemplate({
          agentSystemPrompt: agent.systemPrompt,
          template: templates["epic-analysis"],
          customRules,
          variables: epicVars,
        });
        const result = await runner.run({
          agentSlug: agent.slug,
          model: agentModel,
          systemPrompt: system,
          temperature: agent.temperature,
          maxTokens: agent.maxTokens,
          messages: [{ role: "user", content: userMessage }],
        });
        const analysis = parser.parseEpicAnalysis(result.content);
        epicAnalysisText = result.content;
        suggestedCount = analysis.suggestedStoryCount;
      }

      // Step 2: Story Generation
      let stories: Array<{ title: string; description: string; priority: string; order: number }> = [];
      if (templates["story-generation"]) {
        const { system, userMessage } = promptBuilder.buildFromTemplate({
          agentSystemPrompt: agent.systemPrompt,
          template: templates["story-generation"],
          customRules,
          variables: {
            ...epicVars,
            epicAnalysis: epicAnalysisText,
            suggestedStoryCount: String(suggestedCount),
          },
        });
        const result = await runner.run({
          agentSlug: agent.slug,
          model: agentModel,
          systemPrompt: system,
          temperature: agent.temperature,
          maxTokens: agent.maxTokens,
          messages: [{ role: "user", content: userMessage }],
        });
        stories = parser.parseStories(result.content);
      }

      if (stories.length === 0) {
        throw new AppError(422, "LLM did not generate any stories. Try adjusting the prompt templates.");
      }

      // Step 3: Acceptance Criteria
      let acMap: Record<string, Array<{ given: string; when: string; then: string }>> = {};
      if (templates["acceptance-criteria"]) {
        const storySummary = stories.map((s, i) => `${i + 1}. ${s.title}: ${s.description}`).join("\n");
        const { system, userMessage } = promptBuilder.buildFromTemplate({
          agentSystemPrompt: agent.systemPrompt,
          template: templates["acceptance-criteria"],
          customRules,
          variables: { ...epicVars, stories: storySummary },
        });
        const result = await runner.run({
          agentSlug: agent.slug,
          model: agentModel,
          systemPrompt: system,
          temperature: agent.temperature,
          maxTokens: agent.maxTokens,
          messages: [{ role: "user", content: userMessage }],
        });
        const parsed = parser.parseAcceptanceCriteria(result.content);
        for (const item of parsed) {
          acMap[item.storyTitle] = item.criteria;
        }
      }

      // Step 4: Estimation
      let pointsMap: Record<string, number> = {};
      if (templates["estimation"]) {
        const storySummary = stories.map((s, i) => `${i + 1}. ${s.title}: ${s.description}`).join("\n");
        const { system, userMessage } = promptBuilder.buildFromTemplate({
          agentSystemPrompt: agent.systemPrompt,
          template: templates["estimation"],
          customRules,
          variables: { ...epicVars, stories: storySummary },
        });
        const result = await runner.run({
          agentSlug: agent.slug,
          model: agentModel,
          systemPrompt: system,
          temperature: agent.temperature,
          maxTokens: agent.maxTokens,
          messages: [{ role: "user", content: userMessage }],
        });
        const parsed = parser.parseEstimation(result.content);
        for (const item of parsed) {
          pointsMap[item.storyTitle] = item.storyPoints;
        }
      }

      // Step 5: Persist stories
      const createdStories = [];
      for (const story of stories) {
        const acs = acMap[story.title] ?? [];
        const points = pointsMap[story.title] ?? null;

        const created = await prisma.userStory.create({
          data: {
            epicId: epic.id,
            title: story.title,
            description: story.description,
            storyPoints: points,
            priority: (story.priority as "CRITICAL" | "HIGH" | "MEDIUM" | "LOW") ?? "MEDIUM",
            order: story.order,
            status: "DRAFT",
            createdBy: req.user!.id,
            generationMeta: {
              model: agentModel,
              agentSlug: agent.slug,
              epicKey: epic.jiraKey,
            } as Prisma.InputJsonValue,
            acceptanceCriteria: {
              create: acs.map((ac, idx) => ({
                given: ac.given,
                when: ac.when,
                then: ac.then,
                order: idx,
              })),
            },
          },
          include: { acceptanceCriteria: { orderBy: { order: "asc" } } },
        });
        createdStories.push(created);
      }

      res.status(201).json({ success: true, data: createdStories });
    } catch (err) {
      next(err);
    }
  },
);

// ─── Stories CRUD ─────────────────────────────────────────────────────────────

// GET /api/po/epics/:id/stories
router.get("/epics/:id/stories", async (req, res, next) => {
  try {
    const stories = await prisma.userStory.findMany({
      where: { epicId: req.params.id as string },
      include: { acceptanceCriteria: { orderBy: { order: "asc" } } },
      orderBy: { order: "asc" },
    });
    res.json({ success: true, data: stories });
  } catch (err) {
    next(err);
  }
});

// GET /api/po/stories/:id
router.get("/stories/:id", async (req, res, next) => {
  try {
    const story = await prisma.userStory.findUnique({
      where: { id: req.params.id as string },
      include: {
        acceptanceCriteria: { orderBy: { order: "asc" } },
        epic: { select: { id: true, jiraKey: true, summary: true } },
      },
    });
    if (!story) throw new AppError(404, "Story not found");
    res.json({ success: true, data: story });
  } catch (err) {
    next(err);
  }
});

// PUT /api/po/stories/:id
router.put(
  "/stories/:id",
  validate({ body: updateStorySchema }),
  async (req, res, next) => {
    try {
      const body = req.body as z.infer<typeof updateStorySchema>;
      const existing = await prisma.userStory.findUnique({ where: { id: req.params.id as string } });
      if (!existing) throw new AppError(404, "Story not found");

      const { acceptanceCriteria: acs, ...storyFields } = body;

      // Update story fields
      const story = await prisma.userStory.update({
        where: { id: req.params.id as string },
        data: storyFields,
      });

      // Replace acceptance criteria if provided
      if (acs) {
        await prisma.acceptanceCriteria.deleteMany({ where: { storyId: story.id } });
        await prisma.acceptanceCriteria.createMany({
          data: acs.map((ac, idx) => ({
            storyId: story.id,
            given: ac.given,
            when: ac.when,
            then: ac.then,
            order: ac.order ?? idx,
          })),
        });
      }

      const updated = await prisma.userStory.findUnique({
        where: { id: story.id },
        include: { acceptanceCriteria: { orderBy: { order: "asc" } } },
      });

      res.json({ success: true, data: updated });
    } catch (err) {
      next(err);
    }
  },
);

// DELETE /api/po/stories/:id
router.delete("/stories/:id", async (req, res, next) => {
  try {
    const story = await prisma.userStory.findUnique({ where: { id: req.params.id as string } });
    if (!story) throw new AppError(404, "Story not found");
    if (story.status === "PUBLISHED") throw new AppError(400, "Cannot delete published stories");

    await prisma.userStory.delete({ where: { id: req.params.id as string } });
    res.json({ success: true, data: { message: "Story deleted" } });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/po/stories/:id/status
router.patch(
  "/stories/:id/status",
  validate({ body: statusSchema }),
  async (req, res, next) => {
    try {
      const { status } = req.body as z.infer<typeof statusSchema>;
      const story = await prisma.userStory.update({
        where: { id: req.params.id as string },
        data: { status },
      });
      res.json({ success: true, data: story });
    } catch (err) {
      next(err);
    }
  },
);

// POST /api/po/stories/:id/regenerate
router.post("/stories/:id/regenerate", async (req, res, next) => {
  try {
    const story = await prisma.userStory.findUnique({
      where: { id: req.params.id as string },
      include: { epic: true },
    });
    if (!story) throw new AppError(404, "Story not found");

    // Delete and let user re-generate from the epic
    await prisma.userStory.delete({ where: { id: req.params.id as string } });
    res.json({ success: true, data: { message: "Story deleted. Use generate to create new stories." } });
  } catch (err) {
    next(err);
  }
});

// ─── Publish ──────────────────────────────────────────────────────────────────

// POST /api/po/stories/publish
router.post(
  "/stories/publish",
  requireRole("ADMIN", "TEAM_LEAD"),
  validate({ body: publishSchema }),
  async (req, res, next) => {
    try {
      const { storyIds, mcpServerId } = req.body as z.infer<typeof publishSchema>;

      const server = await prisma.mcpServer.findUnique({ where: { id: mcpServerId } });
      if (!server) throw new AppError(404, "MCP server not found");

      const stories = await prisma.userStory.findMany({
        where: { id: { in: storyIds } },
        include: {
          acceptanceCriteria: { orderBy: { order: "asc" } },
          epic: true,
        },
      });

      const notReviewed = stories.filter((s) => s.status !== "REVIEWED");
      if (notReviewed.length > 0) {
        throw new AppError(400, `${notReviewed.length} stories are not in REVIEWED status`);
      }

      const client = buildJiraClient(server);
      const results: Array<{ storyId: string; jiraKey?: string; error?: string }> = [];

      for (const story of stories) {
        try {
          await prisma.userStory.update({
            where: { id: story.id },
            data: { status: "PUBLISHING" },
          });

          const jiraResult = await client.createIssue({
            projectKey: story.epic.projectKey,
            parentKey: story.epic.jiraKey,
            summary: story.title,
            description: story.description,
            storyPoints: story.storyPoints ?? undefined,
            priority: story.priority,
            acceptanceCriteria: story.acceptanceCriteria.map((ac) => ({
              given: ac.given,
              when: ac.when,
              then: ac.then,
            })),
          });

          await prisma.userStory.update({
            where: { id: story.id },
            data: {
              status: "PUBLISHED",
              jiraKey: jiraResult.key,
              jiraId: jiraResult.id,
              publishedAt: new Date(),
            },
          });

          results.push({ storyId: story.id, jiraKey: jiraResult.key });
        } catch (err) {
          await prisma.userStory.update({
            where: { id: story.id },
            data: { status: "FAILED" },
          });
          results.push({
            storyId: story.id,
            error: err instanceof Error ? err.message : "Unknown error",
          });
        }
      }

      const published = results.filter((r) => r.jiraKey).length;
      const failed = results.filter((r) => r.error).length;

      res.json({
        success: true,
        data: { published, failed, results },
      });
    } catch (err) {
      next(err);
    }
  },
);

export default router;

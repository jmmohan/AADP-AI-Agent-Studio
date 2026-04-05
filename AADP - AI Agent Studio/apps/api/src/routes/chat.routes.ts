import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { AppError } from "../middleware/errorHandler.js";

const router = Router();

router.use(requireAuth);

// ─── Schemas ──────────────────────────────────────────────────────────────────

const createThreadSchema = z.object({
  title: z.string().max(200).optional(),
  contextType: z.string().optional(),
  contextRef: z.string().optional(),
});

const sendMessageSchema = z.object({
  content: z.string().min(1).max(50000),
  agentSlug: z.string().optional(),
});

const listThreadsQuerySchema = z.object({
  contextType: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

// ─── Mock Agent Responses ─────────────────────────────────────────────────────

const agentResponseTemplates: Record<string, (msg: string) => string> = {
  "po-agent": (msg) =>
    `**Product Analysis Complete**\n\nBased on your input: "${msg.slice(0, 60)}..."\n\nI've identified 3 key user stories:\n1. As a user, I want to...\n2. As an admin, I need to...\n3. As a team lead, I should...\n\n*Acceptance criteria and story points available on request.*`,
  "arch-agent": (msg) =>
    `**Architecture Recommendation**\n\nFor: "${msg.slice(0, 60)}..."\n\n**Suggested Pattern:** Event-driven microservices\n**Key Components:**\n- API Gateway (Kong)\n- Message Broker (Kafka)\n- Service Mesh (Istio)\n\n*Detailed ADR available on request.*`,
  "code-agent": (msg) =>
    `**Code Generation Ready**\n\nAnalyzed requirement: "${msg.slice(0, 60)}..."\n\n\`\`\`typescript\n// Generated stub\nexport async function processRequest(input: unknown) {\n  // TODO: Implement\n  return { success: true, data: null };\n}\n\`\`\`\n\n*Full implementation with tests available on request.*`,
  "test-agent": (msg) =>
    `**Test Plan Generated**\n\nScope: "${msg.slice(0, 60)}..."\n\n**Coverage:**\n- Unit Tests: 24 scenarios\n- Integration Tests: 8 scenarios\n- E2E Tests: 3 critical paths\n\n*Vitest + Playwright configuration attached.*`,
  "security-agent": (msg) =>
    `**Security Assessment**\n\nReviewing: "${msg.slice(0, 60)}..."\n\n**Findings:**\n- OWASP Top 10 compliance: 8/10\n- Dependency vulnerabilities: 2 medium\n- Authentication: Requires MFA\n\n*Full SAST report available.*`,
  default: (msg) =>
    `**Agent Response**\n\nI've processed your request: "${msg.slice(0, 80)}${msg.length > 80 ? "..." : ""}"\n\nThis is a stub response. Connect an Anthropic API key in your environment configuration to enable real AI responses.\n\n*Ready to assist with analysis, planning, and implementation.*`,
};

function generateAgentResponse(content: string, agentSlug?: string): string {
  const template =
    (agentSlug && agentResponseTemplates[agentSlug]) || agentResponseTemplates["default"];
  return template(content);
}

// ─── Routes ───────────────────────────────────────────────────────────────────

// POST /api/chat/threads
router.post("/threads", validate({ body: createThreadSchema }), async (req, res, next) => {
  try {
    const body = req.body as z.infer<typeof createThreadSchema>;

    const thread = await prisma.chatThread.create({
      data: {
        title: body.title ?? null,
        contextType: body.contextType ?? null,
        contextRef: body.contextRef ?? null,
      },
    });

    res.status(201).json({ success: true, data: thread });
  } catch (err) {
    next(err);
  }
});

// GET /api/chat/threads
router.get("/threads", validate({ query: listThreadsQuerySchema }), async (req, res, next) => {
  try {
    const { contextType, page, limit } = req.query as unknown as z.infer<typeof listThreadsQuerySchema>;
    const skip = (page - 1) * limit;

    const where = {
      ...(contextType && { contextType }),
    };

    const [threads, total] = await Promise.all([
      prisma.chatThread.findMany({
        where,
        skip,
        take: limit,
        include: {
          messages: {
            orderBy: { createdAt: "desc" },
            take: 1,
          },
          _count: { select: { messages: true } },
        },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.chatThread.count({ where }),
    ]);

    res.json({
      success: true,
      data: threads,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/chat/threads/:id
router.get("/threads/:id", async (req, res, next) => {
  try {
    const thread = await prisma.chatThread.findUnique({
      where: { id: req.params.id as string },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
          include: {
            user: { select: { id: true, name: true, avatarUrl: true } },
          },
        },
      },
    });

    if (!thread) throw new AppError(404, "Chat thread not found");

    res.json({ success: true, data: thread });
  } catch (err) {
    next(err);
  }
});

// POST /api/chat/threads/:id/messages
router.post(
  "/threads/:id/messages",
  validate({ body: sendMessageSchema }),
  async (req, res, next) => {
    try {
      const thread = await prisma.chatThread.findUnique({ where: { id: req.params.id as string } });
      if (!thread) throw new AppError(404, "Chat thread not found");

      const { content, agentSlug } = req.body as z.infer<typeof sendMessageSchema>;

      // Create user message
      const userMessage = await prisma.chatMessage.create({
        data: {
          threadId: req.params.id as string,
          role: "USER",
          content,
          userId: req.user!.id,
        },
      });

      // Generate stub agent response
      const responseContent = generateAgentResponse(content, agentSlug);
      const estimatedTokens = Math.floor((content.length + responseContent.length) / 4);

      const agentMessage = await prisma.chatMessage.create({
        data: {
          threadId: req.params.id as string,
          role: "AGENT",
          agentSlug: agentSlug ?? "assistant",
          content: responseContent,
          tokensUsed: estimatedTokens,
        },
      });

      // Update thread timestamp
      await prisma.chatThread.update({
        where: { id: req.params.id as string },
        data: { updatedAt: new Date() },
      });

      res.json({
        success: true,
        data: {
          userMessage,
          agentMessage,
        },
      });
    } catch (err) {
      next(err);
    }
  },
);

// DELETE /api/chat/threads/:id
router.delete("/threads/:id", async (req, res, next) => {
  try {
    const thread = await prisma.chatThread.findUnique({ where: { id: req.params.id as string } });
    if (!thread) throw new AppError(404, "Chat thread not found");

    await prisma.chatThread.delete({ where: { id: req.params.id as string } });

    res.json({ success: true, data: { message: "Thread deleted successfully" } });
  } catch (err) {
    next(err);
  }
});

export default router;

import Anthropic from "@anthropic-ai/sdk";
import type { AgentRunConfig, AgentRunResult } from "./types.js";

// Rough cost estimates per 1M tokens (input/output) in USD
const MODEL_COSTS: Record<string, { inputPerMillion: number; outputPerMillion: number }> = {
  "claude-opus-4-5":        { inputPerMillion: 15.0,  outputPerMillion: 75.0  },
  "claude-sonnet-4-5":      { inputPerMillion: 3.0,   outputPerMillion: 15.0  },
  "claude-haiku-3-5":       { inputPerMillion: 0.8,   outputPerMillion: 4.0   },
  "claude-3-opus-20240229":  { inputPerMillion: 15.0,  outputPerMillion: 75.0  },
  "claude-3-5-sonnet-20241022": { inputPerMillion: 3.0, outputPerMillion: 15.0 },
  "claude-3-5-haiku-20241022":  { inputPerMillion: 0.8, outputPerMillion: 4.0  },
  "claude-3-haiku-20240307": { inputPerMillion: 0.25, outputPerMillion: 1.25  },
  "gpt-4o":                  { inputPerMillion: 2.5,  outputPerMillion: 10.0  },
  "gpt-4o-mini":             { inputPerMillion: 0.15, outputPerMillion: 0.6   },
};

const DEFAULT_COST = { inputPerMillion: 3.0, outputPerMillion: 15.0 };

function estimateCost(
  model: string,
  inputTokens: number,
  outputTokens: number
): number {
  const pricing =
    MODEL_COSTS[model] ??
    Object.entries(MODEL_COSTS).find(([key]) => model.includes(key))?.[1] ??
    DEFAULT_COST;

  return (
    (inputTokens / 1_000_000) * pricing.inputPerMillion +
    (outputTokens / 1_000_000) * pricing.outputPerMillion
  );
}

// Map agent model names to GitHub Models available models
const GITHUB_MODEL_MAP: Record<string, string> = {
  "claude-sonnet-4":  "gpt-4o",
  "claude-opus-4":    "gpt-4o",
  "claude-haiku-4.5": "gpt-4o-mini",
  "claude-haiku-4-5": "gpt-4o-mini",
  "claude-sonnet-4-5": "gpt-4o",
  "claude-opus-4-5":  "gpt-4o",
};

interface OpenAIChatResponse {
  choices: Array<{
    message: { role: string; content: string };
    finish_reason: string;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export class AgentRunner {
  private client: Anthropic | null = null;
  private openaiBaseURL: string | null = null;
  private openaiApiKey: string | null = null;

  constructor(apiKey?: string, baseURL?: string) {
    const key = apiKey || process.env.ANTHROPIC_API_KEY || "";

    if (baseURL) {
      // GitHub Models / OpenAI-compatible provider
      this.openaiBaseURL = baseURL;
      this.openaiApiKey = key;
    } else {
      // Direct Anthropic API
      this.client = new Anthropic({ apiKey: key });
    }
  }

  async run(config: AgentRunConfig): Promise<AgentRunResult> {
    if (this.openaiBaseURL) {
      return this.runOpenAI(config);
    }
    return this.runAnthropic(config);
  }

  private async runOpenAI(config: AgentRunConfig): Promise<AgentRunResult> {
    const { model, systemPrompt, messages, temperature, maxTokens } = config;
    const resolvedModel = GITHUB_MODEL_MAP[model] ?? model;

    const body = {
      model: resolvedModel,
      messages: [
        { role: "system" as const, content: systemPrompt },
        ...messages.map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
      ],
      temperature,
      max_tokens: maxTokens,
    };

    try {
      const res = await fetch(`${this.openaiBaseURL}/chat/completions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.openaiApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        throw new Error(`${res.status} ${errText.slice(0, 300)}`);
      }

      const data = (await res.json()) as OpenAIChatResponse;
      const content = data.choices?.[0]?.message?.content ?? "";
      const inputTokens = data.usage?.prompt_tokens ?? 0;
      const outputTokens = data.usage?.completion_tokens ?? 0;

      return {
        content,
        tokensUsed: inputTokens + outputTokens,
        cost: estimateCost(resolvedModel, inputTokens, outputTokens),
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`AgentRunner failed for model "${resolvedModel}" (mapped from "${model}"): ${message}`);
    }
  }

  private async runAnthropic(config: AgentRunConfig): Promise<AgentRunResult> {
    const { model, systemPrompt, messages, temperature, maxTokens } = config;

    try {
      const response = await this.client!.messages.create({
        model,
        system: systemPrompt,
        messages: messages as Anthropic.MessageParam[],
        temperature,
        max_tokens: maxTokens,
      });

      const content = response.content
        .filter((block): block is Anthropic.TextBlock => block.type === "text")
        .map((block) => block.text)
        .join("\n");

      const toolCalls = response.content
        .filter(
          (block): block is Anthropic.ToolUseBlock => block.type === "tool_use"
        )
        .map((block) => ({
          name: block.name,
          args: block.input as Record<string, unknown>,
          result: undefined as unknown,
        }));

      const inputTokens = response.usage.input_tokens;
      const outputTokens = response.usage.output_tokens;

      return {
        content,
        toolCalls: toolCalls.length > 0 ? toolCalls : undefined,
        tokensUsed: inputTokens + outputTokens,
        cost: estimateCost(model, inputTokens, outputTokens),
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`AgentRunner failed for model "${model}": ${message}`);
    }
  }
}

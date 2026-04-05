import Anthropic from "@anthropic-ai/sdk";
import type { AgentRunConfig, AgentRunResult } from "./types.js";

// Rough cost estimates per 1M tokens (input/output) in USD
// Source: Anthropic pricing as of early 2025
const MODEL_COSTS: Record<string, { inputPerMillion: number; outputPerMillion: number }> = {
  "claude-opus-4-5":        { inputPerMillion: 15.0,  outputPerMillion: 75.0  },
  "claude-sonnet-4-5":      { inputPerMillion: 3.0,   outputPerMillion: 15.0  },
  "claude-haiku-3-5":       { inputPerMillion: 0.8,   outputPerMillion: 4.0   },
  "claude-3-opus-20240229":  { inputPerMillion: 15.0,  outputPerMillion: 75.0  },
  "claude-3-5-sonnet-20241022": { inputPerMillion: 3.0, outputPerMillion: 15.0 },
  "claude-3-5-haiku-20241022":  { inputPerMillion: 0.8, outputPerMillion: 4.0  },
  "claude-3-haiku-20240307": { inputPerMillion: 0.25, outputPerMillion: 1.25  },
};

const DEFAULT_COST = { inputPerMillion: 3.0, outputPerMillion: 15.0 };

function estimateCost(
  model: string,
  inputTokens: number,
  outputTokens: number
): number {
  const pricing =
    MODEL_COSTS[model] ??
    // Fuzzy match: find first key that is a substring of the model string
    Object.entries(MODEL_COSTS).find(([key]) => model.includes(key))?.[1] ??
    DEFAULT_COST;

  return (
    (inputTokens / 1_000_000) * pricing.inputPerMillion +
    (outputTokens / 1_000_000) * pricing.outputPerMillion
  );
}

export class AgentRunner {
  private client: Anthropic;

  constructor(apiKey?: string) {
    this.client = new Anthropic({
      apiKey: apiKey || process.env.ANTHROPIC_API_KEY,
    });
  }

  async run(config: AgentRunConfig): Promise<AgentRunResult> {
    const {
      model,
      systemPrompt,
      messages,
      temperature,
      maxTokens,
    } = config;

    try {
      const response = await this.client.messages.create({
        model,
        system: systemPrompt,
        messages: messages as Anthropic.MessageParam[],
        temperature,
        max_tokens: maxTokens,
      });

      // Extract text content
      const content = response.content
        .filter((block): block is Anthropic.TextBlock => block.type === "text")
        .map((block) => block.text)
        .join("\n");

      // Extract tool use blocks if present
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
      const tokensUsed = inputTokens + outputTokens;
      const cost = estimateCost(model, inputTokens, outputTokens);

      return {
        content,
        toolCalls: toolCalls.length > 0 ? toolCalls : undefined,
        tokensUsed,
        cost,
      };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : String(error);
      throw new Error(`AgentRunner failed for model "${model}": ${message}`);
    }
  }
}

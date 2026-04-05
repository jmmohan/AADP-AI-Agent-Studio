import { z } from "zod";

export interface ParsedStory {
  title: string;
  description: string;
  storyPoints: number | null;
  priority: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  order: number;
  acceptanceCriteria: Array<{
    given: string;
    when: string;
    then: string;
  }>;
}

export interface ParsedEpicAnalysis {
  themes: string[];
  capabilities: string[];
  personas: string[];
  suggestedStoryCount: number;
  constraints: string[];
  context: string;
}

const storySchema = z.object({
  title: z.string(),
  description: z.string(),
  storyPoints: z.number().nullable().optional().default(null),
  priority: z.enum(["CRITICAL", "HIGH", "MEDIUM", "LOW"]).optional().default("MEDIUM"),
  order: z.number().optional().default(0),
  acceptanceCriteria: z
    .array(
      z.object({
        given: z.string(),
        when: z.string(),
        then: z.string(),
      }),
    )
    .optional()
    .default([]),
});

const epicAnalysisSchema = z.object({
  themes: z.array(z.string()).default([]),
  capabilities: z.array(z.string()).default([]),
  personas: z.array(z.string()).default([]),
  suggestedStoryCount: z.number().default(5),
  constraints: z.array(z.string()).default([]),
  context: z.string().default(""),
});

const estimationItemSchema = z.object({
  storyTitle: z.string(),
  storyPoints: z.number(),
  reasoning: z.string().optional().default(""),
});

const acItemSchema = z.object({
  storyTitle: z.string(),
  criteria: z.array(
    z.object({
      given: z.string(),
      when: z.string(),
      then: z.string(),
    }),
  ),
});

export class OutputParser {
  /**
   * Extract the first JSON block from LLM text output.
   * Looks for ```json fenced blocks first, then tries to find raw JSON.
   */
  extractJsonBlock(text: string): string | null {
    // Try fenced code block first
    const fenced = text.match(/```(?:json)?\s*\n?([\s\S]*?)```/);
    if (fenced) return fenced[1].trim();

    // Try to find array or object
    const arrStart = text.indexOf("[");
    const objStart = text.indexOf("{");

    let start = -1;
    let closer = "";
    if (arrStart >= 0 && (objStart < 0 || arrStart < objStart)) {
      start = arrStart;
      closer = "]";
    } else if (objStart >= 0) {
      start = objStart;
      closer = "}";
    }

    if (start < 0) return null;

    // Find matching closer by counting brackets
    let depth = 0;
    for (let i = start; i < text.length; i++) {
      const ch = text[i];
      if (ch === "[" || ch === "{") depth++;
      if (ch === "]" || ch === "}") depth--;
      if (depth === 0) {
        return text.slice(start, i + 1);
      }
    }
    // If no match, return from start to last occurrence of closer
    const lastClose = text.lastIndexOf(closer);
    if (lastClose > start) return text.slice(start, lastClose + 1);

    return null;
  }

  parseEpicAnalysis(rawContent: string): ParsedEpicAnalysis {
    const json = this.extractJsonBlock(rawContent);
    if (!json) {
      return {
        themes: [],
        capabilities: [],
        personas: [],
        suggestedStoryCount: 5,
        constraints: [],
        context: rawContent.slice(0, 500),
      };
    }
    try {
      const parsed = JSON.parse(json);
      return epicAnalysisSchema.parse(parsed);
    } catch {
      return {
        themes: [],
        capabilities: [],
        personas: [],
        suggestedStoryCount: 5,
        constraints: [],
        context: rawContent.slice(0, 500),
      };
    }
  }

  parseStories(rawContent: string): ParsedStory[] {
    const json = this.extractJsonBlock(rawContent);
    if (!json) return [];
    try {
      const parsed = JSON.parse(json);
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      return arr.map((item, idx) =>
        storySchema.parse({ ...item, order: item.order ?? idx + 1 }),
      ) as ParsedStory[];
    } catch {
      return [];
    }
  }

  parseEstimation(
    rawContent: string,
  ): Array<{ storyTitle: string; storyPoints: number; reasoning: string }> {
    const json = this.extractJsonBlock(rawContent);
    if (!json) return [];
    try {
      const parsed = JSON.parse(json);
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      return arr.map((item) => estimationItemSchema.parse(item));
    } catch {
      return [];
    }
  }

  parseAcceptanceCriteria(
    rawContent: string,
  ): Array<{
    storyTitle: string;
    criteria: Array<{ given: string; when: string; then: string }>;
  }> {
    const json = this.extractJsonBlock(rawContent);
    if (!json) return [];
    try {
      const parsed = JSON.parse(json);
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      return arr.map((item) => acItemSchema.parse(item));
    } catch {
      return [];
    }
  }
}

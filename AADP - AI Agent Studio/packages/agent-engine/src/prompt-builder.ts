import type { PromptBuildConfig } from "./types.js";

export class PromptBuilder {
  build(config: PromptBuildConfig): { system: string; userMessage: string } {
    const {
      agentSystemPrompt,
      stageName,
      promptTemplate,
      customRules,
      previousStageOutputs,
      triggerRef,
      variables = {},
    } = config;

    // 1. Start with agent's base systemPrompt
    let system = agentSystemPrompt;

    // 2. Inject applicable CustomRules sorted by priority (descending)
    if (customRules.length > 0) {
      const sorted = [...customRules].sort((a, b) => b.priority - a.priority);
      const ruleLines = sorted.map((r) => `- ${r.rule}`).join("\n");
      system += `\n\n## Organizational Rules\n${ruleLines}`;
    }

    // 3. Inject flow context: stage name, trigger ref
    system += `\n\n## Flow Context\nCurrent Stage: ${stageName}\nTrigger Reference: ${triggerRef}`;

    // 4. Build user message from promptTemplate with {{variable}} substitution
    let userMessage = promptTemplate;

    // Replace {{triggerRef}} and {{stageName}}
    userMessage = userMessage.replace(/\{\{triggerRef\}\}/g, triggerRef);
    userMessage = userMessage.replace(/\{\{stageName\}\}/g, stageName);

    // Replace {{previousOutput}} with JSON of the last stage output
    const stageOrders = Object.keys(previousStageOutputs)
      .map(Number)
      .filter((k) => !isNaN(k))
      .sort((a, b) => a - b);

    const lastOrder = stageOrders[stageOrders.length - 1];
    const lastOutput =
      lastOrder !== undefined ? previousStageOutputs[lastOrder] : undefined;

    userMessage = userMessage.replace(
      /\{\{previousOutput\}\}/g,
      lastOutput !== undefined ? JSON.stringify(lastOutput) : ""
    );

    // Replace any keys from previousStageOutputs (e.g. {{0}}, {{1}})
    for (const order of stageOrders) {
      const value = previousStageOutputs[order];
      userMessage = userMessage.replace(
        new RegExp(`\\{\\{${order}\\}\\}`, "g"),
        value !== undefined ? JSON.stringify(value) : ""
      );
    }

    // Replace any extra variables passed in
    for (const [key, value] of Object.entries(variables)) {
      userMessage = userMessage.replace(
        new RegExp(`\\{\\{${key}\\}\\}`, "g"),
        value
      );
    }

    // 5. Return { system, userMessage }
    return { system, userMessage };
  }

  /**
   * Simpler variant for named prompt templates (no flow stage context).
   * Used by PO workspace and other agent-specific workflows.
   */
  buildFromTemplate(config: {
    agentSystemPrompt: string;
    template: string;
    customRules: Array<{ scope: string; rule: string; priority: number }>;
    variables: Record<string, string>;
  }): { system: string; userMessage: string } {
    let system = config.agentSystemPrompt;

    if (config.customRules.length > 0) {
      const sorted = [...config.customRules].sort((a, b) => b.priority - a.priority);
      const ruleLines = sorted.map((r) => `- ${r.rule}`).join("\n");
      system += `\n\n## Organizational Rules\n${ruleLines}`;
    }

    let userMessage = config.template;
    for (const [key, value] of Object.entries(config.variables)) {
      userMessage = userMessage.replace(
        new RegExp(`\\{\\{${key}\\}\\}`, "g"),
        value,
      );
    }

    return { system, userMessage };
  }
}

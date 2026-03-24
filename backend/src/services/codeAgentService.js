import { hasAnthropicKey, config } from '../config.js';
import { buildMockCodeGen } from '../data/mockCodeGen.js';

const mockInputStories = [
  { id: 'US-001', title: 'Network Slice Provisioning API', story_points: 8, priority: 'High' },
  { id: 'US-002', title: 'Tenant Isolation & Auth Gateway', story_points: 5, priority: 'High' },
  { id: 'US-003', title: 'SLA Monitoring Dashboard', story_points: 5, priority: 'Medium' },
  { id: 'US-004', title: 'Slice Lifecycle Event Bus', story_points: 8, priority: 'High' },
  { id: 'US-005', title: 'Usage Metering & Billing Integration', story_points: 5, priority: 'Medium' },
  { id: 'US-006', title: 'Observability & Trace Correlation', story_points: 8, priority: 'Medium' }
];

export function listInputStories() {
  return mockInputStories;
}

function extractJSON(text) {
  try { return JSON.parse(text); } catch {
    const fenced = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    if (fenced?.[1]) return JSON.parse(fenced[1]);
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start >= 0 && end > start) return JSON.parse(text.slice(start, end + 1));
    throw new Error('Could not parse JSON from model.');
  }
}

export async function generateCode({ storyIds, model }) {
  const stories = storyIds
    ? mockInputStories.filter((s) => storyIds.includes(s.id))
    : mockInputStories;

  if (!stories.length) throw new Error('No stories selected.');

  if (!hasAnthropicKey()) {
    return { source: 'mock', stories, code: buildMockCodeGen(stories) };
  }

  try {
    const generated = await callAnthropic(stories, model);
    return { source: 'llm', stories, code: generated };
  } catch {
    return { source: 'mock', stories, code: buildMockCodeGen(stories) };
  }
}

async function callAnthropic(stories, modelName) {
  const modelId = modelName || config.defaultModel;
  const storySummary = stories.map((s) => `- ${s.id}: ${s.title} (${s.story_points} pts, ${s.priority})`).join('\n');

  const prompt = `You are a Senior Staff Engineer for a large telecom org. Generate code scaffolding for these stories:

${storySummary}

Return ONLY valid JSON with: scaffold (project_structure[], tech_stack, total_files, total_lines), code_snippets[] (file, language, description, code), unit_tests[] (file, framework, test_count, code), pr_summary (title, description, files_changed, additions, deletions, reviewers[], labels[]), static_analysis (tool, quality_gate, metrics, issues[]). Use NestJS + Prisma + TypeScript.`;

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': config.anthropicApiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: modelId,
      max_tokens: 4000,
      system: 'You are an expert software engineer. Return valid JSON only.',
      messages: [{ role: 'user', content: prompt }]
    })
  });

  const payload = await response.json();
  if (!response.ok) throw new Error(payload?.error?.message || `Anthropic call failed: ${response.status}`);
  return extractJSON(payload?.content?.[0]?.text || '');
}

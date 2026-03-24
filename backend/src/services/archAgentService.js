import { hasAnthropicKey, config } from '../config.js';
import { buildMockArchSpec } from '../data/mockArchSpecs.js';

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

export async function generateArchSpec({ storyIds, model }) {
  const stories = storyIds
    ? mockInputStories.filter((s) => storyIds.includes(s.id))
    : mockInputStories;

  if (!stories.length) throw new Error('No stories selected.');

  if (!hasAnthropicKey()) {
    return { source: 'mock', stories, spec: buildMockArchSpec(stories) };
  }

  try {
    const generated = await callAnthropic(stories, model);
    return { source: 'llm', stories, spec: generated };
  } catch {
    return { source: 'mock', stories, spec: buildMockArchSpec(stories) };
  }
}

async function callAnthropic(stories, modelName) {
  const modelId = modelName || config.defaultModel;
  const storySummary = stories.map((s) => `- ${s.id}: ${s.title} (${s.story_points} pts, ${s.priority})`).join('\n');

  const prompt = `You are a principal software architect for a large telecom engineering org (800+ engineers). Generate architecture specs for these user stories:

${storySummary}

Return ONLY valid JSON with: hld (title, overview, architecture_style, components[], integration_patterns[], nfrs[]), lld (modules[] with endpoints and database_entities), adrs[], openapi_snippet (YAML string), diagrams (system_context and sequence as Mermaid code strings). Telecom/5G domain specificity required.`;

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
      system: 'You are an expert software architect. Return valid JSON only.',
      messages: [{ role: 'user', content: prompt }]
    })
  });

  const payload = await response.json();
  if (!response.ok) throw new Error(payload?.error?.message || `Anthropic call failed: ${response.status}`);
  return extractJSON(payload?.content?.[0]?.text || '');
}

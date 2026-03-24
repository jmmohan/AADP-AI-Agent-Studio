import { config } from '../config.js';

function extractJSON(text) {
  try {
    return JSON.parse(text);
  } catch {
    const fenced = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    if (fenced?.[1]) {
      return JSON.parse(fenced[1]);
    }
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start >= 0 && end > start) {
      return JSON.parse(text.slice(start, end + 1));
    }
    throw new Error('Could not parse valid JSON response from model.');
  }
}

export async function generateReportFromAnthropic(epic, modelName) {
  const model = modelName || config.defaultModel;
  const prompt = `You are a senior SAFe Product Owner for a large telecom engineering organisation (800+ engineers). Generate a detailed product backlog breakdown.

Epic Key: ${epic.key}
Epic Summary: ${epic.summary}
Epic Description: ${epic.description}

Return ONLY valid JSON with this exact schema:
{
  "user_stories": [
    {
      "id": "US-001",
      "title": "Concise story title",
      "as_a": "specific role",
      "i_want": "specific capability",
      "so_that": "measurable business benefit",
      "story_points": 5,
      "priority": "High",
      "sprint": 1,
      "acceptance_criteria": [
        "Given [context] When [action] Then [expected outcome]"
      ]
    }
  ],
  "estimates": {
    "total_story_points": 42,
    "sprints": 4,
    "duration_weeks": 8,
    "team_size": 6,
    "confidence": "Medium-High"
  },
  "project_plan": {
    "sprints": [
      {
        "number": 1,
        "name": "Foundation",
        "goal": "Sprint goal",
        "story_ids": ["US-001"]
      }
    ]
  },
  "risks": [
    {
      "title": "Risk title",
      "likelihood": "High",
      "impact": "Medium",
      "mitigation": "Mitigation action"
    }
  ]
}

Generate exactly 6 user stories across 4 sprints and keep telecom domain specificity.`;

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': config.anthropicApiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model,
      max_tokens: 4000,
      system:
        'You are an expert SAFe Product Owner. Always return valid JSON only with no markdown fences.',
      messages: [{ role: 'user', content: prompt }]
    })
  });

  const payload = await response.json();
  if (!response.ok) {
    const message = payload?.error?.message || `Anthropic call failed with status ${response.status}`;
    throw new Error(message);
  }

  const text = payload?.content?.[0]?.text || '';
  return extractJSON(text);
}

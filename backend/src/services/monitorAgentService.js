import { hasAnthropicKey, config } from '../config.js';
import { buildMockTriageReport } from '../data/mockMonitoring.js';

const mockServices = [
  { id: 'SVC-001', name: 'slice-provisioning-service', status: 'Degraded', uptime: '99.2%', region: 'us-east-1' },
  { id: 'SVC-002', name: 'tenant-auth-gateway', status: 'Healthy', uptime: '99.99%', region: 'us-east-1' },
  { id: 'SVC-003', name: 'sla-monitoring-service', status: 'Healthy', uptime: '99.95%', region: 'us-east-1' },
  { id: 'SVC-004', name: 'event-bus-broker', status: 'Warning', uptime: '99.8%', region: 'us-east-1' },
  { id: 'SVC-005', name: 'billing-metering-service', status: 'Healthy', uptime: '99.97%', region: 'us-east-1' },
  { id: 'SVC-006', name: 'postgres-primary', status: 'Degraded', uptime: '99.5%', region: 'us-east-1' }
];

export function listServices() {
  return mockServices;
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

export async function generateTriageReport({ serviceIds, model }) {
  const services = serviceIds
    ? mockServices.filter((s) => serviceIds.includes(s.id))
    : mockServices;

  if (!services.length) throw new Error('No services selected.');

  if (!hasAnthropicKey()) {
    return { source: 'mock', services, triage: buildMockTriageReport(services) };
  }

  try {
    const generated = await callAnthropic(services, model);
    return { source: 'llm', services, triage: generated };
  } catch {
    return { source: 'mock', services, triage: buildMockTriageReport(services) };
  }
}

async function callAnthropic(services, modelName) {
  const modelId = modelName || config.defaultModel;
  const serviceSummary = services.map((s) => `- ${s.id}: ${s.name} (${s.status}, uptime: ${s.uptime})`).join('\n');

  const prompt = `You are a Senior SRE for a large telecom org. Analyse these services and generate an incident triage report:

${serviceSummary}

Return ONLY valid JSON with: anomalies[], traces[], rca (probable_cause, confidence, evidence[], affected_services[], blast_radius, timeline[]), correlations[], recommendations[] (with code_suggestion), jira_defects[], summary.`;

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
      system: 'You are an expert SRE engineer. Return valid JSON only.',
      messages: [{ role: 'user', content: prompt }]
    })
  });

  const payload = await response.json();
  if (!response.ok) throw new Error(payload?.error?.message || `Anthropic call failed: ${response.status}`);
  return extractJSON(payload?.content?.[0]?.text || '');
}

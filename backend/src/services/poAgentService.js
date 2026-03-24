import { hasAnthropicKey } from '../config.js';
import { mockEpics } from '../data/mockEpics.js';
import { buildMockReport } from '../data/mockReports.js';
import { generateReportFromAnthropic } from './llmService.js';

export function validateConnectionPayload(payload) {
  const { url, project, email, token } = payload || {};
  if (!url || !project || !email || !token) {
    return { valid: false, message: 'All connection fields are required.' };
  }

  const isUrlValid = /^https?:\/\//i.test(url);
  if (!isUrlValid) {
    return { valid: false, message: 'Jira URL must start with http:// or https://.' };
  }

  return { valid: true };
}

export function listEpics() {
  return mockEpics;
}

export function getEpicByKey(epicKey) {
  return mockEpics.find((epic) => epic.key === epicKey) || null;
}

export async function generateReport({ epicKey, model }) {
  const epic = getEpicByKey(epicKey);
  if (!epic) {
    throw new Error('Selected epic was not found.');
  }

  if (!hasAnthropicKey()) {
    return {
      source: 'mock',
      epic,
      report: buildMockReport(epic)
    };
  }

  try {
    const generated = await generateReportFromAnthropic(epic, model);
    return {
      source: 'llm',
      epic,
      report: generated
    };
  } catch {
    return {
      source: 'mock',
      epic,
      report: buildMockReport(epic)
    };
  }
}

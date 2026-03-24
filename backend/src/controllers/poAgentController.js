import {
  generateReport,
  listEpics,
  validateConnectionPayload
} from '../services/poAgentService.js';
import { toMarkdown } from '../utils/markdownExporter.js';

export function healthCheck(req, res) {
  res.json({
    status: 'ok',
    service: 'aadp-po-agent-api'
  });
}

export function connect(req, res) {
  const validation = validateConnectionPayload(req.body);
  if (!validation.valid) {
    return res.status(400).json({ message: validation.message });
  }

  const epics = listEpics();
  return res.json({
    connected: true,
    epicsCount: epics.length,
    mode: 'poc'
  });
}

export function getEpics(req, res) {
  res.json({
    items: listEpics()
  });
}

export async function generate(req, res, next) {
  try {
    const { epicKey, model } = req.body || {};
    if (!epicKey) {
      return res.status(400).json({ message: 'epicKey is required.' });
    }

    const result = await generateReport({ epicKey, model });
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export function exportMarkdown(req, res) {
  const { epic, report } = req.body || {};
  if (!epic || !report) {
    return res.status(400).json({ message: 'epic and report are required.' });
  }

  const markdown = toMarkdown(epic, report);
  return res.json({ markdown });
}

// ============================================================
//  AADP Platform — Main Application
// ============================================================

// -------------------- State --------------------
const state = {
  activeAgent: null,
  currentStep: 1,
  po: { jiraConfig: null, epics: [], selectedEpic: null, reportData: null, reportSource: 'mock' },
  arch: { stories: [], selectedIds: [], reportData: null, reportSource: 'mock' },
  test: { stories: [], selectedIds: [], reportData: null, reportSource: 'mock' },
  code: { stories: [], selectedIds: [], reportData: null, reportSource: 'mock' },
  deploy: { artifacts: [], selectedIds: [], reportData: null, reportSource: 'mock' },
  monitor: { services: [], selectedIds: [], reportData: null, reportSource: 'mock' }
};

const THEME_STORAGE_KEY = 'aadp-theme';
const agentIds = ['po', 'arch', 'test', 'code', 'deploy', 'monitor'];

// -------------------- Agent Configurations --------------------
const agentConfigs = {
  po: {
    name: 'Product Owner Agent',
    steps: [
      { label: 'Connect', title: 'Configure Jira Connection' },
      { label: 'Select Epic', title: 'Browse & Select Epic' },
      { label: 'Generate', title: 'Generating Stories…' },
      { label: 'Report', title: 'Story Report' }
    ],
    genSteps: [
      { label: 'Reading epic context from Jira', sub: 'Fetching description, comments, linked issues' },
      { label: 'Analysing scope & complexity', sub: 'Identifying domains, dependencies, constraints' },
      { label: 'Decomposing into user stories', sub: 'INVEST criteria · SAFe alignment · narrative structure' },
      { label: 'Estimating story points', sub: 'Fibonacci sequence · historical velocity reference' },
      { label: 'Generating acceptance criteria', sub: 'Gherkin format · Given / When / Then' },
      { label: 'Building sprint plan & risk register', sub: 'Critical path analysis · likelihood/impact matrix' },
      { label: 'Syncing artifacts back to Jira', sub: 'Creating child issues · updating epic fields' }
    ]
  },
  arch: {
    name: 'Arch & Tech Spec Agent',
    steps: [
      { label: 'Select Stories', title: 'Select User Stories' },
      { label: 'Generate', title: 'Generating Architecture…' },
      { label: 'Report', title: 'Architecture Specification' }
    ],
    genSteps: [
      { label: 'Analysing story scope & dependencies', sub: 'Mapping domains, integrations, NFRs' },
      { label: 'Designing high-level architecture', sub: 'Component identification · technology selection' },
      { label: 'Detailing low-level module design', sub: 'Class design · endpoint mapping · data models' },
      { label: 'Drafting architecture decision records', sub: 'ADR format · trade-off analysis · rationale' },
      { label: 'Generating OpenAPI contracts', sub: 'REST endpoints · request/response schemas' },
      { label: 'Rendering architecture diagrams', sub: 'System context · sequence flows · Mermaid syntax' }
    ]
  },
  test: {
    name: 'Test Planning Agent',
    steps: [
      { label: 'Select Stories', title: 'Select Stories to Test' },
      { label: 'Generate', title: 'Generating Test Plan…' },
      { label: 'Report', title: 'Test Plan Report' }
    ],
    genSteps: [
      { label: 'Analysing acceptance criteria', sub: 'Extracting testable conditions from each story' },
      { label: 'Designing test strategy', sub: 'Risk-based approach · test levels · tool selection' },
      { label: 'Generating test suites & cases', sub: 'Unit · integration · E2E · performance · security' },
      { label: 'Writing BDD scenarios', sub: 'Gherkin format · Given / When / Then' },
      { label: 'Scaffolding automation scripts', sub: 'Playwright · Pytest · Jest test code' },
      { label: 'Calculating coverage metrics', sub: 'Coverage targets · execution time estimates' }
    ]
  },
  code: {
    name: 'Code Generation Agent',
    steps: [
      { label: 'Select Stories', title: 'Select Stories to Implement' },
      { label: 'Generate', title: 'Generating Code…' },
      { label: 'Report', title: 'Code Generation Report' }
    ],
    genSteps: [
      { label: 'Analysing story requirements', sub: 'Extracting interfaces, contracts, data models' },
      { label: 'Scaffolding project structure', sub: 'NestJS modules · Prisma schema · config files' },
      { label: 'Generating service implementations', sub: 'Business logic · error handling · validation' },
      { label: 'Writing unit test suites', sub: 'Jest specs · mocks · coverage targets' },
      { label: 'Running static analysis', sub: 'SonarQube scan · code smells · vulnerability check' },
      { label: 'Preparing pull request', sub: 'PR description · reviewers · labels · diff summary' }
    ]
  },
  deploy: {
    name: 'Deployment Agent',
    steps: [
      { label: 'Select Artifacts', title: 'Select Build Artifacts' },
      { label: 'Deploy', title: 'Deploying to QA…' },
      { label: 'Report', title: 'Deployment Report' }
    ],
    genSteps: [
      { label: 'Validating build artifacts', sub: 'Container images · Helm charts · checksums' },
      { label: 'Configuring CI/CD pipeline', sub: 'GitHub Actions · environment variables · secrets' },
      { label: 'Running build & test stages', sub: 'npm build · Jest coverage · Trivy security scan' },
      { label: 'Deploying to QA environment', sub: 'Helm upgrade · K8s rollout · health checks' },
      { label: 'Executing smoke & regression tests', sub: 'Playwright suite · API validation · 98 test cases' },
      { label: 'Generating deployment report', sub: 'Test results · performance metrics · rollback plan' }
    ]
  },
  monitor: {
    name: 'Monitoring & Triage Agent',
    steps: [
      { label: 'Select Services', title: 'Select Services to Analyse' },
      { label: 'Analyse', title: 'Analysing Anomalies…' },
      { label: 'Report', title: 'Incident Triage Report' }
    ],
    genSteps: [
      { label: 'Collecting telemetry signals', sub: 'Metrics · logs · traces from Datadog, ELK, Jaeger' },
      { label: 'Detecting anomalies', sub: 'Statistical analysis · threshold breaches · pattern matching' },
      { label: 'Correlating across sources', sub: 'Cross-referencing metrics, logs, and distributed traces' },
      { label: 'Performing root cause analysis', sub: 'Causal chain analysis · blast radius assessment' },
      { label: 'Generating fix recommendations', sub: 'Config changes · code fixes · scaling suggestions' },
      { label: 'Creating Jira defects', sub: 'Auto-filing tickets · severity assignment · triage notes' }
    ]
  }
};

// -------------------- API Helpers --------------------
async function parseResponse(response) {
  const json = await response.json();
  if (!response.ok) throw new Error(json.message || 'Request failed.');
  return json;
}

async function apiGet(path) {
  const response = await fetch(path);
  return parseResponse(response);
}

async function apiPost(path, body) {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return parseResponse(response);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// -------------------- Theme --------------------
function applyTheme(theme) {
  const isLight = theme === 'light';
  document.body.classList.toggle('light-theme', isLight);
  const toggle = document.getElementById('theme-toggle');
  if (toggle) toggle.textContent = isLight ? '🌙 Dark' : '☀ Light';
}

function initializeTheme() {
  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  applyTheme(stored === 'light' ? 'light' : 'dark');
}

function toggleTheme() {
  const nextTheme = document.body.classList.contains('light-theme') ? 'dark' : 'light';
  localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  applyTheme(nextTheme);
}

// -------------------- Panel Management --------------------
function selectAgent(index) {
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach((link, i) => link.classList.toggle('active', i === index));
  openPanel(agentIds[index]);
}

function openPanel(agentId) {
  state.activeAgent = agentId;
  const agent = agentConfigs[agentId];

  document.getElementById('panel-eyebrow').textContent = agent.name;

  const stepBar = document.getElementById('step-bar');
  stepBar.innerHTML = agent.steps
    .map(
      (step, i) =>
        `<div class="stp ${i === 0 ? 'active' : 'pending'}" id="stp${i + 1}"><div class="stp-dot">${i + 1}</div><span class="stp-label">${step.label}</span></div>${i < agent.steps.length - 1 ? '<div class="stp-line"></div>' : ''}`
    )
    .join('');

  document.getElementById('overlay').classList.add('open');
  setTimeout(() => goToStep(1), 50);
}

function closePanel() {
  document.getElementById('overlay').classList.remove('open');
  setTimeout(() => {
    state.currentStep = 1;
    if (state.activeAgent && state[state.activeAgent]) {
      const s = state[state.activeAgent];
      s.reportData = null;
      if (s.selectedIds) s.selectedIds = [];
      if (s.selectedEpic !== undefined) s.selectedEpic = null;
    }
  }, 350);
}

function setStepState(id, stepState) {
  const el = document.getElementById(`stp${id}`);
  if (!el) return;
  el.className = `stp ${stepState}`;
  el.querySelector('.stp-dot').textContent = stepState === 'done' ? '✓' : String(id);
}

function goToStep(nextStep) {
  const agent = agentConfigs[state.activeAgent];
  state.currentStep = nextStep;
  for (let i = 1; i <= agent.steps.length; i++) {
    if (i < nextStep) setStepState(i, 'done');
    else if (i === nextStep) setStepState(i, 'active');
    else setStepState(i, 'pending');
  }
  document.getElementById('panel-title').textContent = agent.steps[nextStep - 1].title;

  const renderers = {
    po: [renderPoStep1, renderPoStep2, renderPoStep3, renderPoStep4],
    arch: [renderArchStep1, renderArchStep2, renderArchStep3],
    test: [renderTestStep1, renderTestStep2, renderTestStep3],
    code: [renderCodeStep1, renderCodeStep2, renderCodeStep3],
    deploy: [renderDeployStep1, renderDeployStep2, renderDeployStep3],
    monitor: [renderMonitorStep1, renderMonitorStep2, renderMonitorStep3]
  };
  renderers[state.activeAgent][nextStep - 1]();
}

// -------------------- Shared Generation --------------------
function renderProgressList(agentId, headerHtml) {
  const genSteps = agentConfigs[agentId].genSteps;
  const html = genSteps
    .map(
      (step, i) =>
        `<div class="prog-item ${i === 0 ? 'running' : 'pending'}" id="pg${i}"><div class="prog-dot">${i === 0 ? '' : i + 1}</div><div><div class="prog-label">${step.label}</div><div class="prog-sublabel">${step.sub}</div></div></div>`
    )
    .join('');

  document.getElementById('panel-body').innerHTML = `<div class="fadein">${headerHtml}<div class="prog-list">${html}</div><div id="gen-error"></div></div>`;
  document.getElementById('panel-ftr').innerHTML =
    '<span style="font-family:var(--mono);font-size:10px;color:var(--text3)">AI generation in progress…</span><span style="font-family:var(--mono);font-size:10px;color:var(--text3)">Please wait</span>';
}

async function runGenAnimation(agentId, apiCall, onSuccess) {
  const genSteps = agentConfigs[agentId].genSteps;
  const delays = genSteps.map(() => 600 + Math.random() * 500);

  const setProgress = (i, s) => {
    const row = document.getElementById(`pg${i}`);
    if (!row) return;
    row.className = `prog-item ${s}`;
    row.querySelector('.prog-dot').textContent = s === 'done' ? '✓' : s === 'running' ? '' : String(i + 1);
  };

  const animate = async () => {
    for (let i = 0; i < genSteps.length; i++) {
      setProgress(i, 'running');
      if (i > 0) setProgress(i - 1, 'done');
      await sleep(delays[i]);
    }
  };

  try {
    const [_, result] = await Promise.all([animate(), apiCall()]);
    for (let i = 0; i < genSteps.length; i++) setProgress(i, 'done');
    onSuccess(result);
    await sleep(300);
    goToStep(agentConfigs[agentId].steps.length);
  } catch (error) {
    document.getElementById('gen-error').innerHTML = `<div class="error-box">⚠ ${error.message}</div>`;
    document.getElementById('panel-ftr').innerHTML = `<button class="btn btn-ghost" onclick="goToStep(1)">← Back</button><button class="btn btn-primary" onclick="goToStep(${state.currentStep})">Retry →</button>`;
  }
}

// -------------------- Shared Selection Helpers --------------------
function toggleItemSelection(agentId, id) {
  const s = state[agentId];
  const idx = s.selectedIds.indexOf(id);
  if (idx >= 0) s.selectedIds.splice(idx, 1);
  else s.selectedIds.push(id);
  updateSelectionUI(agentId, id);
}

function updateSelectionUI(agentId, id) {
  const s = state[agentId];
  const el = document.getElementById(`${agentId}-${id}`);
  const chk = document.getElementById(`${agentId}-chk-${id}`);
  if (!el) return;
  const selected = s.selectedIds.includes(id);
  el.classList.toggle('sel', selected);
  if (chk) {
    chk.innerHTML = selected
      ? '<svg width="10" height="10" viewBox="0 0 10 10"><path d="M1.5 5L4 7.5L8.5 2.5" stroke="#090B0F" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      : '';
  }
  const btn = document.getElementById('gen-btn');
  if (btn) btn.disabled = s.selectedIds.length === 0;
}

function selectAllItems(agentId) {
  const s = state[agentId];
  const items = s.stories || s.artifacts || s.services || [];
  const allIds = items.map((item) => item.id);
  const allSelected = allIds.every((id) => s.selectedIds.includes(id));
  s.selectedIds = allSelected ? [] : [...allIds];
  allIds.forEach((id) => updateSelectionUI(agentId, id));
}

function escapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ============================================================
//  PO AGENT
// ============================================================
function renderPoStep1() {
  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="info-box"><strong>Platform Mode:</strong> credentials are validated through backend APIs. Epics run from mock Jira source for PoC, with optional Anthropic generation when server key is configured.</div>
      <div class="frow">
        <div class="fgrp"><label class="flabel">Jira Instance URL</label><input class="finput" id="jira-url" placeholder="https://yourorg.atlassian.net" value="https://telecom-eng.atlassian.net"></div>
        <div class="fgrp"><label class="flabel">Project Key</label><input class="finput" id="jira-project" placeholder="PLAT" value="PLAT"></div>
      </div>
      <div class="fgrp"><label class="flabel">Email</label><input class="finput" id="jira-email" placeholder="you@company.com" value="murali.josyula@intl.att.com"></div>
      <div class="fgrp"><label class="flabel">API Token</label><input class="finput" id="jira-token" type="password" placeholder="••••••••••••••••" value="ATATT3xFfGF0mock_token_poc"></div>
      <div class="fgrp"><label class="flabel">AI Model</label>
        <select class="finput" id="ai-model">
          <option value="claude-sonnet-4-20250514">Claude Sonnet 4 (Recommended)</option>
          <option value="claude-3-5-sonnet-20241022">Claude 3.5 Sonnet</option>
        </select>
      </div>
      <div id="connect-status"></div>
    </div>`;
  document.getElementById('panel-ftr').innerHTML = `
    <span style="font-family:var(--mono);font-size:10px;color:var(--text3)">Node.js API · Service Layer · Adapter Ready</span>
    <button class="btn btn-primary" onclick="handleConnect()">Connect to Jira →</button>`;
}

async function handleConnect() {
  const payload = {
    url: document.getElementById('jira-url').value.trim(),
    project: document.getElementById('jira-project').value.trim(),
    email: document.getElementById('jira-email').value.trim(),
    token: document.getElementById('jira-token').value.trim(),
    model: document.getElementById('ai-model').value
  };
  if (!payload.url || !payload.project || !payload.email || !payload.token) {
    document.getElementById('connect-status').innerHTML = '<div class="error-box">⚠ Please fill in all fields.</div>';
    return;
  }
  state.po.jiraConfig = payload;
  document.getElementById('connect-status').innerHTML = '<div class="info-box">🔄 Validating connection and loading epics…</div>';
  const btn = document.querySelector('#panel-ftr .btn-primary');
  btn.disabled = true;
  try {
    const conn = await apiPost('/api/po-agent/connect', payload);
    const epics = await apiGet('/api/po-agent/epics');
    state.po.epics = epics.items || [];
    document.getElementById('connect-status').innerHTML = `<div class="success-box">✓ Connected — found <strong>${conn.epicsCount}</strong> epics in project ${payload.project}</div>`;
    btn.disabled = false;
    btn.textContent = 'Browse Epics →';
    btn.onclick = () => goToStep(2);
  } catch (error) {
    btn.disabled = false;
    document.getElementById('connect-status').innerHTML = `<div class="error-box">⚠ ${error.message}</div>`;
  }
}

function renderPoStep2() {
  const priorityClass = { Critical: 'p-critical', High: 'p-high', Medium: 'p-medium', Low: 'p-low' };
  const epicHtml = state.po.epics
    .map(
      (epic) => `
      <div class="epic-item" id="epic-${epic.key}" onclick="selectEpic('${epic.key}')">
        <div class="epic-chk" id="chk-${epic.key}"></div>
        <div style="flex:1">
          <div class="epic-key">${epic.key}</div>
          <div class="epic-summary">${epic.summary}</div>
          <div class="epic-desc">${epic.description}</div>
          <div class="epic-meta"><span class="epill ${priorityClass[epic.priority] || 'p-medium'}">${epic.priority}</span><span class="status-pill">${epic.status}</span></div>
        </div>
      </div>`
    )
    .join('');
  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="success-box">✓ Connected to ${state.po.jiraConfig.url} · Project: ${state.po.jiraConfig.project}</div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
        <span style="font-family:var(--mono);font-size:10px;color:var(--text3)">${state.po.epics.length} EPICS FOUND</span>
        <span style="font-family:var(--mono);font-size:10px;color:var(--text3)">Select one to generate</span>
      </div>
      ${epicHtml}
    </div>`;
  document.getElementById('panel-ftr').innerHTML = `<button class="btn btn-ghost" onclick="goToStep(1)">← Back</button><button class="btn btn-primary" id="gen-btn" disabled onclick="goToStep(3)">Generate Stories →</button>`;
}

function selectEpic(key) {
  state.po.epics.forEach((epic) => {
    document.getElementById(`epic-${epic.key}`)?.classList.remove('sel');
    const chk = document.getElementById(`chk-${epic.key}`);
    if (chk) chk.innerHTML = '';
  });
  document.getElementById(`epic-${key}`)?.classList.add('sel');
  const sel = document.getElementById(`chk-${key}`);
  if (sel)
    sel.innerHTML =
      '<svg width="10" height="10" viewBox="0 0 10 10"><path d="M1.5 5L4 7.5L8.5 2.5" stroke="#090B0F" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  state.po.selectedEpic = state.po.epics.find((e) => e.key === key) || null;
  const btn = document.getElementById('gen-btn');
  if (btn) btn.disabled = !state.po.selectedEpic;
}

function renderPoStep3() {
  const headerHtml = `<div style="background:var(--bg2);border:1px solid rgba(0,217,166,0.2);border-radius:8px;padding:11px 13px;margin-bottom:18px;"><div class="epic-key">${state.po.selectedEpic.key}</div><div class="epic-summary">${state.po.selectedEpic.summary}</div></div>`;
  renderProgressList('po', headerHtml);
  runGenAnimation(
    'po',
    () => apiPost('/api/po-agent/generate', { epicKey: state.po.selectedEpic.key, model: state.po.jiraConfig?.model }),
    (result) => {
      state.po.reportData = result.report;
      state.po.reportSource = result.source;
    }
  );
}

function renderPoStep4() {
  const report = state.po.reportData;
  const estimates = report.estimates || {};
  const stories = report.user_stories || [];
  const sprints = report.project_plan?.sprints || [];
  const risks = report.risks || [];

  const storiesHtml = stories
    .map((story) => {
      const acHtml = (story.acceptance_criteria || [])
        .map((c) => {
          const h = c
            .replace(/^Given /i, '<span class="kw">Given</span> ')
            .replace(/ When /gi, ' <span class="kw">When</span> ')
            .replace(/ Then /gi, ' <span class="kw">Then</span> ');
          return `<div class="ac-item">${h}</div>`;
        })
        .join('');
      return `<div class="story-card"><div class="story-top"><div><div class="story-id">${story.id}</div><div class="story-title">${story.title}</div></div><div style="display:flex;gap:5px;flex-shrink:0;"><span class="sp-badge">${story.story_points} pts</span></div></div><div class="story-narrative">As a <strong>${story.as_a}</strong>, I want ${story.i_want}, so that ${story.so_that}.</div><div class="story-toggle" onclick="toggleAC(this)">▼ Acceptance Criteria (${(story.acceptance_criteria || []).length})</div><div class="ac-list">${acHtml}</div></div>`;
    })
    .join('');

  const sprintsHtml = sprints
    .map(
      (s) =>
        `<div class="sprint-row"><span class="sprint-num">Sprint ${s.number}</span><div><div class="sprint-goal">${s.goal}</div><div class="sprint-stories">${(s.story_ids || []).join(' · ')}</div></div></div>`
    )
    .join('');

  const risksHtml = risks
    .map(
      (r) =>
        `<div class="risk-row"><div class="risk-bar ${r.likelihood}"></div><div><div class="risk-pills"><span class="risk-pill">Likelihood: ${r.likelihood}</span><span class="risk-pill">Impact: ${r.impact}</span></div><div class="risk-title">${r.title}</div><div class="risk-mit">↳ ${r.mitigation}</div></div></div>`
    )
    .join('');

  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="jira-banner">✓ Generation complete (${state.po.reportSource === 'llm' ? 'LLM' : 'Mock'}) — ${stories.length} child issues prepared under ${state.po.selectedEpic.key}</div>
      <div class="report-sec"><div class="report-sec-hdr">Summary</div>
        <div class="stats-grid">
          <div class="stat-card"><div class="stat-val">${estimates.total_story_points || '—'}</div><div class="stat-lbl">Story Points</div></div>
          <div class="stat-card"><div class="stat-val">${estimates.sprints || '—'}</div><div class="stat-lbl">Sprints</div></div>
          <div class="stat-card"><div class="stat-val">${estimates.duration_weeks || '—'}w</div><div class="stat-lbl">Duration</div></div>
          <div class="stat-card"><div class="stat-val">${stories.length}</div><div class="stat-lbl">Stories</div></div>
        </div>
      </div>
      <div class="report-sec"><div class="report-sec-hdr">User Stories (${stories.length})</div>${storiesHtml}</div>
      <div class="report-sec"><div class="report-sec-hdr">Sprint Plan</div><div class="sprint-rows">${sprintsHtml || '<div style="padding:14px;color:var(--text3);font-size:12px;">No sprint data.</div>'}</div></div>
      <div class="report-sec"><div class="report-sec-hdr">Risk Register (${risks.length})</div>${risksHtml || '<div style="color:var(--text3);font-size:12px;">No risks identified.</div>'}</div>
      <div class="report-sec"><div class="report-sec-hdr">Export & Share</div>
        <div class="report-actions">
          <button class="btn-exp primary" onclick="exportPDF()">⬇ Export PDF Report</button>
          <button class="btn-exp" onclick="copyPoMarkdown()">📋 Copy as Markdown</button>
          <button class="btn-exp" onclick="alert('Jira issue created (simulated in PoC)')">🔗 Publish to Jira</button>
          <button class="btn-exp" onclick="alert('Email sent to stakeholders (simulated in PoC)')">✉ Email to Stakeholders</button>
        </div>
      </div>
    </div>`;
  document.getElementById('panel-ftr').innerHTML = '<button class="btn btn-ghost" onclick="goToStep(2)">← Select another epic</button><button class="btn btn-primary" onclick="closePanel()">Done ✓</button>';
}

function toggleAC(button) {
  const list = button.nextElementSibling;
  const visible = list.style.display !== 'none';
  list.style.display = visible ? 'none' : 'flex';
  button.textContent = `${visible ? '▶' : '▼'}${button.textContent.slice(1)}`;
}

function exportPDF() {
  window.print();
}

async function copyPoMarkdown() {
  try {
    const result = await apiPost('/api/po-agent/export/markdown', { epic: state.po.selectedEpic, report: state.po.reportData });
    await navigator.clipboard.writeText(result.markdown);
    alert('Markdown copied to clipboard.');
  } catch (error) {
    alert(`Copy failed: ${error.message}`);
  }
}

// ============================================================
//  ARCH & TECH SPEC AGENT
// ============================================================
async function renderArchStep1() {
  document.getElementById('panel-body').innerHTML = '<div class="fadein"><div class="info-box">Loading user stories…</div></div>';
  document.getElementById('panel-ftr').innerHTML = '';
  try {
    const result = await apiGet('/api/arch-agent/stories');
    state.arch.stories = result.items || [];
  } catch {
    state.arch.stories = [];
  }
  state.arch.selectedIds = [];
  const html = state.arch.stories
    .map(
      (s) =>
        `<div class="epic-item" id="arch-${s.id}" onclick="toggleItemSelection('arch','${s.id}')"><div class="epic-chk" id="arch-chk-${s.id}"></div><div style="flex:1"><div class="epic-key">${s.id}</div><div class="epic-summary">${s.title}</div><div class="epic-meta"><span class="sp-badge">${s.story_points} pts</span><span class="epill ${s.priority === 'High' ? 'p-high' : 'p-medium'}">${s.priority}</span></div></div></div>`
    )
    .join('');
  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="info-box">Select user stories from PO Agent output to generate architecture specs — HLD, LLD, ADRs, OpenAPI contracts, and Mermaid diagrams.</div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;"><span style="font-family:var(--mono);font-size:10px;color:var(--text3)">${state.arch.stories.length} STORIES</span><button class="btn-exp" onclick="selectAllItems('arch')" style="padding:4px 10px;font-size:10px;">Select All</button></div>
      ${html}
    </div>`;
  document.getElementById('panel-ftr').innerHTML = `<span style="font-family:var(--mono);font-size:10px;color:var(--text3)">HLD · LLD · ADR · OpenAPI · Mermaid</span><button class="btn btn-primary" id="gen-btn" disabled onclick="goToStep(2)">Generate Architecture →</button>`;
}

function renderArchStep2() {
  const ids = state.arch.selectedIds;
  renderProgressList('arch', `<div style="background:var(--bg2);border:1px solid rgba(0,217,166,0.2);border-radius:8px;padding:11px 13px;margin-bottom:18px;"><div class="epic-key">${ids.length} stories selected</div><div class="epic-summary">${ids.join(' · ')}</div></div>`);
  runGenAnimation(
    'arch',
    () => apiPost('/api/arch-agent/generate', { storyIds: ids }),
    (result) => {
      state.arch.reportData = result.spec;
      state.arch.reportSource = result.source;
    }
  );
}

function renderArchStep3() {
  const data = state.arch.reportData;
  if (!data) return;
  const hld = data.hld || {};
  const lld = data.lld || {};
  const adrs = data.adrs || [];
  const diagrams = data.diagrams || {};

  const componentsHtml = (hld.components || [])
    .map(
      (c) =>
        `<div class="story-card"><div class="story-top"><div><div class="story-id">${c.type.toUpperCase()}</div><div class="story-title">${c.name}</div></div></div><div class="story-narrative">${c.responsibility}</div><div class="epic-meta">${(c.tech_stack || []).map((t) => `<span class="card-tag">${t}</span>`).join('')}</div></div>`
    )
    .join('');

  const nfrsHtml = (hld.nfrs || [])
    .map(
      (n) =>
        `<div class="sprint-row"><span class="sprint-num" style="min-width:90px;">${n.category}</span><div><div class="sprint-goal">${n.requirement}</div><div class="sprint-stories">Target: ${n.target}</div></div></div>`
    )
    .join('');

  const modulesHtml = (lld.modules || [])
    .map((m) => {
      const endpoints = (m.endpoints || []).map((e) => `<div class="ac-item"><span class="kw">${e.method}</span> ${e.path} — ${e.description}</div>`).join('');
      return `<div class="story-card"><div class="story-top"><div><div class="story-id">${m.component}</div><div class="story-title">${m.name}</div></div></div><div class="epic-meta" style="margin-bottom:6px">${(m.classes || []).map((c) => `<span class="card-tag">${c}</span>`).join('')}</div><div style="font-family:var(--mono);font-size:10px;color:var(--text3);margin-bottom:4px">ENDPOINTS</div><div class="ac-list" style="display:flex">${endpoints}</div><div style="font-family:var(--mono);font-size:10px;color:var(--text3);margin-top:8px">DB ENTITIES: ${(m.database_entities || []).join(', ')}</div></div>`;
    })
    .join('');

  const adrsHtml = adrs
    .map(
      (a) =>
        `<div class="story-card"><div class="story-top"><div><div class="story-id">${a.id}</div><div class="story-title">${a.title}</div></div><span class="sp-badge">${a.status}</span></div><div class="story-narrative"><strong>Context:</strong> ${a.context}</div><div class="story-narrative"><strong>Decision:</strong> ${a.decision}</div><div class="story-narrative"><strong>Consequences:</strong> ${a.consequences}</div></div>`
    )
    .join('');

  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="jira-banner">✓ Architecture generated (${state.arch.reportSource === 'llm' ? 'LLM' : 'Mock'}) — ${(hld.components || []).length} components, ${(lld.modules || []).length} modules, ${adrs.length} ADRs</div>

      <div class="report-sec"><div class="report-sec-hdr">High-Level Design</div>
        <div class="stats-grid">
          <div class="stat-card"><div class="stat-val">${(hld.components || []).length}</div><div class="stat-lbl">Components</div></div>
          <div class="stat-card"><div class="stat-val">${(lld.modules || []).length}</div><div class="stat-lbl">Modules</div></div>
          <div class="stat-card"><div class="stat-val">${adrs.length}</div><div class="stat-lbl">ADRs</div></div>
          <div class="stat-card"><div class="stat-val">${(hld.nfrs || []).length}</div><div class="stat-lbl">NFRs</div></div>
        </div>
        <div class="story-card"><div class="story-title">${hld.title || 'Architecture Overview'}</div><div class="story-narrative">${hld.overview || ''}</div><div class="epic-meta"><span class="card-tag">${hld.architecture_style || ''}</span>${(hld.integration_patterns || []).map((p) => `<span class="card-tag">${p}</span>`).join('')}</div></div>
      </div>

      <div class="report-sec"><div class="report-sec-hdr">Components (${(hld.components || []).length})</div>${componentsHtml}</div>

      <div class="report-sec"><div class="report-sec-hdr">Non-Functional Requirements</div><div class="sprint-rows">${nfrsHtml}</div></div>

      <div class="report-sec"><div class="report-sec-hdr">Low-Level Design — Modules</div>${modulesHtml}</div>

      <div class="report-sec"><div class="report-sec-hdr">Architecture Decision Records (${adrs.length})</div>${adrsHtml}</div>

      ${data.openapi_snippet ? `<div class="report-sec"><div class="report-sec-hdr">OpenAPI Contract (Snippet)</div><div class="code-block-hdr"><span>openapi.yaml</span></div><pre class="code-block">${escapeHtml(data.openapi_snippet)}</pre></div>` : ''}

      ${diagrams.system_context ? `<div class="report-sec"><div class="report-sec-hdr">System Context Diagram (Mermaid)</div><div class="code-block-hdr"><span>System Context</span></div><pre class="code-block">${escapeHtml(diagrams.system_context)}</pre></div>` : ''}

      ${diagrams.sequence ? `<div class="report-sec"><div class="report-sec-hdr">Sequence Diagram (Mermaid)</div><div class="code-block-hdr"><span>Sequence Flow</span></div><pre class="code-block">${escapeHtml(diagrams.sequence)}</pre></div>` : ''}

      <div class="report-sec"><div class="report-sec-hdr">Export & Share</div><div class="report-actions"><button class="btn-exp primary" onclick="exportPDF()">⬇ Export PDF</button><button class="btn-exp" onclick="alert('Published to Confluence (simulated)')">📄 Publish to Confluence</button><button class="btn-exp" onclick="alert('Email sent (simulated)')">✉ Email to Stakeholders</button></div></div>
    </div>`;
  document.getElementById('panel-ftr').innerHTML = '<button class="btn btn-ghost" onclick="goToStep(1)">← Select different stories</button><button class="btn btn-primary" onclick="closePanel()">Done ✓</button>';
}

// ============================================================
//  TEST PLANNING AGENT
// ============================================================
async function renderTestStep1() {
  document.getElementById('panel-body').innerHTML = '<div class="fadein"><div class="info-box">Loading stories with acceptance criteria…</div></div>';
  document.getElementById('panel-ftr').innerHTML = '';
  try {
    const result = await apiGet('/api/test-agent/stories');
    state.test.stories = result.items || [];
  } catch {
    state.test.stories = [];
  }
  state.test.selectedIds = [];
  const html = state.test.stories
    .map(
      (s) =>
        `<div class="epic-item" id="test-${s.id}" onclick="toggleItemSelection('test','${s.id}')"><div class="epic-chk" id="test-chk-${s.id}"></div><div style="flex:1"><div class="epic-key">${s.id}</div><div class="epic-summary">${s.title}</div>${s.acceptance_criteria ? `<div class="epic-desc">${(s.acceptance_criteria || []).slice(0, 1).join('')}</div>` : ''}<div class="epic-meta"><span class="sp-badge">${s.story_points} pts</span><span class="epill ${s.priority === 'High' ? 'p-high' : 'p-medium'}">${s.priority}</span></div></div></div>`
    )
    .join('');
  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="info-box">Select stories with acceptance criteria to generate a comprehensive test plan — strategy, BDD scenarios, and automation scripts.</div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;"><span style="font-family:var(--mono);font-size:10px;color:var(--text3)">${state.test.stories.length} STORIES</span><button class="btn-exp" onclick="selectAllItems('test')" style="padding:4px 10px;font-size:10px;">Select All</button></div>
      ${html}
    </div>`;
  document.getElementById('panel-ftr').innerHTML = `<span style="font-family:var(--mono);font-size:10px;color:var(--text3)">BDD · Playwright · Pytest · Jest</span><button class="btn btn-primary" id="gen-btn" disabled onclick="goToStep(2)">Generate Test Plan →</button>`;
}

function renderTestStep2() {
  const ids = state.test.selectedIds;
  renderProgressList('test', `<div style="background:var(--bg2);border:1px solid rgba(0,217,166,0.2);border-radius:8px;padding:11px 13px;margin-bottom:18px;"><div class="epic-key">${ids.length} stories selected</div><div class="epic-summary">${ids.join(' · ')}</div></div>`);
  runGenAnimation(
    'test',
    () => apiPost('/api/test-agent/generate', { storyIds: ids }),
    (result) => {
      state.test.reportData = result.plan;
      state.test.reportSource = result.source;
    }
  );
}

function renderTestStep3() {
  const data = state.test.reportData;
  if (!data) return;
  const strategy = data.strategy || {};
  const suites = data.test_suites || [];
  const bdd = data.bdd_scenarios || [];
  const snippets = data.automation_snippets || [];
  const summary = data.summary || {};

  const suitesHtml = suites
    .map((suite) => {
      const casesHtml = (suite.test_cases || [])
        .map(
          (tc) =>
            `<div class="ac-item"><span class="kw">${tc.id}</span> [${tc.priority}] ${tc.title} ${tc.automated ? '<span style="color:var(--accent)">● Auto</span>' : '<span style="color:var(--amber)">● Manual</span>'}</div>`
        )
        .join('');
      return `<div class="story-card"><div class="story-top"><div><div class="story-id">${suite.id}</div><div class="story-title">${suite.name}</div></div><span class="sp-badge">${suite.type}</span></div><div class="epic-meta" style="margin-bottom:6px"><span class="card-tag">Stories: ${(suite.story_ids || []).join(', ')}</span></div><div class="ac-list" style="display:flex">${casesHtml}</div></div>`;
    })
    .join('');

  const bddHtml = bdd
    .map((feature) => {
      const scenariosHtml = (feature.scenarios || [])
        .map(
          (sc) =>
            `<div class="ac-item" style="display:block"><div style="font-weight:500;margin-bottom:4px">${sc.name}</div><div><span class="kw">Given</span> ${sc.given}</div><div><span class="kw">When</span> ${sc.when}</div><div><span class="kw">Then</span> ${sc.then}</div><div style="margin-top:4px">${(sc.tags || []).map((t) => `<span class="card-tag">${t}</span>`).join(' ')}</div></div>`
        )
        .join('');
      return `<div class="story-card"><div class="story-top"><div><div class="story-id">${feature.story_id}</div><div class="story-title">${feature.feature}</div></div></div>${scenariosHtml}</div>`;
    })
    .join('');

  const snippetsHtml = snippets
    .map((s) => `<div class="report-sec"><div class="code-block-hdr"><span>${s.filename}</span><span>${s.framework} · ${s.language}</span></div><pre class="code-block">${escapeHtml(s.code)}</pre></div>`)
    .join('');

  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="jira-banner">✓ Test plan generated (${state.test.reportSource === 'llm' ? 'LLM' : 'Mock'}) — ${summary.total_test_cases || 0} test cases, ${summary.automated_count || 0} automated</div>

      <div class="report-sec"><div class="report-sec-hdr">Summary</div>
        <div class="stats-grid">
          <div class="stat-card"><div class="stat-val">${summary.total_test_cases || 0}</div><div class="stat-lbl">Test Cases</div></div>
          <div class="stat-card"><div class="stat-val">${summary.automated_count || 0}</div><div class="stat-lbl">Automated</div></div>
          <div class="stat-card"><div class="stat-val">${summary.manual_count || 0}</div><div class="stat-lbl">Manual</div></div>
          <div class="stat-card"><div class="stat-val">${strategy.coverage_target || '—'}</div><div class="stat-lbl">Coverage</div></div>
        </div>
      </div>

      <div class="report-sec"><div class="report-sec-hdr">Test Strategy</div>
        <div class="story-card">
          <div class="story-title">${strategy.approach || 'Risk-Based Testing'}</div>
          <div class="epic-meta" style="margin-bottom:8px">${(strategy.test_levels || []).map((l) => `<span class="card-tag">${l}</span>`).join('')}</div>
          <div class="epic-meta">${Object.entries(strategy.tools || {}).map(([k, v]) => `<span class="card-tag">${k}: ${v}</span>`).join('')}</div>
          <div style="font-family:var(--mono);font-size:10px;color:var(--text3);margin-top:8px">ENVIRONMENTS: ${(strategy.environments || []).join(' · ')}</div>
        </div>
      </div>

      <div class="report-sec"><div class="report-sec-hdr">Test Suites (${suites.length})</div>${suitesHtml}</div>

      <div class="report-sec"><div class="report-sec-hdr">BDD Scenarios (${bdd.length} features)</div>${bddHtml}</div>

      <div class="report-sec"><div class="report-sec-hdr">Automation Snippets</div>${snippetsHtml}</div>

      ${summary.risk_areas ? `<div class="report-sec"><div class="report-sec-hdr">Risk Areas</div>${(summary.risk_areas || []).map((r) => `<div class="risk-row"><div class="risk-bar Medium"></div><div><div class="risk-title">${r}</div></div></div>`).join('')}</div>` : ''}

      <div class="report-sec"><div class="report-sec-hdr">Export & Share</div><div class="report-actions"><button class="btn-exp primary" onclick="exportPDF()">⬇ Export PDF</button><button class="btn-exp" onclick="alert('Test plan published to Jira (simulated)')">🔗 Publish to Jira</button><button class="btn-exp" onclick="alert('Email sent (simulated)')">✉ Email to QA Team</button></div></div>
    </div>`;
  document.getElementById('panel-ftr').innerHTML = '<button class="btn btn-ghost" onclick="goToStep(1)">← Select different stories</button><button class="btn btn-primary" onclick="closePanel()">Done ✓</button>';
}

// ============================================================
//  CODE GENERATION AGENT
// ============================================================
async function renderCodeStep1() {
  document.getElementById('panel-body').innerHTML = '<div class="fadein"><div class="info-box">Loading stories for implementation…</div></div>';
  document.getElementById('panel-ftr').innerHTML = '';
  try {
    const result = await apiGet('/api/code-agent/stories');
    state.code.stories = result.items || [];
  } catch {
    state.code.stories = [];
  }
  state.code.selectedIds = [];
  const html = state.code.stories
    .map(
      (s) =>
        `<div class="epic-item" id="code-${s.id}" onclick="toggleItemSelection('code','${s.id}')"><div class="epic-chk" id="code-chk-${s.id}"></div><div style="flex:1"><div class="epic-key">${s.id}</div><div class="epic-summary">${s.title}</div><div class="epic-meta"><span class="sp-badge">${s.story_points} pts</span><span class="epill ${s.priority === 'High' ? 'p-high' : 'p-medium'}">${s.priority}</span></div></div></div>`
    )
    .join('');
  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="info-box">Select stories to scaffold code — generates NestJS services, Prisma models, unit tests, and opens a PR with SonarQube analysis.</div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;"><span style="font-family:var(--mono);font-size:10px;color:var(--text3)">${state.code.stories.length} STORIES</span><button class="btn-exp" onclick="selectAllItems('code')" style="padding:4px 10px;font-size:10px;">Select All</button></div>
      ${html}
    </div>`;
  document.getElementById('panel-ftr').innerHTML = `<span style="font-family:var(--mono);font-size:10px;color:var(--text3)">NestJS · Prisma · Jest · SonarQube</span><button class="btn btn-primary" id="gen-btn" disabled onclick="goToStep(2)">Generate Code →</button>`;
}

function renderCodeStep2() {
  const ids = state.code.selectedIds;
  renderProgressList('code', `<div style="background:var(--bg2);border:1px solid rgba(0,217,166,0.2);border-radius:8px;padding:11px 13px;margin-bottom:18px;"><div class="epic-key">${ids.length} stories selected</div><div class="epic-summary">${ids.join(' · ')}</div></div>`);
  runGenAnimation(
    'code',
    () => apiPost('/api/code-agent/generate', { storyIds: ids }),
    (result) => {
      state.code.reportData = result.code;
      state.code.reportSource = result.source;
    }
  );
}

function renderCodeStep3() {
  const data = state.code.reportData;
  if (!data) return;
  const scaffold = data.scaffold || {};
  const snippets = data.code_snippets || [];
  const tests = data.unit_tests || [];
  const pr = data.pr_summary || {};
  const sa = data.static_analysis || {};

  const filesHtml = (scaffold.project_structure || [])
    .map(
      (f) =>
        `<div class="file-tree-item"><span class="file-icon">${f.type === 'service' ? '⚙' : f.type === 'controller' ? '🔌' : f.type === 'model' ? '📦' : f.type === 'config' ? '⚡' : f.type === 'test' ? '🧪' : '📄'}</span><span style="flex:1">${f.path}</span><span style="color:var(--text3);font-size:10px">${f.lines} lines</span></div>`
    )
    .join('');

  const snippetsHtml = snippets
    .map((s) => `<div style="margin-bottom:12px"><div class="code-block-hdr"><span>${s.file}</span><span>${s.language}</span></div><pre class="code-block">${escapeHtml(s.code)}</pre><div style="font-size:11px;color:var(--text3);padding:4px 0">${s.description}</div></div>`)
    .join('');

  const testsHtml = tests
    .map((t) => `<div style="margin-bottom:12px"><div class="code-block-hdr"><span>${t.file}</span><span>${t.framework} · ${t.test_count} tests</span></div><pre class="code-block">${escapeHtml(t.code)}</pre></div>`)
    .join('');

  const issuesHtml = (sa.issues || [])
    .map(
      (issue) =>
        `<div class="ac-item"><span class="kw">${issue.severity}</span> ${issue.rule} — ${issue.file}: ${issue.message}</div>`
    )
    .join('');

  const metrics = sa.metrics || {};

  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="jira-banner">✓ Code generated (${state.code.reportSource === 'llm' ? 'LLM' : 'Mock'}) — ${scaffold.total_files || 0} files, ${scaffold.total_lines || 0} lines</div>

      <div class="report-sec"><div class="report-sec-hdr">Summary</div>
        <div class="stats-grid">
          <div class="stat-card"><div class="stat-val">${scaffold.total_files || 0}</div><div class="stat-lbl">Files</div></div>
          <div class="stat-card"><div class="stat-val">${scaffold.total_lines || 0}</div><div class="stat-lbl">Lines</div></div>
          <div class="stat-card"><div class="stat-val">${metrics.coverage || '—'}</div><div class="stat-lbl">Coverage</div></div>
          <div class="stat-card"><div class="stat-val">${sa.quality_gate || '—'}</div><div class="stat-lbl">Quality Gate</div></div>
        </div>
      </div>

      <div class="report-sec"><div class="report-sec-hdr">Project Structure</div>
        <div class="story-card">
          <div class="epic-meta" style="margin-bottom:10px">${Object.entries(scaffold.tech_stack || {}).map(([k, v]) => `<span class="card-tag">${k}: ${v}</span>`).join('')}</div>
          <div class="file-tree">${filesHtml}</div>
        </div>
      </div>

      <div class="report-sec"><div class="report-sec-hdr">Code Snippets (${snippets.length})</div>${snippetsHtml}</div>

      <div class="report-sec"><div class="report-sec-hdr">Unit Tests (${tests.length})</div>${testsHtml}</div>

      <div class="report-sec"><div class="report-sec-hdr">Pull Request</div>
        <div class="story-card">
          <div class="story-title">${pr.title || ''}</div>
          <div class="story-narrative">${pr.description || ''}</div>
          <div class="epic-meta"><span class="card-tag">+${pr.additions || 0} / -${pr.deletions || 0}</span><span class="card-tag">${pr.files_changed || 0} files</span>${(pr.labels || []).map((l) => `<span class="card-tag">${l}</span>`).join('')}</div>
          <div style="font-family:var(--mono);font-size:10px;color:var(--text3);margin-top:6px">REVIEWERS: ${(pr.reviewers || []).join(', ')}</div>
        </div>
      </div>

      <div class="report-sec"><div class="report-sec-hdr">Static Analysis — ${sa.tool || 'SonarQube'}</div>
        <div class="stats-grid" style="margin-bottom:10px">
          <div class="stat-card"><div class="stat-val">${metrics.bugs || 0}</div><div class="stat-lbl">Bugs</div></div>
          <div class="stat-card"><div class="stat-val">${metrics.vulnerabilities || 0}</div><div class="stat-lbl">Vulnerabilities</div></div>
          <div class="stat-card"><div class="stat-val">${metrics.code_smells || 0}</div><div class="stat-lbl">Code Smells</div></div>
          <div class="stat-card"><div class="stat-val">${metrics.duplications || '—'}</div><div class="stat-lbl">Duplications</div></div>
        </div>
        ${issuesHtml ? `<div class="ac-list" style="display:flex">${issuesHtml}</div>` : ''}
      </div>

      <div class="report-sec"><div class="report-sec-hdr">Export & Share</div><div class="report-actions"><button class="btn-exp primary" onclick="exportPDF()">⬇ Export PDF</button><button class="btn-exp" onclick="alert('PR created on GitHub (simulated)')">🔗 Create PR on GitHub</button><button class="btn-exp" onclick="alert('Email sent (simulated)')">✉ Email to Team</button></div></div>
    </div>`;
  document.getElementById('panel-ftr').innerHTML = '<button class="btn btn-ghost" onclick="goToStep(1)">← Select different stories</button><button class="btn btn-primary" onclick="closePanel()">Done ✓</button>';
}

// ============================================================
//  DEPLOYMENT AGENT
// ============================================================
async function renderDeployStep1() {
  document.getElementById('panel-body').innerHTML = '<div class="fadein"><div class="info-box">Loading build artifacts…</div></div>';
  document.getElementById('panel-ftr').innerHTML = '';
  try {
    const result = await apiGet('/api/deploy-agent/artifacts');
    state.deploy.artifacts = result.items || [];
  } catch {
    state.deploy.artifacts = [];
  }
  state.deploy.selectedIds = [];
  const html = state.deploy.artifacts
    .map(
      (a) =>
        `<div class="epic-item" id="deploy-${a.id}" onclick="toggleItemSelection('deploy','${a.id}')"><div class="epic-chk" id="deploy-chk-${a.id}"></div><div style="flex:1"><div class="epic-key">${a.id}</div><div class="epic-summary">${a.name}</div><div class="epic-desc">${a.version} · ${a.type} · ${a.size}</div><div class="epic-meta"><span class="card-tag">${a.type}</span><span class="status-pill">${a.version}</span></div></div></div>`
    )
    .join('');
  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="info-box">Select build artifacts to deploy — orchestrates CI/CD pipeline, deploys to QA, runs smoke &amp; regression tests.</div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;"><span style="font-family:var(--mono);font-size:10px;color:var(--text3)">${state.deploy.artifacts.length} ARTIFACTS</span><button class="btn-exp" onclick="selectAllItems('deploy')" style="padding:4px 10px;font-size:10px;">Select All</button></div>
      ${html}
    </div>`;
  document.getElementById('panel-ftr').innerHTML = `<span style="font-family:var(--mono);font-size:10px;color:var(--text3)">GitHub Actions · Helm · K8s · Playwright</span><button class="btn btn-primary" id="gen-btn" disabled onclick="goToStep(2)">Deploy to QA →</button>`;
}

function renderDeployStep2() {
  const ids = state.deploy.selectedIds;
  renderProgressList('deploy', `<div style="background:var(--bg2);border:1px solid rgba(0,217,166,0.2);border-radius:8px;padding:11px 13px;margin-bottom:18px;"><div class="epic-key">${ids.length} artifacts selected</div><div class="epic-summary">${ids.join(' · ')}</div></div>`);
  runGenAnimation(
    'deploy',
    () => apiPost('/api/deploy-agent/generate', { artifactIds: ids }),
    (result) => {
      state.deploy.reportData = result.deployment;
      state.deploy.reportSource = result.source;
    }
  );
}

function renderDeployStep3() {
  const data = state.deploy.reportData;
  if (!data) return;
  const pipeline = data.pipeline || {};
  const env = data.environment || {};
  const tests = data.test_results || {};
  const rollback = data.rollback_plan || {};
  const summary = data.summary || {};

  const stagesHtml = (pipeline.stages || [])
    .map(
      (stage) =>
        `<div class="sprint-row"><div class="stage-dot ${stage.status === 'Passed' ? 'passed' : 'failed'}">${stage.status === 'Passed' ? '✓' : '✗'}</div><div style="flex:1"><div class="sprint-goal">${stage.name}</div><div class="sprint-stories">${(stage.steps || []).join(' → ')}</div></div><span style="font-family:var(--mono);font-size:10px;color:var(--text3)">${stage.duration}</span></div>`
    )
    .join('');

  const failuresHtml = (tests.failures || [])
    .map(
      (f) =>
        `<div class="risk-row"><div class="risk-bar ${f.severity === 'High' ? 'High' : 'Medium'}"></div><div><div class="risk-pills"><span class="risk-pill">${f.severity}</span><span class="risk-pill">${f.jira_ticket}</span></div><div class="risk-title">${f.test}</div><div class="risk-mit">↳ ${f.error}</div></div></div>`
    )
    .join('');

  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="jira-banner">✓ ${summary.status || 'Deployed'} (${state.deploy.reportSource === 'llm' ? 'LLM' : 'Mock'}) — ${summary.version || ''} · ${summary.pass_rate || ''} pass rate</div>

      <div class="report-sec"><div class="report-sec-hdr">Summary</div>
        <div class="stats-grid">
          <div class="stat-card"><div class="stat-val" style="font-size:16px">${summary.status || '—'}</div><div class="stat-lbl">Status</div></div>
          <div class="stat-card"><div class="stat-val">${summary.total_tests || 0}</div><div class="stat-lbl">Tests Run</div></div>
          <div class="stat-card"><div class="stat-val">${summary.pass_rate || '—'}</div><div class="stat-lbl">Pass Rate</div></div>
          <div class="stat-card"><div class="stat-val">${summary.open_defects || 0}</div><div class="stat-lbl">Defects</div></div>
        </div>
      </div>

      <div class="report-sec"><div class="report-sec-hdr">Pipeline — ${pipeline.name || ''}</div>
        <div class="story-card" style="padding:0"><div style="padding:10px 14px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between"><span style="font-family:var(--mono);font-size:10px;color:var(--text3)">${pipeline.id || ''} · ${pipeline.trigger || ''}</span><span class="sp-badge">${pipeline.status || ''}</span></div>${stagesHtml}</div>
      </div>

      <div class="report-sec"><div class="report-sec-hdr">Environment</div>
        <div class="story-card">
          <div class="story-title">${env.name || 'QA'} — ${env.cluster || ''}</div>
          <div class="epic-meta" style="margin-bottom:6px"><span class="card-tag">Namespace: ${env.namespace || ''}</span><span class="card-tag">Replicas: ${env.replicas || ''}</span><span class="card-tag">Image: ${env.image_tag || ''}</span></div>
          ${env.endpoints ? `<div style="font-family:var(--mono);font-size:10px;color:var(--text3);margin-top:6px">${Object.entries(env.endpoints).map(([k, v]) => `${k}: ${v}`).join('<br>')}</div>` : ''}
        </div>
      </div>

      <div class="report-sec"><div class="report-sec-hdr">Test Results</div>
        <div class="stats-grid" style="grid-template-columns:repeat(3,1fr);margin-bottom:10px">
          <div class="stat-card"><div class="stat-val">${tests.smoke?.passed || 0}/${tests.smoke?.total || 0}</div><div class="stat-lbl">Smoke</div></div>
          <div class="stat-card"><div class="stat-val">${tests.regression?.passed || 0}/${tests.regression?.total || 0}</div><div class="stat-lbl">Regression</div></div>
          <div class="stat-card"><div class="stat-val">${tests.performance?.p95_ms || 0}ms</div><div class="stat-lbl">P95 Latency</div></div>
        </div>
        ${failuresHtml ? `<div style="font-family:var(--mono);font-size:10px;color:var(--text3);margin-bottom:6px">FAILURES (${(tests.failures || []).length})</div>${failuresHtml}` : ''}
      </div>

      <div class="report-sec"><div class="report-sec-hdr">Rollback Plan</div>
        <div class="story-card">
          <div class="story-title">${rollback.strategy || ''}</div>
          <div class="story-narrative">Previous version: ${rollback.previous_version || ''} · Estimated time: ${rollback.estimated_time || ''}</div>
          <div style="margin-top:6px">${(rollback.auto_rollback_triggers || []).map((t) => `<div class="ac-item">${t}</div>`).join('')}</div>
        </div>
      </div>

      <div class="report-sec"><div class="report-sec-hdr">Export & Share</div><div class="report-actions"><button class="btn-exp primary" onclick="exportPDF()">⬇ Export PDF</button><button class="btn-exp" onclick="alert('Deployment log shared (simulated)')">📋 Share Deploy Log</button><button class="btn-exp" onclick="alert('Email sent (simulated)')">✉ Notify Stakeholders</button></div></div>
    </div>`;
  document.getElementById('panel-ftr').innerHTML = `<button class="btn btn-ghost" onclick="goToStep(1)">← Select different artifacts</button><button class="btn btn-primary" onclick="closePanel()">Done ✓</button>`;
}

// ============================================================
//  MONITORING & TRIAGE AGENT
// ============================================================
async function renderMonitorStep1() {
  document.getElementById('panel-body').innerHTML = '<div class="fadein"><div class="info-box">Loading monitored services…</div></div>';
  document.getElementById('panel-ftr').innerHTML = '';
  try {
    const result = await apiGet('/api/monitor-agent/services');
    state.monitor.services = result.items || [];
  } catch {
    state.monitor.services = [];
  }
  state.monitor.selectedIds = [];
  const statusColors = { Healthy: 'var(--accent)', Degraded: 'var(--red)', Warning: 'var(--amber)' };
  const html = state.monitor.services
    .map(
      (s) =>
        `<div class="epic-item" id="monitor-${s.id}" onclick="toggleItemSelection('monitor','${s.id}')"><div class="epic-chk" id="monitor-chk-${s.id}"></div><div style="flex:1"><div class="epic-key">${s.id}</div><div class="epic-summary">${s.name}</div><div class="epic-meta"><span class="epill" style="background:${statusColors[s.status] || 'var(--text3)'}22;color:${statusColors[s.status] || 'var(--text3)'}">${s.status}</span><span class="card-tag">Uptime: ${s.uptime}</span><span class="card-tag">${s.region}</span></div></div></div>`
    )
    .join('');
  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="info-box">Select services to analyse — detects anomalies, correlates traces across Datadog / ELK / Jaeger, performs RCA, and generates fix recommendations.</div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;"><span style="font-family:var(--mono);font-size:10px;color:var(--text3)">${state.monitor.services.length} SERVICES</span><button class="btn-exp" onclick="selectAllItems('monitor')" style="padding:4px 10px;font-size:10px;">Select All</button></div>
      ${html}
    </div>`;
  document.getElementById('panel-ftr').innerHTML = `<span style="font-family:var(--mono);font-size:10px;color:var(--text3)">Datadog · Jaeger · ELK · RCA</span><button class="btn btn-primary" id="gen-btn" disabled onclick="goToStep(2)">Analyse Services →</button>`;
}

function renderMonitorStep2() {
  const ids = state.monitor.selectedIds;
  renderProgressList('monitor', `<div style="background:var(--bg2);border:1px solid rgba(0,217,166,0.2);border-radius:8px;padding:11px 13px;margin-bottom:18px;"><div class="epic-key">${ids.length} services selected</div><div class="epic-summary">${ids.join(' · ')}</div></div>`);
  runGenAnimation(
    'monitor',
    () => apiPost('/api/monitor-agent/generate', { serviceIds: ids }),
    (result) => {
      state.monitor.reportData = result.triage;
      state.monitor.reportSource = result.source;
    }
  );
}

function renderMonitorStep3() {
  const data = state.monitor.reportData;
  if (!data) return;
  const anomalies = data.anomalies || [];
  const traces = data.traces || [];
  const rca = data.rca || {};
  const correlations = data.correlations || [];
  const recommendations = data.recommendations || [];
  const defects = data.jira_defects || [];
  const summary = data.summary || {};

  const severityColors = { Critical: 'var(--red)', High: 'var(--amber)', Medium: 'var(--purple)', Low: 'var(--blue)' };

  const anomaliesHtml = anomalies
    .map(
      (a) =>
        `<div class="risk-row"><div class="risk-bar ${a.severity}"></div><div style="flex:1"><div class="risk-pills"><span class="risk-pill">${a.severity}</span><span class="risk-pill">${a.status}</span><span class="risk-pill">${a.duration}</span></div><div class="risk-title">${a.service} — ${a.metric}</div><div class="risk-mit">Current: ${a.current_value} · Threshold: ${a.threshold}</div></div></div>`
    )
    .join('');

  const tracesHtml = traces
    .map(
      (t) =>
        `<div class="story-card"><div class="story-top"><div><div class="story-id">TRACE</div><div class="story-title" style="font-size:11px;word-break:break-all">${t.trace_id}</div></div><span class="sp-badge">${t.total_duration_ms}ms</span></div><div style="display:flex;gap:4px;flex-wrap:wrap;margin:6px 0">${(t.service_chain || []).map((s, i) => `<span class="card-tag">${s}${i < t.service_chain.length - 1 ? ' →' : ''}</span>`).join('')}</div><div class="story-narrative">Bottleneck: <strong>${t.bottleneck}</strong> · Error span: ${t.error_span}</div></div>`
    )
    .join('');

  const timelineHtml = (rca.timeline || [])
    .map(
      (e) =>
        `<div class="timeline-item"><div class="timeline-dot"></div><div><div class="timeline-time">${e.time ? new Date(e.time).toLocaleTimeString() : ''}</div><div class="timeline-event">${e.event}</div></div></div>`
    )
    .join('');

  const correlationsHtml = correlations
    .map(
      (c) =>
        `<div class="ac-item" style="display:block"><div style="display:flex;gap:6px;align-items:center;margin-bottom:2px"><span class="kw">${c.source}</span><span class="card-tag">${c.type}</span></div><div>${c.description}</div></div>`
    )
    .join('');

  const recsHtml = recommendations
    .map(
      (r) =>
        `<div class="story-card"><div class="story-top"><div><div class="story-id">${r.id}</div><div class="story-title">${r.title}</div></div><span class="sp-badge">${r.priority}</span></div><div class="story-narrative">${r.description}</div><div class="epic-meta"><span class="card-tag">${r.fix_type}</span><span class="card-tag">${r.estimated_effort}</span></div>${r.code_suggestion ? `<pre class="code-block" style="margin-top:8px;font-size:10px">${escapeHtml(r.code_suggestion)}</pre>` : ''}</div>`
    )
    .join('');

  const defectsHtml = defects
    .map(
      (d) =>
        `<div class="sprint-row"><span class="sprint-num" style="min-width:70px">${d.key}</span><div style="flex:1"><div class="sprint-goal">${d.summary}</div><div class="epic-meta" style="margin-top:4px"><span class="epill ${d.priority === 'Critical' ? 'p-critical' : d.priority === 'High' ? 'p-high' : 'p-medium'}">${d.priority}</span>${(d.labels || []).map((l) => `<span class="card-tag">${l}</span>`).join('')}</div></div></div>`
    )
    .join('');

  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="jira-banner" style="${summary.critical_count > 0 ? 'background:rgba(255,85,85,0.06);border-color:rgba(255,85,85,0.2);color:var(--red)' : ''}">⚠ ${summary.total_anomalies || 0} anomalies detected (${summary.critical_count || 0} critical) — ${summary.services_affected || 0} services affected · MTTR estimate: ${summary.mttr_estimate || '—'}</div>

      <div class="report-sec"><div class="report-sec-hdr">Summary</div>
        <div class="stats-grid">
          <div class="stat-card"><div class="stat-val" style="color:var(--red)">${summary.total_anomalies || 0}</div><div class="stat-lbl">Anomalies</div></div>
          <div class="stat-card"><div class="stat-val" style="color:var(--red)">${summary.critical_count || 0}</div><div class="stat-lbl">Critical</div></div>
          <div class="stat-card"><div class="stat-val">${summary.services_affected || 0}</div><div class="stat-lbl">Services</div></div>
          <div class="stat-card"><div class="stat-val">${summary.mttr_estimate || '—'}</div><div class="stat-lbl">Est. MTTR</div></div>
        </div>
      </div>

      <div class="report-sec"><div class="report-sec-hdr">Anomalies (${anomalies.length})</div>${anomaliesHtml}</div>

      <div class="report-sec"><div class="report-sec-hdr">Distributed Traces (${traces.length})</div>${tracesHtml}</div>

      <div class="report-sec"><div class="report-sec-hdr">Root Cause Analysis</div>
        <div class="story-card">
          <div class="story-top"><div><div class="story-id">RCA · ${rca.confidence || ''} confidence</div><div class="story-title">${rca.probable_cause || ''}</div></div></div>
          <div class="story-narrative">Blast radius: ${rca.blast_radius || ''}</div>
          <div style="margin-top:8px;font-family:var(--mono);font-size:10px;color:var(--text3)">EVIDENCE</div>
          <div class="ac-list" style="display:flex;margin-top:4px">${(rca.evidence || []).map((e) => `<div class="ac-item">${e}</div>`).join('')}</div>
          ${timelineHtml ? `<div style="margin-top:12px;font-family:var(--mono);font-size:10px;color:var(--text3)">TIMELINE</div><div class="timeline" style="margin-top:6px">${timelineHtml}</div>` : ''}
        </div>
      </div>

      <div class="report-sec"><div class="report-sec-hdr">Signal Correlations (${correlations.length})</div><div class="ac-list" style="display:flex">${correlationsHtml}</div></div>

      <div class="report-sec"><div class="report-sec-hdr">Fix Recommendations (${recommendations.length})</div>${recsHtml}</div>

      <div class="report-sec"><div class="report-sec-hdr">Auto-Created Jira Defects (${defects.length})</div><div class="sprint-rows">${defectsHtml}</div></div>

      <div class="report-sec"><div class="report-sec-hdr">Export & Share</div><div class="report-actions"><button class="btn-exp primary" onclick="exportPDF()">⬇ Export PDF</button><button class="btn-exp" onclick="alert('Incident posted to Slack (simulated)')">💬 Post to Slack</button><button class="btn-exp" onclick="alert('PagerDuty incident created (simulated)')">🚨 Create PagerDuty Incident</button><button class="btn-exp" onclick="alert('Email sent (simulated)')">✉ Email to SRE Team</button></div></div>
    </div>`;
  document.getElementById('panel-ftr').innerHTML = '<button class="btn btn-ghost" onclick="goToStep(1)">← Analyse different services</button><button class="btn btn-primary" onclick="closePanel()">Done ✓</button>';
}

// ============================================================
//  Window Exports
// ============================================================
window.openPanel = openPanel;
window.closePanel = closePanel;
window.goToStep = goToStep;
window.selectAgent = selectAgent;
window.handleConnect = handleConnect;
window.selectEpic = selectEpic;
window.toggleAC = toggleAC;
window.exportPDF = exportPDF;
window.copyPoMarkdown = copyPoMarkdown;
window.toggleTheme = toggleTheme;
window.toggleItemSelection = toggleItemSelection;
window.selectAllItems = selectAllItems;

initializeTheme();

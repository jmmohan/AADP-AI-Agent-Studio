// ============================================================
//  AADP Platform — Main Application
// ============================================================

// -------------------- State --------------------
const state = {
  activeAgent: null,
  currentStep: 1,
  po: { jiraConfig: null, epics: [], selectedEpic: null, selectedEpics: [], reportData: null, reportSource: 'mock' },
  arch: { stories: [], selectedIds: [], reportData: null, reportSource: 'mock' },
  review: { items: [], selectedIds: [], reportData: null, reportSource: 'mock' },
  test: { stories: [], selectedIds: [], reportData: null, reportSource: 'mock' },
  code: { stories: [], selectedIds: [], reportData: null, reportSource: 'mock', gitConfig: null, clonedPath: null, pushedBranch: null },
  deploy: { artifacts: [], selectedIds: [], reportData: null, reportSource: 'mock' },
  monitor: { services: [], selectedIds: [], reportData: null, reportSource: 'mock' },
  security: { items: [], selectedIds: [], reportData: null, reportSource: 'mock' },
  doc: { items: [], selectedIds: [], reportData: null, reportSource: 'mock' },
  release: { items: [], selectedIds: [], reportData: null, reportSource: 'mock' },
  compliance: { items: [], selectedIds: [], reportData: null, reportSource: 'mock' },
  perf: { items: [], selectedIds: [], reportData: null, reportSource: 'mock' },
  incident: { items: [], selectedIds: [], reportData: null, reportSource: 'mock' },
  // DE agent state
  de: { currentAgent: null, step: 1 }
};

const THEME_STORAGE_KEY = 'aadp-theme';
const agentIds = ['po', 'arch', 'review', 'test', 'code', 'deploy', 'monitor', 'security', 'doc', 'release', 'compliance', 'perf', 'incident'];
const deAgentIds = ['discovery', 'modelling', 'governance', 'pipeline-design', 'etl-codegen', 'streaming', 'dq', 'query-opt', 'lineage', 'de-monitoring', 'cost'];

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
  review: {
    name: 'Review Agent',
    steps: [
      { label: 'Select Artifacts', title: 'Select Artifacts to Review' },
      { label: 'Review', title: 'Reviewing Artifacts…' },
      { label: 'Report', title: 'Review Report' }
    ],
    genSteps: [
      { label: 'Loading architecture specifications', sub: 'HLD · LLD · ADRs · OpenAPI contracts' },
      { label: 'Checking component boundary compliance', sub: 'Service boundaries · cross-boundary access · event patterns' },
      { label: 'Validating ADR adherence', sub: 'Event sourcing · schema isolation · Kafka backbone' },
      { label: 'Reviewing API contract conformance', sub: 'Endpoint matching · schema validation · HTTP codes' },
      { label: 'Running static code analysis', sub: 'SonarQube · code smells · vulnerabilities · coverage' },
      { label: 'Generating review scorecard', sub: 'Arch score · code score · compliance checks · verdict' }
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
      { label: 'Git Config', title: 'Connect to GitHub Repository' },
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
  },
  security: {
    name: 'Security Agent',
    steps: [
      { label: 'Select Artifacts', title: 'Select Artifacts to Scan' },
      { label: 'Scan', title: 'Running Security Assessment…' },
      { label: 'Report', title: 'Security Assessment Report' }
    ],
    genSteps: [
      { label: 'Building STRIDE threat model', sub: 'Spoofing · Tampering · Repudiation · Info Disclosure · DoS · EoP' },
      { label: 'Running SAST analysis', sub: 'Semgrep · SonarQube SAST · CWE mapping' },
      { label: 'Scanning container images', sub: 'Trivy · Docker Scout · base image CVEs' },
      { label: 'Checking OWASP Top 10 compliance', sub: 'Injection · Auth · Access Control · Crypto · SSRF' },
      { label: 'Reviewing infrastructure-as-code', sub: 'Checkov · KubeLinter · Helm chart security' },
      { label: 'Generating security scorecard', sub: 'Risk scoring · remediation plan · sign-off gate' }
    ]
  },
  doc: {
    name: 'Documentation Agent',
    steps: [
      { label: 'Select Sources', title: 'Select Documentation Sources' },
      { label: 'Generate', title: 'Generating Documentation…' },
      { label: 'Report', title: 'Documentation Report' }
    ],
    genSteps: [
      { label: 'Extracting API specifications', sub: 'OpenAPI contracts · endpoint catalog · auth details' },
      { label: 'Generating operational runbooks', sub: 'Startup procedures · troubleshooting · recovery steps' },
      { label: 'Building architecture wiki pages', sub: 'Component catalog · ADR register · deployment guide' },
      { label: 'Writing release notes', sub: 'Features · fixes · breaking changes · known issues' },
      { label: 'Creating onboarding guide', sub: 'Local setup · dev workflow · testing · PR process' },
      { label: 'Compiling decision log', sub: 'ADR timeline · status tracking · impact assessment' }
    ]
  },
  release: {
    name: 'Release Management Agent',
    steps: [
      { label: 'Select Signals', title: 'Select Release Signals' },
      { label: 'Assess', title: 'Assessing Release Readiness…' },
      { label: 'Report', title: 'Release Readiness Report' }
    ],
    genSteps: [
      { label: 'Aggregating quality gate signals', sub: 'Test results · coverage · static analysis · reviews' },
      { label: 'Evaluating security posture', sub: 'SAST findings · CVE scan · OWASP compliance' },
      { label: 'Scoring release readiness', sub: 'Weighted criteria · blocking items · conditions' },
      { label: 'Generating changelog', sub: 'Added · Changed · Fixed · Security · Breaking changes' },
      { label: 'Preparing stakeholder notifications', sub: 'Engineering · QA · Product Management drafts' },
      { label: 'Validating rollback strategy', sub: 'Blue-green config · canary setup · auto-triggers' }
    ]
  },
  compliance: {
    name: 'Compliance & Governance Agent',
    steps: [
      { label: 'Select Artifacts', title: 'Select Compliance Sources' },
      { label: 'Assess', title: 'Assessing Compliance…' },
      { label: 'Report', title: 'Compliance Report' }
    ],
    genSteps: [
      { label: 'Mapping regulatory frameworks', sub: 'SOC 2 · GDPR · FCC / 3GPP controls assessment' },
      { label: 'Generating audit trail', sub: 'Delivery lifecycle events · approvals · evidence' },
      { label: 'Enforcing organizational policies', sub: 'Data retention · PII handling · encryption · access control' },
      { label: 'Auditing open-source licenses', sub: 'License compatibility · copyleft detection · legal review' },
      { label: 'Preparing change request', sub: 'CAB-ready documentation · implementation & rollback plan' },
      { label: 'Packaging audit evidence', sub: 'PDF bundle · Jira attachments · compliance matrix' }
    ]
  },
  perf: {
    name: 'Performance Engineering Agent',
    steps: [
      { label: 'Select Sources', title: 'Select Performance Sources' },
      { label: 'Analyse', title: 'Analysing Performance…' },
      { label: 'Report', title: 'Performance Report' }
    ],
    genSteps: [
      { label: 'Defining performance budgets', sub: 'P50 · P95 · P99 latency targets per endpoint' },
      { label: 'Generating load test scripts', sub: 'k6 scenarios · ramp-up · steady state · thresholds' },
      { label: 'Modelling capacity requirements', sub: 'Pods · CPU · memory · DB connections · Kafka partitions' },
      { label: 'Detecting code-level bottlenecks', sub: 'N+1 queries · missing indexes · unbounded results' },
      { label: 'Analysing cost optimization', sub: 'Right-sizing · connection pooling · compression' },
      { label: 'Validating SLA compliance', sub: 'NFR targets vs actual measurements · headroom analysis' }
    ]
  },
  incident: {
    name: 'Incident Management Agent',
    steps: [
      { label: 'Select Incidents', title: 'Select Incidents to Analyse' },
      { label: 'Analyse', title: 'Analysing Incidents…' },
      { label: 'Report', title: 'Incident Report' }
    ],
    genSteps: [
      { label: 'Reconstructing incident timeline', sub: 'Deployment · alert · escalation · mitigation events' },
      { label: 'Generating blameless postmortem', sub: 'Root cause · contributing factors · impact assessment' },
      { label: 'Extracting action items', sub: 'P0/P1/P2 priorities · owners · due dates · Jira tickets' },
      { label: 'Analysing incident patterns', sub: 'Recurring themes · trend detection · root cause clustering' },
      { label: 'Calculating response metrics', sub: 'MTTD · MTTR · MTTA · severity distribution · trends' },
      { label: 'Suggesting runbook updates', sub: 'New failure modes · remediation steps · escalation paths' }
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
function selectAgent(domainOrIndex, index) {
  // Support legacy calls (single number) for backwards compat
  let domain, idx;
  if (typeof domainOrIndex === 'number') {
    domain = 'se';
    idx = domainOrIndex;
  } else {
    domain = domainOrIndex;
    idx = index;
  }

  if (domain === 'de') {
    // Switch to DE tab first
    switchDomain('de');
    // Highlight the correct nav link
    const deLinks = document.querySelectorAll('.de-link');
    deLinks.forEach((link, i) => link.classList.toggle('active', i === idx));
    // Clear SE active
    document.querySelectorAll('#content-se .nav-link').forEach(l => l.classList.remove('active'));
    openDePanel(deAgentIds[idx]);
  } else {
    // Switch to SE tab first
    switchDomain('se');
    const navLinks = document.querySelectorAll('#content-se .nav-link');
    navLinks.forEach((link, i) => link.classList.toggle('active', i === idx));
    // Clear DE active
    document.querySelectorAll('.de-link').forEach(l => l.classList.remove('active'));
    openPanel(agentIds[idx]);
  }
}

function switchDomain(domain) {
  const sePanel = document.getElementById('panel-se');
  const dePanel = document.getElementById('panel-de');
  const seTab = document.getElementById('tab-se');
  const deTab = document.getElementById('tab-de');
  if (domain === 'de') {
    sePanel.style.display = 'none';
    dePanel.style.display = '';
    seTab.classList.remove('active');
    deTab.classList.add('active');
  } else {
    sePanel.style.display = '';
    dePanel.style.display = 'none';
    seTab.classList.add('active');
    deTab.classList.remove('active');
  }
}

function toggleFolder(id) {
  const content = document.getElementById(`content-${id}`);
  const arrow = document.getElementById(`arrow-${id}`);
  if (!content) return;
  content.classList.toggle('collapsed');
  if (arrow) arrow.classList.toggle('collapsed');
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
      if (s.selectedEpics) s.selectedEpics = [];
      if ('gitConfig' in s) s.gitConfig = null;
      if ('clonedPath' in s) s.clonedPath = null;
      if ('pushedBranch' in s) s.pushedBranch = null;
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
    review: [renderReviewStep1, renderReviewStep2, renderReviewStep3],
    test: [renderTestStep1, renderTestStep2, renderTestStep3],
    code: [renderCodeStep1, renderCodeStep2, renderCodeStep3, renderCodeStep4],
    deploy: [renderDeployStep1, renderDeployStep2, renderDeployStep3],
    monitor: [renderMonitorStep1, renderMonitorStep2, renderMonitorStep3],
    security: [renderSecurityStep1, renderSecurityStep2, renderSecurityStep3],
    doc: [renderDocStep1, renderDocStep2, renderDocStep3],
    release: [renderReleaseStep1, renderReleaseStep2, renderReleaseStep3],
    compliance: [renderComplianceStep1, renderComplianceStep2, renderComplianceStep3],
    perf: [renderPerfStep1, renderPerfStep2, renderPerfStep3],
    incident: [renderIncidentStep1, renderIncidentStep2, renderIncidentStep3]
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
  const items = s.stories || s.artifacts || s.services || s.items || [];
  const allIds = items.map((item) => item.id);
  const allSelected = allIds.every((id) => s.selectedIds.includes(id));
  s.selectedIds = allSelected ? [] : [...allIds];
  allIds.forEach((id) => updateSelectionUI(agentId, id));
}

function escapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ============================================================
//  PROMPT EDITOR
// ============================================================
let promptEditorAgentId = null;

async function openPromptEditor(agentId) {
  promptEditorAgentId = agentId;
  const overlay = document.getElementById('prompt-overlay');
  overlay.classList.add('open');
  const agentName = agentConfigs[agentId]?.name || agentId;
  document.getElementById('prompt-editor-eyebrow').textContent = agentName;
  document.getElementById('prompt-editor-title').textContent = 'Edit Agent Prompt';
  document.getElementById('prompt-editor-body').innerHTML = '<div class="info-box">Loading prompt…</div>';
  document.getElementById('prompt-editor-ftr').innerHTML = '';

  try {
    const data = await apiGet(`/api/prompts/${agentId}`);
    renderPromptForm(data);
  } catch (err) {
    document.getElementById('prompt-editor-body').innerHTML = `<div class="error-box">⚠ ${err.message}</div>`;
  }
}

function renderPromptForm(data) {
  const modified = data.lastModified ? new Date(data.lastModified).toLocaleString() : '—';
  document.getElementById('prompt-editor-body').innerHTML = `
    <div class="fadein">
      <div class="prompt-meta">Last saved: <strong>${modified}</strong></div>
      <div class="fgrp">
        <label class="flabel">Role &amp; Persona</label>
        <div class="flabel-hint">Describe the AI's role in plain English — e.g. "You are a senior architect who specialises in telecom systems."</div>
        <textarea class="finput prompt-textarea" id="pe-system" rows="4" placeholder="e.g. You are an expert SAFe Product Owner. Always return valid JSON.">${escapeHtml(data.systemPrompt || '')}</textarea>
      </div>
      <div class="fgrp">
        <label class="flabel">Instructions</label>
        <div class="flabel-hint">Write the detailed instructions this agent should follow. Use <code>{{variableName}}</code> where dynamic data will be inserted at runtime.</div>
        <textarea class="finput prompt-textarea" id="pe-user" rows="16" placeholder="Write your instructions here in plain English…">${escapeHtml(data.userPromptTemplate || '')}</textarea>
      </div>
      <div id="pe-status"></div>
    </div>`;
  document.getElementById('prompt-editor-ftr').innerHTML = `
    <button class="btn btn-ghost" onclick="resetAgentPrompt()">↺ Reset to Default</button>
    <div style="display:flex;gap:8px">
      <button class="btn btn-ghost" onclick="closePromptEditor()">Cancel</button>
      <button class="btn btn-primary" onclick="saveAgentPrompt()">Save Changes</button>
    </div>`;
}

async function saveAgentPrompt() {
  const systemPrompt = document.getElementById('pe-system').value;
  const userPromptTemplate = document.getElementById('pe-user').value;
  const statusEl = document.getElementById('pe-status');
  statusEl.innerHTML = '<div class="info-box">Saving…</div>';

  try {
    const updated = await apiPut(`/api/prompts/${promptEditorAgentId}`, { systemPrompt, userPromptTemplate });
    statusEl.innerHTML = '<div class="success-box">✓ Prompt saved successfully. Changes will apply to the next generation.</div>';
    setTimeout(() => { statusEl.innerHTML = ''; }, 3000);
  } catch (err) {
    statusEl.innerHTML = `<div class="error-box">⚠ ${err.message}</div>`;
  }
}

async function resetAgentPrompt() {
  const statusEl = document.getElementById('pe-status');
  if (!confirm('Reset this agent\'s prompt to its original default?')) return;
  statusEl.innerHTML = '<div class="info-box">Resetting…</div>';

  try {
    const data = await apiPost(`/api/prompts/${promptEditorAgentId}/reset`, {});
    renderPromptForm(data);
    const newStatusEl = document.getElementById('pe-status');
    newStatusEl.innerHTML = '<div class="success-box">✓ Prompt reset to default.</div>';
    setTimeout(() => { newStatusEl.innerHTML = ''; }, 3000);
  } catch (err) {
    statusEl.innerHTML = `<div class="error-box">⚠ ${err.message}</div>`;
  }
}

function closePromptEditor() {
  document.getElementById('prompt-overlay').classList.remove('open');
  promptEditorAgentId = null;
}

async function apiPut(path, body) {
  const response = await fetch(path, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return parseResponse(response);
}

// ============================================================
//  PO AGENT
// ============================================================
function renderPoStep1() {
  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="info-box"><strong>Platform Mode:</strong> Connects to your Jira instance to fetch real epics. AI generation powered by GitHub Models (GPT-4o) when server key is configured. Falls back to mock data if Jira is unreachable.</div>
      <div class="frow">
        <div class="fgrp"><label class="flabel">Jira Instance URL</label><input class="finput" id="jira-url" placeholder="https://yourorg.atlassian.net" value="https://telecom-eng.atlassian.net"></div>
        <div class="fgrp"><label class="flabel">Project Key</label><input class="finput" id="jira-project" placeholder="PLAT" value="PLAT"></div>
      </div>
      <div class="fgrp"><label class="flabel">Email</label><input class="finput" id="jira-email" placeholder="you@company.com" value="murali.josyula@intl.att.com"></div>
      <div class="fgrp"><label class="flabel">API Token</label><input class="finput" id="jira-token" type="password" placeholder="••••••••••••••••" value="ATATT3xFfGF0mock_token_poc"></div>
      <div class="fgrp"><label class="flabel">AI Model</label>
        <select class="finput" id="ai-model">
          <option value="gpt-4o">GPT-4o (Recommended)</option>
          <option value="gpt-4o-mini">GPT-4o Mini</option>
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
  document.getElementById('connect-status').innerHTML = '<div class="info-box">🔄 Connecting to Jira and loading epics…</div>';
  const btn = document.querySelector('#panel-ftr .btn-primary');
  btn.disabled = true;
  try {
    const conn = await apiPost('/api/po-agent/connect', payload);
    const epics = await apiGet('/api/po-agent/epics');
    state.po.epics = epics.items || [];
    const sourceLabel = conn.source === 'jira'
      ? `✓ Connected to Jira as <strong>${conn.user || payload.email}</strong> — found <strong>${conn.epicsCount}</strong> epics in project ${payload.project}`
      : `✓ Connected (mock mode) — ${conn.message || 'using mock data'} — showing <strong>${conn.epicsCount}</strong> sample epics`;
    const boxClass = conn.source === 'jira' ? 'success-box' : 'info-box';
    document.getElementById('connect-status').innerHTML = `<div class="${boxClass}">${sourceLabel}</div>`;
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
  state.po.selectedEpics = [];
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
        <button class="btn-exp" onclick="selectAllEpics()" style="padding:4px 10px;font-size:10px;">Select All</button>
      </div>
      ${epicHtml}
    </div>`;
  document.getElementById('panel-ftr').innerHTML = `<button class="btn btn-ghost" onclick="goToStep(1)">← Back</button><button class="btn btn-primary" id="gen-btn" disabled onclick="goToStep(3)">Generate Stories →</button>`;
}

function selectEpic(key) {
  const idx = state.po.selectedEpics.findIndex((e) => e.key === key);
  const el = document.getElementById(`epic-${key}`);
  const chk = document.getElementById(`chk-${key}`);
  if (idx >= 0) {
    state.po.selectedEpics.splice(idx, 1);
    el?.classList.remove('sel');
    if (chk) chk.innerHTML = '';
  } else {
    const epic = state.po.epics.find((e) => e.key === key);
    if (epic) state.po.selectedEpics.push(epic);
    el?.classList.add('sel');
    if (chk) chk.innerHTML = '<svg width="10" height="10" viewBox="0 0 10 10"><path d="M1.5 5L4 7.5L8.5 2.5" stroke="#090B0F" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  state.po.selectedEpic = state.po.selectedEpics[0] || null;
  const btn = document.getElementById('gen-btn');
  if (btn) btn.disabled = state.po.selectedEpics.length === 0;
}

function selectAllEpics() {
  const allSelected = state.po.selectedEpics.length === state.po.epics.length;
  state.po.selectedEpics = allSelected ? [] : [...state.po.epics];
  state.po.selectedEpic = state.po.selectedEpics[0] || null;
  state.po.epics.forEach((epic) => {
    const el = document.getElementById(`epic-${epic.key}`);
    const chk = document.getElementById(`chk-${epic.key}`);
    const selected = !allSelected;
    el?.classList.toggle('sel', selected);
    if (chk) chk.innerHTML = selected ? '<svg width="10" height="10" viewBox="0 0 10 10"><path d="M1.5 5L4 7.5L8.5 2.5" stroke="#090B0F" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>' : '';
  });
  const btn = document.getElementById('gen-btn');
  if (btn) btn.disabled = state.po.selectedEpics.length === 0;
}

function renderPoStep3() {
  const epics = state.po.selectedEpics.length > 0 ? state.po.selectedEpics : (state.po.selectedEpic ? [state.po.selectedEpic] : []);
  const headerHtml = `<div style="background:var(--bg2);border:1px solid rgba(0,217,166,0.2);border-radius:8px;padding:11px 13px;margin-bottom:18px;"><div class="epic-key">${epics.map((e) => e.key).join(' · ')}</div><div class="epic-summary">${epics.length === 1 ? epics[0].summary : epics.length + ' epics selected'}</div></div>`;
  renderProgressList('po', headerHtml);
  runGenAnimation(
    'po',
    () => apiPost('/api/po-agent/generate', { epicKey: epics[0].key, model: state.po.jiraConfig?.model }),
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
          <button class="btn-exp" onclick="publishStoriesToJira()" id="btn-publish-jira">🔗 Publish to Jira</button>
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

async function publishStoriesToJira() {
  const btn = document.getElementById('btn-publish-jira');
  const stories = state.po.reportData?.user_stories;
  const epicKey = state.po.selectedEpic?.key;
  if (!epicKey || !stories?.length) {
    alert('No stories to publish.');
    return;
  }
  btn.disabled = true;
  btn.textContent = '🔄 Publishing…';
  try {
    const result = await apiPost('/api/po-agent/publish', { epicKey, stories });
    const msg = `Published ${result.created.length} of ${result.total} stories to Jira.` +
      (result.failed.length ? `\n${result.failed.length} failed.` : '') +
      `\n\nCreated: ${result.created.map(s => s.jiraKey).join(', ')}`;
    btn.textContent = `✓ Published ${result.created.length} stories`;
    btn.style.background = 'var(--green)';
    btn.style.color = '#fff';
    alert(msg);
  } catch (error) {
    btn.textContent = '🔗 Publish to Jira';
    btn.disabled = false;
    alert(`Failed to publish: ${error.message}`);
  }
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
        `<div class="story-card"><div class="story-top"><div><div class="story-id">${(c.type || 'component').toUpperCase()}</div><div class="story-title">${c.name || ''}</div></div></div><div class="story-narrative">${c.responsibility || ''}</div><div class="epic-meta">${(c.tech_stack || []).map((t) => `<span class="card-tag">${t}</span>`).join('')}</div></div>`
    )
    .join('');

  const nfrsHtml = (hld.nfrs || [])
    .map(
      (n) =>
        `<div class="sprint-row"><span class="sprint-num" style="min-width:90px;">${n.category || ''}</span><div><div class="sprint-goal">${n.requirement || ''}</div><div class="sprint-stories">Target: ${n.target || ''}</div></div></div>`
    )
    .join('');

  const modulesHtml = (lld.modules || [])
    .map((m) => {
      const endpoints = (m.endpoints || []).map((e) => `<div class="ac-item"><span class="kw">${e.method || ''}</span> ${e.path || ''} — ${e.description || ''}</div>`).join('');
      return `<div class="story-card"><div class="story-top"><div><div class="story-id">${m.component || ''}</div><div class="story-title">${m.name || ''}</div></div></div><div class="epic-meta" style="margin-bottom:6px">${(m.classes || []).map((c) => `<span class="card-tag">${c}</span>`).join('')}</div><div style="font-family:var(--mono);font-size:10px;color:var(--text3);margin-bottom:4px">ENDPOINTS</div><div class="ac-list" style="display:flex">${endpoints}</div><div style="font-family:var(--mono);font-size:10px;color:var(--text3);margin-top:8px">DB ENTITIES: ${(m.database_entities || []).join(', ')}</div></div>`;
    })
    .join('');

  const adrsHtml = adrs
    .map(
      (a) =>
        `<div class="story-card"><div class="story-top"><div><div class="story-id">${a.id || ''}</div><div class="story-title">${a.title || ''}</div></div><span class="sp-badge">${a.status || ''}</span></div><div class="story-narrative"><strong>Context:</strong> ${a.context || ''}</div><div class="story-narrative"><strong>Decision:</strong> ${a.decision || ''}</div><div class="story-narrative"><strong>Consequences:</strong> ${a.consequences || ''}</div></div>`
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
function renderCodeStep1() {
  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="info-box"><strong>Git Integration:</strong> Connect to your GitHub repository. The agent will clone it locally, write the generated code into it, open VS Code, then push a new branch and open a PR.</div>
      <div class="frow">
        <div class="fgrp"><label class="flabel">Repository URL</label><input class="finput" id="git-repo-url" placeholder="https://github.com/org/repo" value="${state.code.gitConfig?.repoUrl || ''}"></div>
        <div class="fgrp"><label class="flabel">Base Branch</label><input class="finput" id="git-branch" placeholder="main" value="${state.code.gitConfig?.branch || 'main'}"></div>
      </div>
      <div class="fgrp"><label class="flabel">Personal Access Token (PAT)</label><input class="finput" id="git-token" type="password" placeholder="ghp_••••••••••••••••" value="${state.code.gitConfig?.token || ''}"><div style="font-size:10px;color:var(--text3);margin-top:4px">Requires <strong>repo</strong> scope. Token is held in memory only and never stored.</div></div>
      <div id="git-connect-status"></div>
    </div>`;
  document.getElementById('panel-ftr').innerHTML = `
    <button class="btn btn-ghost" onclick="skipGitConfig()">Skip — Generate Only →</button>
    <button class="btn btn-primary" onclick="handleGitConnect()">Connect &amp; Validate →</button>`;
}

async function handleGitConnect() {
  const repoUrl = document.getElementById('git-repo-url').value.trim();
  const token = document.getElementById('git-token').value.trim();
  const branch = document.getElementById('git-branch').value.trim() || 'main';
  const statusEl = document.getElementById('git-connect-status');

  if (!repoUrl || !token) {
    statusEl.innerHTML = '<div class="error-box">⚠ Repository URL and Personal Access Token are required.</div>';
    return;
  }

  statusEl.innerHTML = '<div class="info-box">🔄 Validating repository access…</div>';
  const btn = document.querySelector('#panel-ftr .btn-primary');
  btn.disabled = true;

  try {
    const result = await apiPost('/api/git/validate', { repoUrl, token });
    state.code.gitConfig = { repoUrl, token, branch };
    statusEl.innerHTML = `<div class="success-box">✓ Connected to <strong>${result.repoName}</strong> — access confirmed</div>`;
    btn.disabled = false;
    btn.textContent = 'Select Stories →';
    btn.onclick = () => goToStep(2);
  } catch (err) {
    btn.disabled = false;
    statusEl.innerHTML = `<div class="error-box">⚠ ${err.message}</div>`;
  }
}

function skipGitConfig() {
  state.code.gitConfig = null;
  goToStep(2);
}

async function renderCodeStep2() {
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
  const gitStatus = state.code.gitConfig
    ? `<div class="info-box">🔗 Git connected: <strong>${state.code.gitConfig.repoUrl}</strong> · Branch: <strong>${state.code.gitConfig.branch}</strong></div>`
    : `<div class="info-box" style="border-color:var(--amber)">⚠ No Git connection — code will be generated for preview only (no clone or push).</div>`;
  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      ${gitStatus}
      <div class="info-box" style="margin-top:8px">Select stories to scaffold — generates NestJS services, Prisma models, unit tests, and a PR.</div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;"><span style="font-family:var(--mono);font-size:10px;color:var(--text3)">${state.code.stories.length} STORIES</span><button class="btn-exp" onclick="selectAllItems('code')" style="padding:4px 10px;font-size:10px;">Select All</button></div>
      ${html}
    </div>`;
  document.getElementById('panel-ftr').innerHTML = `<button class="btn btn-ghost" onclick="goToStep(1)">← Back</button><button class="btn btn-primary" id="gen-btn" disabled onclick="goToStep(3)">Generate Code →</button>`;
}

function renderCodeStep3() {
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

function renderCodeStep4() {
  const data = state.code.reportData;
  if (!data) return;
  const scaffold = data.scaffold || {};
  const snippets = data.code_snippets || [];
  const tests = data.unit_tests || [];
  const pr = data.pr_summary || {};
  const sa = data.static_analysis || {};
  const hasGit = !!state.code.gitConfig;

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

  const gitActionsHtml = hasGit ? `
    <div class="report-sec">
      <div class="report-sec-hdr">🔗 GitHub Integration</div>
      <div class="story-card">
        <div class="story-narrative" style="margin-bottom:12px">Repository: <strong>${state.code.gitConfig.repoUrl}</strong> · Base branch: <strong>${state.code.gitConfig.branch}</strong></div>
        <div id="git-action-status"></div>
        <div class="report-actions" style="margin-top:10px">
          <button class="btn-exp primary" id="btn-clone-open" onclick="handleCloneAndOpen()">⬇ Clone &amp; Open in VS Code</button>
          <button class="btn-exp" id="btn-push" onclick="handlePushCode()" ${state.code.clonedPath ? '' : 'disabled'}>🚀 Push Generated Code</button>
          <button class="btn-exp" id="btn-create-pr" onclick="handleCreatePR()" ${state.code.pushedBranch ? '' : 'disabled'}>🔁 Create Pull Request</button>
        </div>
        ${state.code.pushedBranch ? `<div class="success-box" style="margin-top:8px">✓ Branch <strong>${state.code.pushedBranch}</strong> pushed</div>` : ''}
      </div>
    </div>` : `
    <div class="report-sec">
      <div class="report-sec-hdr">🔗 GitHub Integration</div>
      <div class="story-card"><div class="story-narrative">No Git connection configured. <a href="#" onclick="goToStep(1)" style="color:var(--accent)">Go back to Step 1</a> to connect a repository and enable clone, push &amp; PR creation.</div></div>
    </div>`;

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

      ${gitActionsHtml}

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

      <div class="report-sec"><div class="report-sec-hdr">Export</div><div class="report-actions"><button class="btn-exp primary" onclick="exportPDF()">⬇ Export PDF</button><button class="btn-exp" onclick="alert('Email sent (simulated)')">✉ Email to Team</button></div></div>
    </div>`;
  document.getElementById('panel-ftr').innerHTML = '<button class="btn btn-ghost" onclick="goToStep(2)">← Select different stories</button><button class="btn btn-primary" onclick="closePanel()">Done ✓</button>';
}

async function handleCloneAndOpen() {
  const btn = document.getElementById('btn-clone-open');
  const statusEl = document.getElementById('git-action-status');
  if (!btn || !statusEl) return;
  btn.disabled = true;
  btn.textContent = '⏳ Cloning…';
  statusEl.innerHTML = '<div class="info-box">🔄 Cloning repository and launching VS Code…</div>';
  try {
    const result = await apiPost('/api/git/clone', {
      repoUrl: state.code.gitConfig.repoUrl,
      token: state.code.gitConfig.token,
      branch: state.code.gitConfig.branch,
      storyIds: state.code.selectedIds
    });
    state.code.clonedPath = result.clonedPath;
    const note = result.isEmptyRepo
      ? ' <em>(Empty repo — generated code will be the first commit.)</em>'
      : '';
    statusEl.innerHTML = `<div class="success-box">✓ Cloned to <strong>${result.clonedPath}</strong> — VS Code should open momentarily.${note}</div>`;
    btn.textContent = '✓ Cloned';
    // Enable push button
    const pushBtn = document.getElementById('btn-push');
    if (pushBtn) pushBtn.disabled = false;
  } catch (err) {
    statusEl.innerHTML = `<div class="error-box">⚠ ${err.message}</div>`;
    btn.disabled = false;
    btn.textContent = '⬇ Clone & Open in VS Code';
  }
}

async function handlePushCode() {
  const btn = document.getElementById('btn-push');
  const statusEl = document.getElementById('git-action-status');
  if (!btn || !statusEl) return;
  btn.disabled = true;
  btn.textContent = '⏳ Pushing…';
  statusEl.innerHTML = '<div class="info-box">🔄 Writing generated files and pushing branch…</div>';

  // Build a flat map of generated files from reportData
  const data = state.code.reportData || {};
  const generatedFiles = {};
  for (const snippet of (data.code_snippets || [])) {
    if (snippet.file && snippet.code) generatedFiles[snippet.file] = snippet.code;
  }
  for (const test of (data.unit_tests || [])) {
    if (test.file && test.code) generatedFiles[test.file] = test.code;
  }

  try {
    const result = await apiPost('/api/git/push', {
      clonedPath: state.code.clonedPath,
      storyIds: state.code.selectedIds,
      generatedFiles,
      token: state.code.gitConfig.token,
      repoUrl: state.code.gitConfig.repoUrl,
      commitMessage: `feat: AI-generated code for ${state.code.selectedIds.join(', ')} [AADP]`
    });
    state.code.pushedBranch = result.branch;
    statusEl.innerHTML = `<div class="success-box">✓ Branch <strong>${result.branch}</strong> pushed to origin.</div>`;
    btn.textContent = '✓ Pushed';
    // Enable PR button
    const prBtn = document.getElementById('btn-create-pr');
    if (prBtn) prBtn.disabled = false;
  } catch (err) {
    statusEl.innerHTML = `<div class="error-box">⚠ ${err.message}</div>`;
    btn.disabled = false;
    btn.textContent = '🚀 Push Generated Code';
  }
}

async function handleCreatePR() {
  const btn = document.getElementById('btn-create-pr');
  const statusEl = document.getElementById('git-action-status');
  if (!btn || !statusEl) return;
  btn.disabled = true;
  btn.textContent = '⏳ Creating PR…';
  statusEl.innerHTML = '<div class="info-box">🔄 Opening pull request on GitHub…</div>';

  const pr = (state.code.reportData || {}).pr_summary || {};
  try {
    const result = await apiPost('/api/git/pr', {
      repoUrl: state.code.gitConfig.repoUrl,
      token: state.code.gitConfig.token,
      branch: state.code.pushedBranch,
      baseBranch: state.code.gitConfig.branch,
      title: pr.title || `feat: AI-generated code for ${state.code.selectedIds.join(', ')}`,
      body: pr.description || 'Generated by AADP Code Generation Agent.'
    });
    statusEl.innerHTML = `<div class="success-box">✓ PR <strong>#${result.prNumber}</strong> created — <a href="${result.prUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--accent)">${result.prUrl}</a></div>`;
    btn.textContent = `✓ PR #${result.prNumber}`;
  } catch (err) {
    statusEl.innerHTML = `<div class="error-box">⚠ ${err.message}</div>`;
    btn.disabled = false;
    btn.textContent = '🔁 Create Pull Request';
  }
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
//  REVIEW AGENT
// ============================================================
async function renderReviewStep1() {
  document.getElementById('panel-body').innerHTML = '<div class="fadein"><div class="info-box">Loading review artifacts…</div></div>';
  document.getElementById('panel-ftr').innerHTML = '';
  try {
    const result = await apiGet('/api/review-agent/items');
    state.review.items = result.items || [];
  } catch {
    state.review.items = [];
  }
  state.review.selectedIds = [];
  const typeIcon = { architecture: '🏗️', adr: '📋', code: '⚙️', tests: '🧪' };
  const html = state.review.items
    .map(
      (item) =>
        `<div class="epic-item" id="review-${item.id}" onclick="toggleItemSelection('review','${item.id}')"><div class="epic-chk" id="review-chk-${item.id}"></div><div style="flex:1"><div class="epic-key">${item.id}</div><div class="epic-summary">${item.title}</div><div class="epic-meta"><span class="card-tag">${typeIcon[item.type] || '📄'} ${item.type}</span><span class="card-tag">${item.source}</span><span class="epill p-medium">${item.status}</span></div></div></div>`
    )
    .join('');
  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="info-box">Select artifacts to review — checks architecture conformance, ADR adherence, API contract compliance, and code quality standards.</div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;"><span style="font-family:var(--mono);font-size:10px;color:var(--text3)">${state.review.items.length} ARTIFACTS</span><button class="btn-exp" onclick="selectAllItems('review')" style="padding:4px 10px;font-size:10px;">Select All</button></div>
      ${html}
    </div>`;
  document.getElementById('panel-ftr').innerHTML = `<span style="font-family:var(--mono);font-size:10px;color:var(--text3)">SonarQube · ADR Check · OpenAPI Validation</span><button class="btn btn-primary" id="gen-btn" disabled onclick="goToStep(2)">Review Artifacts →</button>`;
}

function renderReviewStep2() {
  const ids = state.review.selectedIds;
  renderProgressList('review', `<div style="background:var(--bg2);border:1px solid rgba(0,217,166,0.2);border-radius:8px;padding:11px 13px;margin-bottom:18px;"><div class="epic-key">${ids.length} artifacts selected</div><div class="epic-summary">${ids.join(' · ')}</div></div>`);
  runGenAnimation(
    'review',
    () => apiPost('/api/review-agent/generate', { itemIds: ids }),
    (result) => {
      state.review.reportData = result.review;
      state.review.reportSource = result.source;
    }
  );
}

function renderReviewStep3() {
  const data = state.review.reportData;
  if (!data) return;
  const arch = data.arch_review || {};
  const code = data.code_review || {};
  const checks = data.compliance_checks || [];
  const summary = data.summary || {};

  const archCatsHtml = (arch.categories || [])
    .map((cat) => `<div class="story-card" style="margin-bottom:8px"><div style="display:flex;justify-content:space-between;align-items:center"><div class="story-title">${cat.name}</div><div style="display:flex;gap:6px"><span class="sp-badge">${cat.score}/100</span><span class="epill ${cat.status === 'Pass' ? 'p-medium' : 'p-high'}">${cat.status}</span></div></div>${(cat.violations || []).map((v) => `<div class="ac-item" style="margin-top:6px"><span class="kw">${v.severity}</span> ${escapeHtml(v.description)}</div>`).join('')}</div>`)
    .join('');

  const violationsHtml = (code.violations || [])
    .map((v) => `<div class="ac-item"><span class="kw">${v.severity}</span> [${v.rule}] ${escapeHtml(v.file)}:${v.line} — ${escapeHtml(v.message)}</div>`)
    .join('');

  const checksHtml = checks
    .map((c) => `<div class="sprint-row"><span class="epill ${c.status === 'Pass' ? 'p-medium' : c.status === 'Warning' ? 'p-high' : 'p-critical'}">${c.status}</span><span style="flex:1;margin-left:8px">${c.check}</span><span style="font-family:var(--mono);font-size:10px;color:var(--text3)">${c.value}</span></div>`)
    .join('');

  const sa = code.static_analysis || {};
  const metrics = sa.metrics || {};

  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="jira-banner">✓ Review complete (${state.review.reportSource === 'llm' ? 'LLM' : 'Mock'}) — Verdict: ${summary.overall_verdict || '—'}</div>

      <div class="report-sec"><div class="report-sec-hdr">Review Summary</div>
        <div class="stats-grid">
          <div class="stat-card"><div class="stat-val">${summary.arch_score || arch.score || '—'}</div><div class="stat-lbl">Arch Score</div></div>
          <div class="stat-card"><div class="stat-val">${summary.code_score || code.score || '—'}</div><div class="stat-lbl">Code Score</div></div>
          <div class="stat-card"><div class="stat-val">${summary.high_violations || 0}</div><div class="stat-lbl">High Issues</div></div>
          <div class="stat-card"><div class="stat-val">${summary.total_violations || 0}</div><div class="stat-lbl">Total Issues</div></div>
        </div>
        ${(summary.conditions || []).length ? `<div class="ac-list" style="margin-top:8px">${(summary.conditions || []).map((c) => `<div class="ac-item">⚠ ${escapeHtml(c)}</div>`).join('')}</div>` : ''}
      </div>

      <div class="report-sec"><div class="report-sec-hdr">Architecture Review — ${arch.overall_verdict || ''} (${arch.score || '—'}/${arch.max_score || 100})</div>${archCatsHtml}</div>

      <div class="report-sec"><div class="report-sec-hdr">Code Quality — ${sa.tool || 'SonarQube'} · ${sa.quality_gate || '—'}</div>
        <div class="stats-grid" style="margin-bottom:10px">
          <div class="stat-card"><div class="stat-val">${metrics.bugs || 0}</div><div class="stat-lbl">Bugs</div></div>
          <div class="stat-card"><div class="stat-val">${metrics.vulnerabilities || 0}</div><div class="stat-lbl">Vulnerabilities</div></div>
          <div class="stat-card"><div class="stat-val">${metrics.coverage || '—'}</div><div class="stat-lbl">Coverage</div></div>
          <div class="stat-card"><div class="stat-val">${metrics.code_smells || 0}</div><div class="stat-lbl">Code Smells</div></div>
        </div>
        ${violationsHtml ? `<div class="ac-list">${violationsHtml}</div>` : ''}
      </div>

      <div class="report-sec"><div class="report-sec-hdr">Compliance Checks (${checks.length})</div><div class="sprint-rows">${checksHtml}</div></div>

      <div class="report-sec"><div class="report-sec-hdr">Export & Share</div><div class="report-actions"><button class="btn-exp primary" onclick="exportPDF()">⬇ Export PDF</button><button class="btn-exp" onclick="alert('Review posted to GitHub PR (simulated)')">🔗 Post to GitHub PR</button><button class="btn-exp" onclick="alert('Email sent (simulated)')">✉ Email to Team</button></div></div>
    </div>`;
  document.getElementById('panel-ftr').innerHTML = '<button class="btn btn-ghost" onclick="goToStep(1)">← Review different artifacts</button><button class="btn btn-primary" onclick="closePanel()">Done ✓</button>';
}

// ============================================================
//  SECURITY AGENT
// ============================================================
async function renderSecurityStep1() {
  document.getElementById('panel-body').innerHTML = '<div class="fadein"><div class="info-box">Loading security scan targets…</div></div>';
  document.getElementById('panel-ftr').innerHTML = '';
  try {
    const result = await apiGet('/api/security-agent/items');
    state.security.items = result.items || [];
  } catch {
    state.security.items = [];
  }
  state.security.selectedIds = [];
  const typeIcon = { architecture: '🏗️', code: '⚙️', iac: '☸', container: '🐳', config: '⚡' };
  const html = state.security.items
    .map(
      (item) =>
        `<div class="epic-item" id="security-${item.id}" onclick="toggleItemSelection('security','${item.id}')"><div class="epic-chk" id="security-chk-${item.id}"></div><div style="flex:1"><div class="epic-key">${item.id}</div><div class="epic-summary">${item.title}</div><div class="epic-meta"><span class="card-tag">${typeIcon[item.type] || '🔒'} ${item.type}</span><span class="card-tag">${item.source}</span><span class="epill p-medium">${item.status}</span></div></div></div>`
    )
    .join('');
  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="info-box">Select artifacts to scan — performs STRIDE threat modeling, SAST/DAST, container CVE scanning, OWASP Top 10 checks, and IaC security review.</div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;"><span style="font-family:var(--mono);font-size:10px;color:var(--text3)">${state.security.items.length} TARGETS</span><button class="btn-exp" onclick="selectAllItems('security')" style="padding:4px 10px;font-size:10px;">Select All</button></div>
      ${html}
    </div>`;
  document.getElementById('panel-ftr').innerHTML = `<span style="font-family:var(--mono);font-size:10px;color:var(--text3)">STRIDE · Semgrep · Trivy · OWASP</span><button class="btn btn-primary" id="gen-btn" disabled onclick="goToStep(2)">Run Security Scan →</button>`;
}

function renderSecurityStep2() {
  const ids = state.security.selectedIds;
  renderProgressList('security', `<div style="background:var(--bg2);border:1px solid rgba(0,217,166,0.2);border-radius:8px;padding:11px 13px;margin-bottom:18px;"><div class="epic-key">${ids.length} targets selected</div><div class="epic-summary">${ids.join(' · ')}</div></div>`);
  runGenAnimation(
    'security',
    () => apiPost('/api/security-agent/generate', { itemIds: ids }),
    (result) => {
      state.security.reportData = result.security;
      state.security.reportSource = result.source;
    }
  );
}

function renderSecurityStep3() {
  const data = state.security.reportData;
  if (!data) return;
  const tm = data.threat_model || {};
  const scorecard = data.scorecard || {};
  const sast = data.sast_findings || {};
  const container = data.container_scan || {};
  const owasp = data.owasp_compliance || {};

  const threatsHtml = (tm.threats || [])
    .map((t) => `<div class="story-card" style="margin-bottom:8px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px"><div class="story-id">${t.id}</div><div style="display:flex;gap:4px"><span class="epill ${t.risk_level === 'High' ? 'p-high' : t.risk_level === 'Critical' ? 'p-critical' : 'p-medium'}">${t.risk_level}</span><span class="card-tag">${t.category}</span></div></div><div class="story-title">${t.component}</div><div class="story-narrative">${escapeHtml(t.description)}</div><div class="ac-item" style="margin-top:4px">✓ ${escapeHtml(t.mitigation)}</div></div>`)
    .join('');

  const owaspHtml = (owasp.checks || [])
    .map((c) => `<div class="sprint-row"><span class="epill ${c.status === 'Pass' ? 'p-medium' : c.status === 'Warning' ? 'p-high' : 'p-critical'}">${c.status}</span><span style="flex:1;margin-left:8px">${c.category}</span></div>`)
    .join('');

  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="jira-banner">✓ Security assessment complete (${state.security.reportSource === 'llm' ? 'LLM' : 'Mock'}) — Risk: ${scorecard.risk_level || scorecard.overall_risk || '—'}</div>

      <div class="report-sec"><div class="report-sec-hdr">Security Scorecard</div>
        <div class="stats-grid">
          <div class="stat-card"><div class="stat-val">${scorecard.overall_score || '—'}</div><div class="stat-lbl">Score</div></div>
          <div class="stat-card"><div class="stat-val">${(tm.threats || []).filter((t) => t.risk_level === 'High' || t.risk_level === 'Critical').length}</div><div class="stat-lbl">High/Crit Threats</div></div>
          <div class="stat-card"><div class="stat-val">${sast.critical_findings || sast.findings?.filter?.((f) => f.severity === 'Critical')?.length || 0}</div><div class="stat-lbl">SAST Critical</div></div>
          <div class="stat-card"><div class="stat-val">${container.critical_cves || 0}</div><div class="stat-lbl">Critical CVEs</div></div>
        </div>
      </div>

      <div class="report-sec"><div class="report-sec-hdr">STRIDE Threat Model — ${tm.title || ''} (${(tm.threats || []).length} threats)</div>${threatsHtml}</div>

      ${owaspHtml ? `<div class="report-sec"><div class="report-sec-hdr">OWASP Top 10 Compliance</div><div class="sprint-rows">${owaspHtml}</div></div>` : ''}

      <div class="report-sec"><div class="report-sec-hdr">Export & Share</div><div class="report-actions"><button class="btn-exp primary" onclick="exportPDF()">⬇ Export PDF</button><button class="btn-exp" onclick="alert('Security report filed to Jira (simulated)')">🔗 File to Jira</button><button class="btn-exp" onclick="alert('Email sent (simulated)')">✉ Email Security Team</button></div></div>
    </div>`;
  document.getElementById('panel-ftr').innerHTML = '<button class="btn btn-ghost" onclick="goToStep(1)">← Scan different artifacts</button><button class="btn btn-primary" onclick="closePanel()">Done ✓</button>';
}

// ============================================================
//  DOCUMENTATION AGENT
// ============================================================
async function renderDocStep1() {
  document.getElementById('panel-body').innerHTML = '<div class="fadein"><div class="info-box">Loading documentation sources…</div></div>';
  document.getElementById('panel-ftr').innerHTML = '';
  try {
    const result = await apiGet('/api/doc-agent/items');
    state.doc.items = result.items || [];
  } catch {
    state.doc.items = [];
  }
  state.doc.selectedIds = [];
  const typeIcon = { stories: '📋', architecture: '🏗️', api_spec: '📡', code: '⚙️', deployment: '🚀', monitoring: '🔎' };
  const html = state.doc.items
    .map(
      (item) =>
        `<div class="epic-item" id="doc-${item.id}" onclick="toggleItemSelection('doc','${item.id}')"><div class="epic-chk" id="doc-chk-${item.id}"></div><div style="flex:1"><div class="epic-key">${item.id}</div><div class="epic-summary">${item.title}</div><div class="epic-meta"><span class="card-tag">${typeIcon[item.type] || '📄'} ${item.type}</span><span class="card-tag">${item.source}</span><span class="epill p-medium">${item.status}</span></div></div></div>`
    )
    .join('');
  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="info-box">Select sources to document — generates API reference, runbooks, architecture wiki pages, release notes, and onboarding guides.</div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;"><span style="font-family:var(--mono);font-size:10px;color:var(--text3)">${state.doc.items.length} SOURCES</span><button class="btn-exp" onclick="selectAllItems('doc')" style="padding:4px 10px;font-size:10px;">Select All</button></div>
      ${html}
    </div>`;
  document.getElementById('panel-ftr').innerHTML = `<span style="font-family:var(--mono);font-size:10px;color:var(--text3)">Confluence · Markdown · OpenAPI Docs</span><button class="btn btn-primary" id="gen-btn" disabled onclick="goToStep(2)">Generate Docs →</button>`;
}

function renderDocStep2() {
  const ids = state.doc.selectedIds;
  renderProgressList('doc', `<div style="background:var(--bg2);border:1px solid rgba(0,217,166,0.2);border-radius:8px;padding:11px 13px;margin-bottom:18px;"><div class="epic-key">${ids.length} sources selected</div><div class="epic-summary">${ids.join(' · ')}</div></div>`);
  runGenAnimation(
    'doc',
    () => apiPost('/api/doc-agent/generate', { itemIds: ids }),
    (result) => {
      state.doc.reportData = result.documentation;
      state.doc.reportSource = result.source;
    }
  );
}

function renderDocStep3() {
  const data = state.doc.reportData;
  if (!data) return;
  const api = data.api_docs || {};
  const runbooks = data.runbooks || [];
  const wikiPages = data.wiki_pages || [];
  const releaseNotes = data.release_notes || {};
  const onboarding = data.onboarding || {};

  const endpointsHtml = (api.endpoints || [])
    .map((group) => `<div style="margin-bottom:10px"><div style="font-family:var(--mono);font-size:10px;color:var(--text3);margin-bottom:4px">${group.group}</div>${(group.endpoints || []).map((ep) => `<div class="sprint-row"><span class="kw" style="min-width:45px;text-align:center">${ep.method}</span><span style="flex:1;margin-left:8px;font-family:var(--mono);font-size:11px">${ep.path}</span><span style="font-size:10px;color:var(--text3)">${ep.summary}</span></div>`).join('')}</div>`)
    .join('');

  const runbooksHtml = runbooks
    .map((rb) => `<div class="story-card" style="margin-bottom:8px"><div class="story-id">${rb.id}</div><div class="story-title">${rb.title}</div><div class="epic-meta"><span class="card-tag">${rb.service}</span></div></div>`)
    .join('');

  const wikiHtml = wikiPages
    .map((p) => `<div class="sprint-row"><span class="card-tag">${p.type || p.space || 'Wiki'}</span><span style="flex:1;margin-left:8px">${p.title || p.page_title}</span></div>`)
    .join('');

  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="jira-banner">✓ Documentation generated (${state.doc.reportSource === 'llm' ? 'LLM' : 'Mock'}) — ${runbooks.length} runbooks · ${wikiPages.length} wiki pages</div>

      <div class="report-sec"><div class="report-sec-hdr">API Reference — ${api.title || ''} (${api.version || ''})</div>
        <div class="story-card" style="margin-bottom:10px"><div class="epic-meta"><span class="card-tag">Base URL: ${api.base_url || '—'}</span><span class="card-tag">Auth: ${api.authentication || '—'}</span></div></div>
        ${endpointsHtml}
      </div>

      ${runbooksHtml ? `<div class="report-sec"><div class="report-sec-hdr">Operational Runbooks (${runbooks.length})</div>${runbooksHtml}</div>` : ''}

      ${wikiHtml ? `<div class="report-sec"><div class="report-sec-hdr">Architecture Wiki Pages (${wikiPages.length})</div><div class="sprint-rows">${wikiHtml}</div></div>` : ''}

      ${releaseNotes.version ? `<div class="report-sec"><div class="report-sec-hdr">Release Notes — ${releaseNotes.version || ''}</div><div class="story-card"><div class="story-narrative">${releaseNotes.summary || ''}</div></div></div>` : ''}

      <div class="report-sec"><div class="report-sec-hdr">Export & Share</div><div class="report-actions"><button class="btn-exp primary" onclick="exportPDF()">⬇ Export PDF</button><button class="btn-exp" onclick="alert('Published to Confluence (simulated)')">📄 Publish to Confluence</button><button class="btn-exp" onclick="alert('Email sent (simulated)')">✉ Email to Team</button></div></div>
    </div>`;
  document.getElementById('panel-ftr').innerHTML = '<button class="btn btn-ghost" onclick="goToStep(1)">← Select different sources</button><button class="btn btn-primary" onclick="closePanel()">Done ✓</button>';
}

// ============================================================
//  RELEASE MANAGEMENT AGENT
// ============================================================
async function renderReleaseStep1() {
  document.getElementById('panel-body').innerHTML = '<div class="fadein"><div class="info-box">Loading release signals…</div></div>';
  document.getElementById('panel-ftr').innerHTML = '';
  try {
    const result = await apiGet('/api/release-agent/items');
    state.release.items = result.items || [];
  } catch {
    state.release.items = [];
  }
  state.release.selectedIds = [];
  const statusColor = { Complete: 'var(--accent)', Approved: 'var(--accent)', 'In Progress': 'var(--amber)' };
  const html = state.release.items
    .map(
      (item) =>
        `<div class="epic-item" id="release-${item.id}" onclick="toggleItemSelection('release','${item.id}')"><div class="epic-chk" id="release-chk-${item.id}"></div><div style="flex:1"><div class="epic-key">${item.id}</div><div class="epic-summary">${item.title}</div><div class="epic-meta"><span class="card-tag">${item.type}</span><span class="card-tag">${item.source}</span><span class="epill" style="background:${(statusColor[item.status] || 'var(--text3)')}22;color:${statusColor[item.status] || 'var(--text3)'}">${item.status}</span></div></div></div>`
    )
    .join('');
  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="info-box">Select release signals — aggregates quality gates, security posture, readiness checklist and generates changelog, go/no-go decision, and stakeholder notifications.</div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;"><span style="font-family:var(--mono);font-size:10px;color:var(--text3)">${state.release.items.length} SIGNALS</span><button class="btn-exp" onclick="selectAllItems('release')" style="padding:4px 10px;font-size:10px;">Select All</button></div>
      ${html}
    </div>`;
  document.getElementById('panel-ftr').innerHTML = `<span style="font-family:var(--mono);font-size:10px;color:var(--text3)">SemVer · Changelog · Canary · Blue-Green</span><button class="btn btn-primary" id="gen-btn" disabled onclick="goToStep(2)">Assess Release Readiness →</button>`;
}

function renderReleaseStep2() {
  const ids = state.release.selectedIds;
  renderProgressList('release', `<div style="background:var(--bg2);border:1px solid rgba(0,217,166,0.2);border-radius:8px;padding:11px 13px;margin-bottom:18px;"><div class="epic-key">${ids.length} signals selected</div><div class="epic-summary">${ids.join(' · ')}</div></div>`);
  runGenAnimation(
    'release',
    () => apiPost('/api/release-agent/generate', { itemIds: ids }),
    (result) => {
      state.release.reportData = result.release;
      state.release.reportSource = result.source;
    }
  );
}

function renderReleaseStep3() {
  const data = state.release.reportData;
  if (!data) return;
  const checklist = data.readiness_checklist || {};
  const scorecard = data.scorecard || {};
  const changelog = data.changelog || {};
  const rollback = data.rollback_strategy || {};

  const checkCatsHtml = (checklist.categories || [])
    .map((cat) => {
      const itemsHtml = (cat.items || [])
        .map((item) => `<div class="sprint-row"><span class="epill ${item.status === 'Pass' ? 'p-medium' : item.status === 'Warning' ? 'p-high' : 'p-critical'}">${item.status}</span><span style="flex:1;margin-left:8px">${item.check}</span><span style="font-family:var(--mono);font-size:10px;color:var(--text3)">${item.value}</span></div>`)
        .join('');
      return `<div style="margin-bottom:12px"><div style="font-family:var(--mono);font-size:10px;color:var(--text3);margin-bottom:6px">${cat.name}</div><div class="sprint-rows">${itemsHtml}</div></div>`;
    })
    .join('');

  const breakdownHtml = (scorecard.breakdown || [])
    .map((b) => `<div class="sprint-row"><span style="flex:1">${b.category}</span><span class="sp-badge">${b.score}/100</span><span style="font-family:var(--mono);font-size:10px;color:var(--text3);margin-left:6px">×${b.weight}%</span></div>`)
    .join('');

  const blockersHtml = (scorecard.blocking_items || [])
    .map((b) => `<div class="ac-item"><span class="kw">${b.severity}</span> ${escapeHtml(b.description)} — <em>${b.owner}</em></div>`)
    .join('');

  const changelogHtml = Object.entries(changelog)
    .filter(([k, v]) => Array.isArray(v) && v.length > 0 && k !== 'version' && k !== 'release_date')
    .map(([key, items]) => `<div style="margin-bottom:8px"><div style="font-family:var(--mono);font-size:10px;color:var(--text3);text-transform:uppercase;margin-bottom:4px">${key}</div>${items.map((i) => `<div class="ac-item">${escapeHtml(typeof i === 'string' ? i : i.description || JSON.stringify(i))}</div>`).join('')}</div>`)
    .join('');

  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="jira-banner">✓ Release assessed (${state.release.reportSource === 'llm' ? 'LLM' : 'Mock'}) — ${checklist.version || ''} · Verdict: ${scorecard.verdict || '—'}</div>

      <div class="report-sec"><div class="report-sec-hdr">Release Scorecard</div>
        <div class="stats-grid" style="margin-bottom:10px">
          <div class="stat-card"><div class="stat-val">${scorecard.overall_score || '—'}</div><div class="stat-lbl">Overall Score</div></div>
          <div class="stat-card"><div class="stat-val">${scorecard.verdict || '—'}</div><div class="stat-lbl">Verdict</div></div>
          <div class="stat-card"><div class="stat-val">${(scorecard.blocking_items || []).length}</div><div class="stat-lbl">Blockers</div></div>
          <div class="stat-card"><div class="stat-val">${checklist.target_date || '—'}</div><div class="stat-lbl">Target Date</div></div>
        </div>
        ${blockersHtml ? `<div class="ac-list">${blockersHtml}</div>` : ''}
        <div class="sprint-rows" style="margin-top:8px">${breakdownHtml}</div>
      </div>

      <div class="report-sec"><div class="report-sec-hdr">Readiness Checklist — ${checklist.title || ''}</div>${checkCatsHtml}</div>

      ${changelogHtml ? `<div class="report-sec"><div class="report-sec-hdr">Changelog — ${changelog.version || ''}</div>${changelogHtml}</div>` : ''}

      ${rollback.strategy ? `<div class="report-sec"><div class="report-sec-hdr">Rollback Strategy</div><div class="story-card"><div class="story-title">${rollback.strategy || ''}</div><div class="story-narrative">${rollback.description || ''}</div></div></div>` : ''}

      <div class="report-sec"><div class="report-sec-hdr">Export & Share</div><div class="report-actions"><button class="btn-exp primary" onclick="exportPDF()">⬇ Export PDF</button><button class="btn-exp" onclick="alert('Stakeholders notified (simulated)')">✉ Notify Stakeholders</button><button class="btn-exp" onclick="alert('Release tagged in GitHub (simulated)')">🏷 Tag Release</button></div></div>
    </div>`;
  document.getElementById('panel-ftr').innerHTML = '<button class="btn btn-ghost" onclick="goToStep(1)">← Select different signals</button><button class="btn btn-primary" onclick="closePanel()">Done ✓</button>';
}

// ============================================================
//  COMPLIANCE AGENT
// ============================================================
async function renderComplianceStep1() {
  document.getElementById('panel-body').innerHTML = '<div class="fadein"><div class="info-box">Loading compliance sources…</div></div>';
  document.getElementById('panel-ftr').innerHTML = '';
  try {
    const result = await apiGet('/api/compliance-agent/items');
    state.compliance.items = result.items || [];
  } catch {
    state.compliance.items = [];
  }
  state.compliance.selectedIds = [];
  const typeIcon = { architecture: '🏗️', code: '⚙️', security: '🔒', test_results: '🧪', deployment: '🚀', review: '✅' };
  const html = state.compliance.items
    .map(
      (item) =>
        `<div class="epic-item" id="compliance-${item.id}" onclick="toggleItemSelection('compliance','${item.id}')"><div class="epic-chk" id="compliance-chk-${item.id}"></div><div style="flex:1"><div class="epic-key">${item.id}</div><div class="epic-summary">${item.title}</div><div class="epic-meta"><span class="card-tag">${typeIcon[item.type] || '📄'} ${item.type}</span><span class="card-tag">${item.source}</span><span class="epill p-medium">${item.status}</span></div></div></div>`
    )
    .join('');
  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="info-box">Select compliance sources — maps to SOC 2, GDPR, FCC/3GPP regulations, generates audit trail, enforces policies, and packages evidence.</div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;"><span style="font-family:var(--mono);font-size:10px;color:var(--text3)">${state.compliance.items.length} SOURCES</span><button class="btn-exp" onclick="selectAllItems('compliance')" style="padding:4px 10px;font-size:10px;">Select All</button></div>
      ${html}
    </div>`;
  document.getElementById('panel-ftr').innerHTML = `<span style="font-family:var(--mono);font-size:10px;color:var(--text3)">SOC 2 · GDPR · 3GPP · Audit</span><button class="btn btn-primary" id="gen-btn" disabled onclick="goToStep(2)">Assess Compliance →</button>`;
}

function renderComplianceStep2() {
  const ids = state.compliance.selectedIds;
  renderProgressList('compliance', `<div style="background:var(--bg2);border:1px solid rgba(0,217,166,0.2);border-radius:8px;padding:11px 13px;margin-bottom:18px;"><div class="epic-key">${ids.length} sources selected</div><div class="epic-summary">${ids.join(' · ')}</div></div>`);
  runGenAnimation(
    'compliance',
    () => apiPost('/api/compliance-agent/generate', { itemIds: ids }),
    (result) => {
      state.compliance.reportData = result.compliance;
      state.compliance.reportSource = result.source;
    }
  );
}

function renderComplianceStep3() {
  const data = state.compliance.reportData;
  if (!data) return;
  const regMap = data.regulatory_mapping || {};
  const auditTrail = data.audit_trail || {};

  const frameworksHtml = (regMap.frameworks || [])
    .map((fw) => {
      const controlsHtml = (fw.controls || [])
        .map((c) => `<div class="sprint-row"><span class="epill ${c.status === 'Pass' ? 'p-medium' : c.status === 'Warning' ? 'p-high' : 'p-critical'}">${c.status}</span><span style="flex:1;margin-left:8px"><strong>${c.id}</strong> ${c.name}</span><span style="font-size:10px;color:var(--text3);max-width:200px;overflow:hidden;text-overflow:ellipsis">${escapeHtml(c.evidence || '')}</span></div>`)
        .join('');
      return `<div class="story-card" style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><div class="story-title">${fw.name}</div><div style="display:flex;gap:6px"><span class="epill ${fw.status === 'Compliant' ? 'p-medium' : 'p-high'}">${fw.status}</span><span style="font-family:var(--mono);font-size:10px;color:var(--text3)">${fw.controls_passed}/${fw.controls_assessed} controls</span></div></div><div class="sprint-rows">${controlsHtml}</div></div>`;
    })
    .join('');

  const auditHtml = (auditTrail.entries || [])
    .map((e) => `<div class="sprint-row"><span style="font-family:var(--mono);font-size:10px;color:var(--text3);min-width:160px">${e.timestamp?.replace('T', ' ').replace('Z', '')}</span><span class="card-tag" style="margin:0 6px">${e.actor}</span><span style="flex:1">${e.action}</span><span class="epill p-medium" style="font-size:9px">${e.approval || '—'}</span></div>`)
    .join('');

  const passedFrameworks = (regMap.frameworks || []).filter((f) => f.status === 'Compliant').length;
  const totalFrameworks = (regMap.frameworks || []).length;

  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="jira-banner">✓ Compliance assessed (${state.compliance.reportSource === 'llm' ? 'LLM' : 'Mock'}) — ${passedFrameworks}/${totalFrameworks} frameworks compliant</div>

      <div class="report-sec"><div class="report-sec-hdr">Compliance Summary</div>
        <div class="stats-grid">
          ${(regMap.frameworks || []).map((fw) => `<div class="stat-card"><div class="stat-val" style="font-size:14px">${fw.status === 'Compliant' ? '✓' : '⚠'}</div><div class="stat-lbl">${fw.name}</div></div>`).join('')}
        </div>
      </div>

      <div class="report-sec"><div class="report-sec-hdr">Regulatory Mapping — ${regMap.title || ''}</div>${frameworksHtml}</div>

      ${auditHtml ? `<div class="report-sec"><div class="report-sec-hdr">Audit Trail — ${auditTrail.title || ''}</div><div class="sprint-rows">${auditHtml}</div></div>` : ''}

      <div class="report-sec"><div class="report-sec-hdr">Export & Share</div><div class="report-actions"><button class="btn-exp primary" onclick="exportPDF()">⬇ Export Audit Bundle</button><button class="btn-exp" onclick="alert('Compliance report filed (simulated)')">📋 File Compliance Report</button><button class="btn-exp" onclick="alert('CAB notification sent (simulated)')">🏛 Notify CAB</button></div></div>
    </div>`;
  document.getElementById('panel-ftr').innerHTML = '<button class="btn btn-ghost" onclick="goToStep(1)">← Select different sources</button><button class="btn btn-primary" onclick="closePanel()">Done ✓</button>';
}

// ============================================================
//  PERFORMANCE ENGINEERING AGENT
// ============================================================
async function renderPerfStep1() {
  document.getElementById('panel-body').innerHTML = '<div class="fadein"><div class="info-box">Loading performance sources…</div></div>';
  document.getElementById('panel-ftr').innerHTML = '';
  try {
    const result = await apiGet('/api/perf-agent/items');
    state.perf.items = result.items || [];
  } catch {
    state.perf.items = [];
  }
  state.perf.selectedIds = [];
  const typeIcon = { nfrs: '📊', code: '⚙️', api_spec: '📡', metrics: '📈', monitoring: '🔎' };
  const html = state.perf.items
    .map(
      (item) =>
        `<div class="epic-item" id="perf-${item.id}" onclick="toggleItemSelection('perf','${item.id}')"><div class="epic-chk" id="perf-chk-${item.id}"></div><div style="flex:1"><div class="epic-key">${item.id}</div><div class="epic-summary">${item.title}</div><div class="epic-meta"><span class="card-tag">${typeIcon[item.type] || '⚡'} ${item.type}</span><span class="card-tag">${item.source}</span><span class="epill p-medium">${item.status}</span></div></div></div>`
    )
    .join('');
  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="info-box">Select sources to analyse — defines performance budgets, generates k6 load test scripts, models capacity, detects bottlenecks, and validates SLA compliance.</div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;"><span style="font-family:var(--mono);font-size:10px;color:var(--text3)">${state.perf.items.length} SOURCES</span><button class="btn-exp" onclick="selectAllItems('perf')" style="padding:4px 10px;font-size:10px;">Select All</button></div>
      ${html}
    </div>`;
  document.getElementById('panel-ftr').innerHTML = `<span style="font-family:var(--mono);font-size:10px;color:var(--text3)">k6 · Capacity · Bottlenecks · SLA</span><button class="btn btn-primary" id="gen-btn" disabled onclick="goToStep(2)">Analyse Performance →</button>`;
}

function renderPerfStep2() {
  const ids = state.perf.selectedIds;
  renderProgressList('perf', `<div style="background:var(--bg2);border:1px solid rgba(0,217,166,0.2);border-radius:8px;padding:11px 13px;margin-bottom:18px;"><div class="epic-key">${ids.length} sources selected</div><div class="epic-summary">${ids.join(' · ')}</div></div>`);
  runGenAnimation(
    'perf',
    () => apiPost('/api/perf-agent/generate', { itemIds: ids }),
    (result) => {
      state.perf.reportData = result.perf;
      state.perf.reportSource = result.source;
    }
  );
}

function renderPerfStep3() {
  const data = state.perf.reportData;
  if (!data) return;
  const budget = data.performance_budget || {};
  const loadTest = data.load_test_results || {};
  const bottlenecks = data.bottlenecks || [];
  const capacity = data.capacity_model || {};
  const sla = data.sla_validation || {};

  const endpointsHtml = (budget.endpoints || [])
    .map((ep) => {
      const withinBudget = ep.status === 'Within Budget';
      return `<div class="story-card" style="margin-bottom:8px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><div style="font-family:var(--mono);font-size:11px">${ep.path}</div><span class="epill ${withinBudget ? 'p-medium' : 'p-high'}">${ep.status}</span></div><div class="stats-grid" style="grid-template-columns:repeat(3,1fr)"><div class="stat-card"><div class="stat-val">${ep.actual_p50}</div><div class="stat-lbl">P50 (tgt: ${ep.target_p50})</div></div><div class="stat-card"><div class="stat-val">${ep.actual_p95}</div><div class="stat-lbl">P95 (tgt: ${ep.target_p95})</div></div><div class="stat-card"><div class="stat-val">${ep.actual_p99}</div><div class="stat-lbl">P99 (tgt: ${ep.target_p99})</div></div></div></div>`;
    })
    .join('');

  const bottlenecksHtml = (bottlenecks || [])
    .map((b) => `<div class="ac-item"><span class="kw">${b.severity || b.impact || 'Medium'}</span> ${escapeHtml(b.description || b.issue || String(b))}</div>`)
    .join('');

  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="jira-banner">✓ Performance analysed (${state.perf.reportSource === 'llm' ? 'LLM' : 'Mock'}) — ${budget.overall_status || 'Analysis complete'}</div>

      <div class="report-sec"><div class="report-sec-hdr">Performance Budget (${(budget.endpoints || []).length} endpoints)</div>${endpointsHtml}</div>

      ${loadTest.tool ? `<div class="report-sec"><div class="report-sec-hdr">Load Test Results — ${loadTest.tool} · ${loadTest.duration}</div>
        <div class="stats-grid">
          <div class="stat-card"><div class="stat-val">${loadTest.virtual_users?.max || loadTest.peak_vus || '—'}</div><div class="stat-lbl">Peak VUs</div></div>
          <div class="stat-card"><div class="stat-val">${loadTest.peak_rps || loadTest.requests_per_second || '—'}</div><div class="stat-lbl">Peak RPS</div></div>
          <div class="stat-card"><div class="stat-val">${loadTest.error_rate || '—'}</div><div class="stat-lbl">Error Rate</div></div>
          <div class="stat-card"><div class="stat-val">${loadTest.passed_thresholds || loadTest.thresholds_passed || '—'}</div><div class="stat-lbl">Thresholds</div></div>
        </div>
      </div>` : ''}

      ${bottlenecksHtml ? `<div class="report-sec"><div class="report-sec-hdr">Detected Bottlenecks (${bottlenecks.length})</div><div class="ac-list">${bottlenecksHtml}</div></div>` : ''}

      ${sla.status ? `<div class="report-sec"><div class="report-sec-hdr">SLA Validation</div><div class="story-card"><div class="story-title">${sla.status}</div><div class="story-narrative">${sla.summary || sla.details || ''}</div></div></div>` : ''}

      <div class="report-sec"><div class="report-sec-hdr">Export & Share</div><div class="report-actions"><button class="btn-exp primary" onclick="exportPDF()">⬇ Export Report</button><button class="btn-exp" onclick="alert('k6 scripts exported (simulated)')">⚡ Export k6 Scripts</button><button class="btn-exp" onclick="alert('Email sent (simulated)')">✉ Email to Team</button></div></div>
    </div>`;
  document.getElementById('panel-ftr').innerHTML = '<button class="btn btn-ghost" onclick="goToStep(1)">← Select different sources</button><button class="btn btn-primary" onclick="closePanel()">Done ✓</button>';
}

// ============================================================
//  INCIDENT MANAGEMENT AGENT
// ============================================================
async function renderIncidentStep1() {
  document.getElementById('panel-body').innerHTML = '<div class="fadein"><div class="info-box">Loading incident history…</div></div>';
  document.getElementById('panel-ftr').innerHTML = '';
  try {
    const result = await apiGet('/api/incident-agent/items');
    state.incident.items = result.items || [];
  } catch {
    state.incident.items = [];
  }
  state.incident.selectedIds = [];
  const severityColor = { 'SEV-1': 'var(--red)', 'SEV-2': 'var(--red)', 'SEV-3': 'var(--amber)', 'SEV-4': 'var(--text3)' };
  const html = state.incident.items
    .map(
      (item) =>
        `<div class="epic-item" id="incident-${item.id}" onclick="toggleItemSelection('incident','${item.id}')"><div class="epic-chk" id="incident-chk-${item.id}"></div><div style="flex:1"><div class="epic-key">${item.id}</div><div class="epic-summary">${item.title}</div><div class="epic-meta"><span class="epill" style="background:${(severityColor[item.severity] || 'var(--text3)')}22;color:${severityColor[item.severity] || 'var(--text3)'}">${item.severity}</span><span class="card-tag">${item.source}</span><span class="epill p-medium">${item.status}</span></div></div></div>`
    )
    .join('');
  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="info-box">Select incidents to analyse — generates blameless postmortems, tracks action items, identifies recurring patterns, calculates MTTD/MTTR metrics, and suggests runbook updates.</div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;"><span style="font-family:var(--mono);font-size:10px;color:var(--text3)">${state.incident.items.length} INCIDENTS</span><button class="btn-exp" onclick="selectAllItems('incident')" style="padding:4px 10px;font-size:10px;">Select All</button></div>
      ${html}
    </div>`;
  document.getElementById('panel-ftr').innerHTML = `<span style="font-family:var(--mono);font-size:10px;color:var(--text3)">Postmortem · MTTR · Pattern Analysis</span><button class="btn btn-primary" id="gen-btn" disabled onclick="goToStep(2)">Analyse Incidents →</button>`;
}

function renderIncidentStep2() {
  const ids = state.incident.selectedIds;
  renderProgressList('incident', `<div style="background:var(--bg2);border:1px solid rgba(0,217,166,0.2);border-radius:8px;padding:11px 13px;margin-bottom:18px;"><div class="epic-key">${ids.length} incidents selected</div><div class="epic-summary">${ids.join(' · ')}</div></div>`);
  runGenAnimation(
    'incident',
    () => apiPost('/api/incident-agent/generate', { incidentIds: ids }),
    (result) => {
      state.incident.reportData = result.incident;
      state.incident.reportSource = result.source;
    }
  );
}

function renderIncidentStep3() {
  const data = state.incident.reportData;
  if (!data) return;
  const pm = data.postmortem || {};
  const actionItems = data.action_items || [];
  const metrics = data.metrics || {};
  const patterns = data.patterns || [];

  const timelineHtml = (pm.timeline || [])
    .map((t) => `<div class="sprint-row"><span style="font-family:var(--mono);font-size:10px;color:var(--text3);min-width:80px">${t.time?.substring(11, 19) || ''}</span><span class="card-tag" style="margin:0 6px">${t.actor}</span><span style="flex:1;font-size:12px">${escapeHtml(t.event)}</span></div>`)
    .join('');

  const actionItemsHtml = actionItems
    .map((ai) => `<div class="story-card" style="margin-bottom:8px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px"><div class="story-id">${ai.id}</div><div style="display:flex;gap:4px"><span class="epill ${ai.priority === 'P0' ? 'p-critical' : ai.priority === 'P1' ? 'p-high' : 'p-medium'}">${ai.priority}</span><span class="card-tag">${ai.status}</span></div></div><div class="story-title">${escapeHtml(ai.title)}</div><div class="epic-meta"><span class="card-tag">Owner: ${ai.owner}</span><span class="card-tag">Due: ${ai.due_date}</span></div></div>`)
    .join('');

  const rc = pm.root_cause || {};
  const metricsHtml = metrics.mttd || metrics.mttr ? `
    <div class="stats-grid">
      ${metrics.mttd ? `<div class="stat-card"><div class="stat-val">${metrics.mttd}</div><div class="stat-lbl">MTTD</div></div>` : ''}
      ${metrics.mttr ? `<div class="stat-card"><div class="stat-val">${metrics.mttr}</div><div class="stat-lbl">MTTR</div></div>` : ''}
      ${metrics.mtta ? `<div class="stat-card"><div class="stat-val">${metrics.mtta}</div><div class="stat-lbl">MTTA</div></div>` : ''}
    </div>` : '';

  document.getElementById('panel-body').innerHTML = `
    <div class="fadein">
      <div class="jira-banner">✓ Incident analysed (${state.incident.reportSource === 'llm' ? 'LLM' : 'Mock'}) — ${pm.id || ''} · ${pm.severity || ''} · Duration: ${pm.duration || '—'}</div>

      <div class="report-sec"><div class="report-sec-hdr">Postmortem — ${pm.title || ''}</div>
        <div class="story-card">
          <div class="story-narrative" style="margin-bottom:8px">${escapeHtml(pm.impact || '')}</div>
          ${rc.description ? `<div class="ac-item" style="margin-bottom:6px"><strong>Root Cause:</strong> ${escapeHtml(rc.description)}</div>` : ''}
          ${rc.category ? `<div class="epic-meta"><span class="card-tag">Category: ${rc.category}</span></div>` : ''}
        </div>
        ${metricsHtml}
      </div>

      ${timelineHtml ? `<div class="report-sec"><div class="report-sec-hdr">Incident Timeline</div><div class="sprint-rows">${timelineHtml}</div></div>` : ''}

      ${pm.what_went_well?.length ? `<div class="report-sec"><div class="report-sec-hdr">What Went Well</div><div class="ac-list">${(pm.what_went_well || []).map((w) => `<div class="ac-item">✓ ${escapeHtml(w)}</div>`).join('')}</div></div>` : ''}

      ${pm.what_went_wrong?.length ? `<div class="report-sec"><div class="report-sec-hdr">What Went Wrong</div><div class="ac-list">${(pm.what_went_wrong || []).map((w) => `<div class="ac-item">✗ ${escapeHtml(w)}</div>`).join('')}</div></div>` : ''}

      ${actionItemsHtml ? `<div class="report-sec"><div class="report-sec-hdr">Action Items (${actionItems.length})</div>${actionItemsHtml}</div>` : ''}

      <div class="report-sec"><div class="report-sec-hdr">Export & Share</div><div class="report-actions"><button class="btn-exp primary" onclick="exportPDF()">⬇ Export Postmortem</button><button class="btn-exp" onclick="alert('Posted to Confluence (simulated)')">📄 Publish to Confluence</button><button class="btn-exp" onclick="alert('Action items filed to Jira (simulated)')">🔗 File Action Items</button></div></div>
    </div>`;
  document.getElementById('panel-ftr').innerHTML = '<button class="btn btn-ghost" onclick="goToStep(1)">← Analyse different incidents</button><button class="btn btn-primary" onclick="closePanel()">Done ✓</button>';
}

// ============================================================
//  DATA ENGINEERING AGENTS — Panel Infrastructure
// ============================================================

const deAgentConfigs = {
  'discovery': { icon: '🔍', phase: 1, color: 'teal', title: 'Data Discovery & Profiling Agent', steps: ['Connect source', 'Profile & scan', 'Catalogue report'], eyebrow: 'Phase 1 · Discover & Model' },
  'modelling': { icon: '📐', phase: 1, color: 'teal', title: 'Data Modelling Agent', steps: ['Requirements', 'Design model', 'Generate dbt'], eyebrow: 'Phase 1 · Discover & Model' },
  'governance': { icon: '🏛️', phase: 1, color: 'teal', title: 'Governance & Catalogue Agent', steps: ['Select dataset', 'Classify & tag', 'Catalogue entry'], eyebrow: 'Phase 1 · Discover & Model' },
  'pipeline-design': { icon: '🗺️', phase: 2, color: 'purple', title: 'Pipeline Design Agent', steps: ['Configure source/target', 'Design pattern', 'ADR & DAG'], eyebrow: 'Phase 2 · Build & Ingest' },
  'etl-codegen': { icon: '⚙️', phase: 2, color: 'purple', title: 'ETL / ELT Code Generation Agent', steps: ['Source-target mapping', 'Generate code', 'Review artifacts'], eyebrow: 'Phase 2 · Build & Ingest' },
  'streaming': { icon: '⚡', phase: 2, color: 'purple', title: 'Streaming Pipeline Agent', steps: ['Stream config', 'Generate topology', 'Flink job code'], eyebrow: 'Phase 2 · Build & Ingest' },
  'dq': { icon: '✅', phase: 3, color: 'amber', title: 'Data Quality Agent', steps: ['Select dataset', 'Run DQ suite', 'Quality report'], eyebrow: 'Phase 3 · Validate & Optimise' },
  'query-opt': { icon: '🚀', phase: 3, color: 'amber', title: 'Query Optimisation Agent', steps: ['Paste slow query', 'Analyse plan', 'Optimised SQL'], eyebrow: 'Phase 3 · Validate & Optimise' },
  'lineage': { icon: '🕸️', phase: 4, color: 'coral', title: 'Lineage & Impact Analysis Agent', steps: ['Select asset', 'Trace lineage', 'Impact report'], eyebrow: 'Phase 4 · Operate & Observe' },
  'de-monitoring': { icon: '📡', phase: 4, color: 'coral', title: 'Pipeline Monitoring Agent', steps: ['Select DAG', 'Health scan', 'Incident report'], eyebrow: 'Phase 4 · Operate & Observe' },
  'cost': { icon: '💰', phase: 4, color: 'coral', title: 'DataOps Cost Optimisation Agent', steps: ['Connect warehouse', 'Analyse spend', 'Savings report'], eyebrow: 'Phase 4 · Operate & Observe' },
};

function dePhColor(c) {
  const m = { teal: 'var(--accent)', purple: 'var(--purple)', amber: 'var(--amber)', coral: 'var(--red)' };
  return m[c] || 'var(--accent)';
}

function openDePanel(agentId) {
  state.de.currentAgent = agentId;
  state.de.step = 1;
  const a = deAgentConfigs[agentId];
  if (!a) return;
  document.getElementById('de-panel-eyebrow').textContent = a.eyebrow;
  document.getElementById('de-panel-eyebrow').style.color = dePhColor(a.color);
  document.getElementById('de-panel-title').textContent = a.title;
  const panel = document.querySelector('#de-overlay .panel');
  panel.className = `panel de-ac-${a.color}`;
  document.getElementById('de-overlay').classList.add('open');
  deGo(1);
}

function closeDePanel() {
  document.getElementById('de-overlay').classList.remove('open');
  setTimeout(() => { state.de.currentAgent = null; state.de.step = 1; }, 380);
}

function deRenderStepBar(n) {
  const a = deAgentConfigs[state.de.currentAgent];
  if (!a) return;
  const html = a.steps.map((s, i) => {
    const idx = i + 1;
    const cls = idx < n ? 'done' : idx === n ? 'active' : 'pending';
    const dot = idx < n ? '✓' : idx;
    return `<div class="stp ${cls}"><div class="stp-dot">${dot}</div><span class="stp-label">${s}</span></div>${i < a.steps.length - 1 ? '<div class="stp-line"></div>' : ''}`;
  }).join('');
  document.getElementById('de-step-bar').innerHTML = html;
}

function deGo(n) {
  state.de.step = n;
  deRenderStepBar(n);
  const renders = {
    'discovery': [de_s1_discovery, de_s2_discovery, de_s3_discovery],
    'modelling': [de_s1_modelling, de_s2_modelling, de_s3_modelling],
    'governance': [de_s1_governance, de_s2_governance, de_s3_governance],
    'pipeline-design': [de_s1_pipelinedesign, de_s2_pipelinedesign, de_s3_pipelinedesign],
    'etl-codegen': [de_s1_etl, de_s2_etl, de_s3_etl],
    'streaming': [de_s1_streaming, de_s2_streaming, de_s3_streaming],
    'dq': [de_s1_dq, de_s2_dq, de_s3_dq],
    'query-opt': [de_s1_queryopt, de_s2_queryopt, de_s3_queryopt],
    'lineage': [de_s1_lineage, de_s2_lineage, de_s3_lineage],
    'de-monitoring': [de_s1_monitoring, de_s2_monitoring, de_s3_monitoring],
    'cost': [de_s1_cost, de_s2_cost, de_s3_cost],
  };
  renders[state.de.currentAgent][n - 1]();
}

function deSleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function deProgHtml(steps) {
  return `<div class="de-plist">${steps.map((s, i) => `<div class="de-pi ${i === 0 ? 'running' : 'pending'}"><div class="de-pdot">${i + 1}</div><div><div class="de-plbl">${s.l}</div><div class="de-psub">${s.s}</div></div></div>`).join('')}</div>`;
}

function deRunProgress(steps, onDone) {
  document.getElementById('de-panel-ftr').innerHTML = `<span style="font-family:var(--mono);font-size:10px;color:var(--text3)">Agent running…</span><span class="de-ld"><span></span><span></span><span></span></span>`;
  const delays = steps.map(() => 700 + Math.random() * 600);
  async function animate() {
    for (let i = 0; i < steps.length; i++) {
      document.querySelectorAll('#de-panel-body .de-pi').forEach((el, j) => {
        el.className = 'de-pi ' + (j < i ? 'done' : j === i ? 'running' : 'pending');
        if (j < i) el.querySelector('.de-pdot').textContent = '✓';
        else el.querySelector('.de-pdot').textContent = j + 1;
      });
      await deSleep(delays[i]);
    }
    document.querySelectorAll('#de-panel-body .de-pi').forEach(el => { el.className = 'de-pi done'; el.querySelector('.de-pdot').textContent = '✓'; });
    await deSleep(400);
    onDone();
  }
  animate();
}

function deFtr(back, nextLabel, nextFn) {
  const backHtml = back > 0 ? `<button class="de-btn de-btn-g" onclick="deGo(${back})">← Back</button>` : `<span></span>`;
  document.getElementById('de-panel-ftr').innerHTML = `${backHtml}<button class="de-btn de-btn-p" onclick="${nextFn}">${nextLabel}</button>`;
}

// ============================================================
//  DE AGENT 1: DATA DISCOVERY & PROFILING
// ============================================================
function de_s1_discovery() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-info"><b>PoC Mode:</b> connects to mock Snowflake schema. In production uses JDBC / SQLAlchemy connectors with read-only service account credentials.</div>
    <div class="de-fg"><label class="de-fl">Source platform</label><select class="de-fi"><option>Snowflake</option><option>Postgres</option><option>BigQuery</option><option>Azure SQL</option></select></div>
    <div class="de-frow">
      <div class="de-fg"><label class="de-fl">Account / Host</label><input class="de-fi" value="telecom-prod.snowflakecomputing.com"></div>
      <div class="de-fg"><label class="de-fl">Database</label><input class="de-fi" value="TELECOM_DW"></div>
    </div>
    <div class="de-frow">
      <div class="de-fg"><label class="de-fl">Schema filter (regex)</label><input class="de-fi" value="^(BSS|OSS|CRM).*"></div>
      <div class="de-fg"><label class="de-fl">Max tables to profile</label><input class="de-fi" value="50"></div>
    </div>
    <div class="de-fg"><label class="de-fl">PII detection</label><select class="de-fi"><option>Presidio NER (recommended)</option><option>Regex patterns only</option><option>Disabled</option></select></div>
    <div class="de-fg"><label class="de-fl">Catalogue target</label><select class="de-fi"><option>OpenMetadata</option><option>Collibra</option><option>AWS Glue Catalog</option></select></div>
  </div>`;
  deFtr(0, 'Start profiling →', 'de_s2_discovery()');
}
function de_s2_discovery() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-ok">✓ Connected — found 3 schemas, 47 tables</div>
    ${deProgHtml([
      { l: 'Crawling schema metadata', s: 'INFORMATION_SCHEMA · table stats · row counts' },
      { l: 'Sampling column distributions', s: 'Min / max / mean / stddev per numeric column' },
      { l: 'Computing cardinality & null rates', s: 'Distinct value counts · null percentage per column' },
      { l: 'Running PII scanner (Presidio)', s: 'Name, phone, email, MSISDN, IMSI pattern detection' },
      { l: 'Calculating data quality scores', s: 'Completeness · uniqueness · consistency · validity' },
      { l: 'Writing catalogue entries', s: 'Pushing metadata to OpenMetadata API' },
    ])}
  </div>`;
  deFtr(1, '', '');
  deRunProgress([1, 2, 3, 4, 5, 6], () => deGo(3));
}
function de_s3_discovery() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-jira-ok">✓ 47 tables profiled · 312 columns scanned · OpenMetadata updated</div>
    <div class="de-rsec">
      <div class="de-rshdr">Summary</div>
      <div class="de-sgrid">
        <div class="de-scard"><div class="de-sval" style="color:var(--accent)">47</div><div class="de-slbl">Tables</div></div>
        <div class="de-scard"><div class="de-sval" style="color:var(--purple)">312</div><div class="de-slbl">Columns</div></div>
        <div class="de-scard"><div class="de-sval" style="color:var(--amber)">23</div><div class="de-slbl">PII columns</div></div>
        <div class="de-scard"><div class="de-sval" style="color:var(--accent)">87%</div><div class="de-slbl">Avg DQ score</div></div>
      </div>
    </div>
    <div class="de-rsec">
      <div class="de-rshdr">Column profile sample — BSS.SUBSCRIBER</div>
      <div style="overflow-x:auto;border-radius:7px;border:1px solid var(--border)">
        <table class="de-tbl">
          <tr><th>Column</th><th>Type</th><th>Null %</th><th>Cardinality</th><th>PII</th><th>DQ Score</th></tr>
          <tr><td style="color:var(--text)">MSISDN</td><td>VARCHAR(15)</td><td>0.0%</td><td>2.4M unique</td><td><span class="de-pill dp-err">PHONE</span></td><td><span class="de-pill dp-ok">98</span></td></tr>
          <tr><td style="color:var(--text)">FULL_NAME</td><td>VARCHAR(100)</td><td>1.2%</td><td>High</td><td><span class="de-pill dp-err">NAME</span></td><td><span class="de-pill dp-warn">82</span></td></tr>
          <tr><td style="color:var(--text)">PLAN_CODE</td><td>VARCHAR(20)</td><td>0.0%</td><td>47 distinct</td><td><span class="de-pill dp-info">None</span></td><td><span class="de-pill dp-ok">99</span></td></tr>
          <tr><td style="color:var(--text)">ACTIVATION_DT</td><td>TIMESTAMP_NTZ</td><td>0.4%</td><td>Range: 2018-2024</td><td><span class="de-pill dp-info">None</span></td><td><span class="de-pill dp-ok">96</span></td></tr>
          <tr><td style="color:var(--text)">CHURN_SCORE</td><td>FLOAT</td><td>8.3%</td><td>0.00 – 1.00</td><td><span class="de-pill dp-info">None</span></td><td><span class="de-pill dp-warn">79</span></td></tr>
          <tr><td style="color:var(--text)">HOME_ADDRESS</td><td>VARCHAR(200)</td><td>12.1%</td><td>High</td><td><span class="de-pill dp-err">ADDRESS</span></td><td><span class="de-pill dp-err">61</span></td></tr>
        </table>
      </div>
    </div>
    <div class="de-rsec">
      <div class="de-rshdr">Alerts</div>
      <div class="de-row-card"><div style="display:flex;gap:9px"><div class="de-lbar de-lbar-err"></div><div><div style="font-size:12px;font-weight:500;color:var(--text);margin-bottom:2px">23 PII columns without masking policy</div><div style="font-size:11px;color:var(--text3)">Tables: SUBSCRIBER, BILLING_ACCOUNT, CRM_CONTACT — requires Snowflake Dynamic Data Masking before BI access</div></div></div></div>
      <div class="de-row-card"><div style="display:flex;gap:9px"><div class="de-lbar de-lbar-warn"></div><div><div style="font-size:12px;font-weight:500;color:var(--text);margin-bottom:2px">4 tables with >10% null rate on key columns</div><div style="font-size:11px;color:var(--text3)">HOME_ADDRESS (12.1%), IMSI (11.4%), ROAMING_PROFILE (18.9%), CREDIT_SCORE (22.3%)</div></div></div></div>
    </div>
  </div>`;
  document.getElementById('de-panel-ftr').innerHTML = `<button class="de-btn de-btn-g" onclick="deGo(2)">← Back</button><div style="display:flex;gap:7px"><button class="de-expbtn">Export CSV</button><button class="de-expbtn">Push to OpenMetadata</button><button class="de-btn de-btn-p" onclick="closeDePanel()">Done ✓</button></div>`;
}

// ============================================================
//  DE AGENT 2: DATA MODELLING
// ============================================================
function de_s1_modelling() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-fg"><label class="de-fl">Business requirement</label><textarea class="de-fi" rows="3" style="resize:none">We need a 360° subscriber analytics model joining BSS billing events, CRM interactions, network usage CDRs, and plan information to support churn prediction and ARPU analysis.</textarea></div>
    <div class="de-frow">
      <div class="de-fg"><label class="de-fl">Source tables available</label><input class="de-fi" value="BSS.SUBSCRIBER, BSS.BILLING_EVENT, CRM.INTERACTION, OSS.CDR, REF.PLAN"></div>
      <div class="de-fg"><label class="de-fl">Target platform</label><select class="de-fi"><option>Snowflake</option><option>BigQuery</option><option>Databricks</option></select></div>
    </div>
    <div class="de-frow">
      <div class="de-fg"><label class="de-fl">Modelling approach</label><select class="de-fi"><option>Auto-select (recommended)</option><option>Kimball star schema</option><option>Data Vault 2.0</option><option>Wide OBT</option></select></div>
      <div class="de-fg"><label class="de-fl">Primary query pattern</label><select class="de-fi"><option>Aggregation / OLAP</option><option>Point lookups</option><option>ML feature store</option></select></div>
    </div>
    <div class="de-fg"><label class="de-fl">dbt project path</label><input class="de-fi" value="telecom_dw/models/marts/subscriber"></div>
  </div>`;
  deFtr(0, 'Design model →', 'de_s2_modelling()');
}
function de_s2_modelling() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-ok">✓ Source schemas analysed — 5 tables, 87 columns</div>
    ${deProgHtml([
      { l: 'Analysing source schema relationships', s: 'Foreign key inference · join path discovery' },
      { l: 'Selecting modelling approach', s: 'Query pattern = aggregation → Kimball star schema chosen' },
      { l: 'Designing fact and dimension tables', s: 'Grain analysis · SCD type assignment per dimension' },
      { l: 'Generating dbt staging models', s: 'Type casting · deduplication · source freshness tests' },
      { l: 'Generating dbt mart models', s: 'Fact table · 4 dimension tables · YAML schema docs' },
      { l: 'Writing model documentation', s: 'Column descriptions · accepted values · business definitions' },
    ])}
  </div>`;
  deFtr(1, '', '');
  deRunProgress([1, 2, 3, 4, 5, 6], () => deGo(3));
}
function de_s3_modelling() {
  const stgCode = `<span class="de-cm">-- models/staging/stg_subscribers.sql</span>
<span class="de-kw">WITH</span> source <span class="de-kw">AS</span> (
  <span class="de-kw">SELECT</span> * <span class="de-kw">FROM</span> {{ source(<span class="de-str">'bss'</span>, <span class="de-str">'subscriber'</span>) }}
),
renamed <span class="de-kw">AS</span> (
  <span class="de-kw">SELECT</span>
    msisdn                                    <span class="de-kw">AS</span> subscriber_key,
    full_name                                 <span class="de-kw">AS</span> subscriber_name,
    plan_code,
    <span class="de-fn">CAST</span>(activation_dt <span class="de-kw">AS</span> DATE)             <span class="de-kw">AS</span> activation_date,
    <span class="de-fn">COALESCE</span>(churn_score, <span class="de-num">0.0</span>)               <span class="de-kw">AS</span> churn_score,
    <span class="de-fn">ROW_NUMBER</span>() <span class="de-kw">OVER</span> (<span class="de-kw">PARTITION BY</span> msisdn
      <span class="de-kw">ORDER BY</span> updated_at <span class="de-kw">DESC</span>)              <span class="de-kw">AS</span> rn
  <span class="de-kw">FROM</span> source
)
<span class="de-kw">SELECT</span> * <span class="de-kw">FROM</span> renamed <span class="de-kw">WHERE</span> rn = <span class="de-num">1</span>`;

  const factCode = `<span class="de-cm">-- models/marts/fct_billing_events.sql</span>
<span class="de-kw">SELECT</span>
  {{ <span class="de-fn">dbt_utils.generate_surrogate_key</span>([<span class="de-str">'event_id'</span>]) }} <span class="de-kw">AS</span> billing_event_sk,
  s.subscriber_sk,
  p.plan_sk,
  d.date_sk,
  be.amount_usd,
  be.event_type,
  be.invoice_no
<span class="de-kw">FROM</span> {{ ref(<span class="de-str">'stg_billing_events'</span>) }} be
<span class="de-kw">LEFT JOIN</span> {{ ref(<span class="de-str">'dim_subscriber'</span>) }}  s  <span class="de-kw">USING</span> (subscriber_key)
<span class="de-kw">LEFT JOIN</span> {{ ref(<span class="de-str">'dim_plan'</span>) }}         p  <span class="de-kw">USING</span> (plan_code)
<span class="de-kw">LEFT JOIN</span> {{ ref(<span class="de-str">'dim_date'</span>) }}         d  <span class="de-kw">ON</span> be.event_date = d.date_day`;

  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-jira-ok">✓ Star schema designed — 1 fact, 4 dimensions, 6 staging models</div>
    <div class="de-rsec">
      <div class="de-rshdr">Model inventory</div>
      <div style="overflow-x:auto;border-radius:7px;border:1px solid var(--border)">
        <table class="de-tbl">
          <tr><th>Model</th><th>Layer</th><th>Grain</th><th>SCD</th><th>Row est.</th></tr>
          <tr><td style="color:var(--accent)">fct_billing_events</td><td>Mart</td><td>One row per billing event</td><td>—</td><td>18M/yr</td></tr>
          <tr><td style="color:var(--accent)">dim_subscriber</td><td>Mart</td><td>One row per subscriber</td><td>Type 2</td><td>2.4M</td></tr>
          <tr><td style="color:var(--accent)">dim_plan</td><td>Mart</td><td>One row per plan version</td><td>Type 1</td><td>47</td></tr>
          <tr><td style="color:var(--accent)">dim_date</td><td>Mart</td><td>One row per calendar day</td><td>Static</td><td>3,650</td></tr>
          <tr><td style="color:var(--text2)">stg_subscribers</td><td>Staging</td><td>Deduplicated source</td><td>—</td><td>2.4M</td></tr>
          <tr><td style="color:var(--text2)">stg_billing_events</td><td>Staging</td><td>Typed source events</td><td>—</td><td>18M/yr</td></tr>
        </table>
      </div>
    </div>
    <div class="de-rsec">
      <div class="de-rshdr">Generated dbt code</div>
      <div class="de-tabs"><span class="de-tab on" id="de-tab-stg" onclick="deModelTab('stg')">stg_subscribers.sql</span><span class="de-tab" id="de-tab-fct" onclick="deModelTab('fct')">fct_billing_events.sql</span></div>
      <div class="de-codeblock" id="de-codepane">${stgCode}</div>
    </div>
  </div>`;

  window.deModelTab = function(t) {
    document.getElementById('de-tab-stg').className = 'de-tab' + (t === 'stg' ? ' on' : '');
    document.getElementById('de-tab-fct').className = 'de-tab' + (t === 'fct' ? ' on' : '');
    document.getElementById('de-codepane').innerHTML = t === 'stg' ? stgCode : factCode;
  };
  document.getElementById('de-panel-ftr').innerHTML = `<button class="de-btn de-btn-g" onclick="deGo(2)">← Back</button><div style="display:flex;gap:7px"><button class="de-expbtn">Download dbt project</button><button class="de-btn de-btn-p" onclick="closeDePanel()">Done ✓</button></div>`;
}

// ============================================================
//  DE AGENT 3: GOVERNANCE & CATALOGUE
// ============================================================
function de_s1_governance() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-fg"><label class="de-fl">Dataset to classify</label><select class="de-fi"><option>BSS.SUBSCRIBER (2.4M rows)</option><option>CRM.INTERACTION</option><option>OSS.CDR</option><option>REF.PLAN</option></select></div>
    <div class="de-frow">
      <div class="de-fg"><label class="de-fl">Classification policy</label><select class="de-fi"><option>Telecom Enterprise (TMForum)</option><option>GDPR + TRAI</option><option>Custom policy</option></select></div>
      <div class="de-fg"><label class="de-fl">Catalogue target</label><select class="de-fi"><option>OpenMetadata</option><option>Collibra</option><option>Unity Catalog</option></select></div>
    </div>
    <div class="de-fg"><label class="de-fl">Glossary domain</label><input class="de-fi" value="Customer Management · BSS"></div>
    <div class="de-fg"><label class="de-fl">Data owner (auto-assign)</label><input class="de-fi" value="data-platform-team@telecom.com"></div>
  </div>`;
  deFtr(0, 'Classify &amp; tag →', 'de_s2_governance()');
}
function de_s2_governance() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-ok">✓ Dataset loaded — 312 columns across 8 tables in schema</div>
    ${deProgHtml([
      { l: 'Scanning column names and sample values', s: 'Pattern matching · semantic inference' },
      { l: 'Running PII classification engine', s: 'Presidio NER · regex · ML classifier ensemble' },
      { l: 'Applying sensitivity labels', s: 'Public · Internal · Confidential · Restricted' },
      { l: 'Matching to business glossary', s: 'Linking columns to TMForum entity definitions' },
      { l: 'Generating access policy recommendations', s: 'Row-level security · masking policy per sensitivity tier' },
      { l: 'Writing catalogue entry', s: 'Pushing to OpenMetadata with full metadata payload' },
    ])}
  </div>`;
  deFtr(1, '', '');
  deRunProgress([1, 2, 3, 4, 5, 6], () => deGo(3));
}
function de_s3_governance() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-jira-ok">✓ Catalogue entry created · 6 masking policies recommended · glossary linked</div>
    <div class="de-rsec">
      <div class="de-rshdr">Classification results — BSS.SUBSCRIBER</div>
      <div style="overflow-x:auto;border-radius:7px;border:1px solid var(--border)">
        <table class="de-tbl">
          <tr><th>Column</th><th>PII type</th><th>Sensitivity</th><th>Masking policy</th><th>Glossary term</th></tr>
          <tr><td style="color:var(--text)">MSISDN</td><td><span class="de-pill dp-err">Phone number</span></td><td><span class="de-pill dp-hi">Restricted</span></td><td>SHA256 hash</td><td>Subscriber ID</td></tr>
          <tr><td style="color:var(--text)">FULL_NAME</td><td><span class="de-pill dp-err">Person name</span></td><td><span class="de-pill dp-hi">Restricted</span></td><td>First name only</td><td>Customer Name</td></tr>
          <tr><td style="color:var(--text)">HOME_ADDRESS</td><td><span class="de-pill dp-err">Address</span></td><td><span class="de-pill dp-hi">Restricted</span></td><td>City only</td><td>Subscriber Address</td></tr>
          <tr><td style="color:var(--text)">PLAN_CODE</td><td><span class="de-pill dp-info">None</span></td><td><span class="de-pill dp-ok">Internal</span></td><td>No masking</td><td>Subscription Plan</td></tr>
          <tr><td style="color:var(--text)">CHURN_SCORE</td><td><span class="de-pill dp-info">None</span></td><td><span class="de-pill dp-med">Confidential</span></td><td>Null for BI role</td><td>Churn Probability</td></tr>
          <tr><td style="color:var(--text)">ACTIVATION_DT</td><td><span class="de-pill dp-info">None</span></td><td><span class="de-pill dp-ok">Internal</span></td><td>No masking</td><td>Activation Date</td></tr>
        </table>
      </div>
    </div>
    <div class="de-rsec">
      <div class="de-rshdr">Recommended Snowflake masking policy (generated)</div>
      <div class="de-codeblock"><span class="de-kw">CREATE OR REPLACE</span> MASKING POLICY msisdn_mask
  <span class="de-kw">AS</span> (val VARCHAR) <span class="de-kw">RETURNS</span> VARCHAR ->
  <span class="de-kw">CASE WHEN</span> <span class="de-fn">CURRENT_ROLE</span>() <span class="de-kw">IN</span> (<span class="de-str">'DATA_ENGINEER_ROLE'</span>, <span class="de-str">'ANALYST_RESTRICTED'</span>)
    <span class="de-kw">THEN</span> val
    <span class="de-kw">ELSE</span> <span class="de-fn">SHA2</span>(val, <span class="de-num">256</span>)
  <span class="de-kw">END</span>;

<span class="de-kw">ALTER TABLE</span> BSS.SUBSCRIBER <span class="de-kw">MODIFY COLUMN</span> MSISDN
  <span class="de-kw">SET MASKING POLICY</span> msisdn_mask;</div>
    </div>
  </div>`;
  document.getElementById('de-panel-ftr').innerHTML = `<button class="de-btn de-btn-g" onclick="deGo(2)">← Back</button><div style="display:flex;gap:7px"><button class="de-expbtn">Apply masking policies</button><button class="de-btn de-btn-p" onclick="closeDePanel()">Done ✓</button></div>`;
}

// ============================================================
//  DE AGENT 4: PIPELINE DESIGN
// ============================================================
function de_s1_pipelinedesign() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-frow">
      <div class="de-fg"><label class="de-fl">Source system</label><select class="de-fi"><option>Oracle BSS (transactional)</option><option>Salesforce CRM</option><option>REST API</option><option>Kafka topic</option></select></div>
      <div class="de-fg"><label class="de-fl">Target</label><select class="de-fi"><option>Snowflake (DW)</option><option>Databricks Delta Lake</option><option>BigQuery</option></select></div>
    </div>
    <div class="de-frow">
      <div class="de-fg"><label class="de-fl">Latency requirement</label><select class="de-fi"><option>Hourly batch (SLA: 60 min)</option><option>Daily batch</option><option>Near real-time (&lt;5 min)</option><option>Real-time (&lt;30 sec)</option></select></div>
      <div class="de-fg"><label class="de-fl">Daily change volume</label><input class="de-fi" value="~2M rows / 500MB"></div>
    </div>
    <div class="de-fg"><label class="de-fl">Source table(s)</label><input class="de-fi" value="BSS_OWNER.BILLING_EVENT, BSS_OWNER.SUBSCRIBER"></div>
    <div class="de-fg"><label class="de-fl">Orchestrator</label><select class="de-fi"><option>Apache Airflow 2.x</option><option>Prefect 2.x</option><option>Dagster</option></select></div>
  </div>`;
  deFtr(0, 'Design pipeline →', 'de_s2_pipelinedesign()');
}
function de_s2_pipelinedesign() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-ok">✓ Source/target analysed — Oracle transactional → Snowflake DW</div>
    ${deProgHtml([
      { l: 'Analysing source change characteristics', s: 'Transaction rate · table volatility · PK availability' },
      { l: 'Selecting ingestion pattern', s: 'High volume + hourly SLA → Debezium CDC + micro-batch merge' },
      { l: 'Designing Airflow DAG topology', s: 'Task grouping · retry strategy · SLA callback' },
      { l: 'Configuring connection pools and concurrency', s: 'JDBC pool size · Snowflake warehouse sizing' },
      { l: 'Writing Architecture Decision Record', s: 'Pattern rationale · alternatives considered · trade-offs' },
    ])}
  </div>`;
  deFtr(1, '', '');
  deRunProgress([1, 2, 3, 4, 5], () => deGo(3));
}
function de_s3_pipelinedesign() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-jira-ok">✓ Pattern selected: Debezium CDC → Kafka → Snowflake Merge · ADR written</div>
    <div class="de-rsec">
      <div class="de-rshdr">Architecture decision</div>
      <div class="de-row-card">
        <div style="font-size:12px;font-weight:500;color:var(--text);margin-bottom:6px">ADR-004: CDC micro-batch ingestion for BSS billing events</div>
        <div style="font-size:11.5px;color:var(--text2);line-height:1.7"><b style="color:var(--text)">Decision:</b> Debezium 2.x (Oracle LogMiner) → Kafka topic → Snowflake Kafka connector → MERGE on target table, triggered every 15 min.<br><b style="color:var(--text)">Rationale:</b> 2M daily rows exceeds full-load threshold (500K). Oracle LogMiner provides row-level change capture. Kafka buffers bursts. MERGE ensures idempotency.<br><b style="color:var(--text)">Rejected:</b> JDBC timestamp-based incremental (misses deletes), Spark JDBC full-load (too slow at volume).</div>
      </div>
    </div>
    <div class="de-rsec">
      <div class="de-rshdr">Generated Airflow DAG skeleton</div>
      <div class="de-codeblock"><span class="de-kw">from</span> airflow.decorators <span class="de-kw">import</span> dag, task
<span class="de-kw">from</span> airflow.providers.snowflake.operators.snowflake <span class="de-kw">import</span> SnowflakeOperator
<span class="de-kw">from</span> pendulum <span class="de-kw">import</span> datetime

<span class="de-fn">@dag</span>(schedule=<span class="de-str">"*/15 * * * *"</span>, start_date=datetime(<span class="de-num">2024</span>,<span class="de-num">1</span>,<span class="de-num">1</span>),
     catchup=<span class="de-kw">False</span>, tags=[<span class="de-str">"bss"</span>,<span class="de-str">"billing"</span>], sla_miss_callback=<span class="de-fn">alert_ops_team</span>)
<span class="de-kw">def</span> <span class="de-fn">bss_billing_cdc_pipeline</span>():

    check_kafka_lag = <span class="de-fn">KafkaLagSensor</span>(topic=<span class="de-str">"bss.billing_event"</span>, max_lag=<span class="de-num">5000</span>)

    load_to_stage = <span class="de-fn">SnowflakeOperator</span>(task_id=<span class="de-str">"load_stage"</span>,
        sql=<span class="de-str">"CALL sp_load_billing_stage()"</span>, snowflake_conn_id=<span class="de-str">"snow_prod"</span>)

    merge_to_target = <span class="de-fn">SnowflakeOperator</span>(task_id=<span class="de-str">"merge_target"</span>,
        sql=<span class="de-str">"CALL sp_merge_billing_events()"</span>)

    run_dq_checks = <span class="de-fn">GreatExpectationsOperator</span>(task_id=<span class="de-str">"dq_checks"</span>,
        expectation_suite_name=<span class="de-str">"billing_events.suite"</span>)

    check_kafka_lag >> load_to_stage >> merge_to_target >> run_dq_checks

<span class="de-fn">bss_billing_cdc_pipeline</span>()</div>
    </div>
  </div>`;
  document.getElementById('de-panel-ftr').innerHTML = `<button class="de-btn de-btn-g" onclick="deGo(2)">← Back</button><div style="display:flex;gap:7px"><button class="de-expbtn">Save ADR to Confluence</button><button class="de-expbtn">Download DAG file</button><button class="de-btn de-btn-p" onclick="closeDePanel()">Done ✓</button></div>`;
}

// ============================================================
//  DE AGENT 5: ETL / ELT CODE GENERATION
// ============================================================
function de_s1_etl() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-fg"><label class="de-fl">Source-to-target mapping (describe or upload)</label><textarea class="de-fi" rows="3" style="resize:none">Source: Oracle BSS.BILLING_EVENT (event_id, msisdn, amount, event_type, ts)
Target: Snowflake BILLING_EVENTS_FACT (billing_event_sk, subscriber_sk, amount_usd, event_type, event_date)</textarea></div>
    <div class="de-frow">
      <div class="de-fg"><label class="de-fl">Transformation language</label><select class="de-fi"><option>PySpark + dbt SQL</option><option>dbt SQL only</option><option>PySpark only</option></select></div>
      <div class="de-fg"><label class="de-fl">Target platform</label><select class="de-fi"><option>Databricks</option><option>Snowflake</option><option>BigQuery</option></select></div>
    </div>
    <div class="de-fg"><label class="de-fl">Business rules</label><input class="de-fi" value="Convert amount from GBP to USD (rate from REF.FX_RATE). Deduplicate on event_id. Null event_type → 'UNKNOWN'."></div>
    <div class="de-fg"><label class="de-fl">Generate unit tests</label><select class="de-fi"><option>Yes — pytest with mocked DataFrames</option><option>No</option></select></div>
  </div>`;
  deFtr(0, 'Generate code →', 'de_s2_etl()');
}
function de_s2_etl() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-ok">✓ Mapping parsed — 5 source columns → 5 target columns, 3 business rules</div>
    ${deProgHtml([
      { l: 'Parsing source-to-target mapping', s: 'Column typing · join key identification · null handling' },
      { l: 'Generating PySpark transformation job', s: 'Schema enforcement · deduplication · FX rate join' },
      { l: 'Generating dbt SQL mart model', s: 'Surrogate keys · dimension lookups · incremental config' },
      { l: 'Generating Airflow operator config', s: 'SparkSubmitOperator · connection refs · retry policy' },
      { l: 'Generating pytest unit tests', s: 'Happy path · null handling · duplicate records · FX edge case' },
    ])}
  </div>`;
  deFtr(1, '', '');
  deRunProgress([1, 2, 3, 4, 5], () => deGo(3));
}
function de_s3_etl() {
  const pyCode = `<span class="de-kw">from</span> pyspark.sql <span class="de-kw">import</span> SparkSession
<span class="de-kw">from</span> pyspark.sql.functions <span class="de-kw">import</span> col, coalesce, lit, sha2, concat_ws

spark = <span class="de-fn">SparkSession</span>.builder.appName(<span class="de-str">"billing_events_transform"</span>).getOrCreate()

<span class="de-cm"># Load source and FX reference</span>
billing = spark.read.format(<span class="de-str">"jdbc"</span>).options(**ORACLE_OPTS).load()
fx = spark.read.table(<span class="de-str">"ref.fx_rate"</span>).filter(col(<span class="de-str">"currency_pair"</span>) == <span class="de-str">"GBP_USD"</span>)

transformed = (billing
  .dropDuplicates([<span class="de-str">"event_id"</span>])
  .join(fx.select(<span class="de-str">"rate"</span>), how=<span class="de-str">"left"</span>)
  .withColumn(<span class="de-str">"amount_usd"</span>, col(<span class="de-str">"amount"</span>) * coalesce(col(<span class="de-str">"rate"</span>), lit(<span class="de-num">1.27</span>)))
  .withColumn(<span class="de-str">"event_type"</span>, coalesce(col(<span class="de-str">"event_type"</span>), lit(<span class="de-str">"UNKNOWN"</span>)))
  .withColumn(<span class="de-str">"billing_event_sk"</span>, <span class="de-fn">sha2</span>(<span class="de-fn">concat_ws</span>(<span class="de-str">"|"</span>, col(<span class="de-str">"event_id"</span>)), <span class="de-num">256</span>))
  .select(<span class="de-str">"billing_event_sk"</span>, <span class="de-str">"msisdn"</span>, <span class="de-str">"amount_usd"</span>, <span class="de-str">"event_type"</span>, col(<span class="de-str">"ts"</span>).cast(<span class="de-str">"date"</span>).alias(<span class="de-str">"event_date"</span>))
)
transformed.write.format(<span class="de-str">"delta"</span>).mode(<span class="de-str">"overwrite"</span>).saveAsTable(<span class="de-str">"billing_events_stage"</span>)`;

  const testCode = `<span class="de-kw">import</span> pytest
<span class="de-kw">from</span> pyspark.sql <span class="de-kw">import</span> Row

<span class="de-kw">def</span> <span class="de-fn">test_deduplication</span>(spark):
    data = [Row(event_id=<span class="de-str">"E1"</span>, amount=<span class="de-num">10.0</span>, event_type=<span class="de-str">"CHARGE"</span>),
            Row(event_id=<span class="de-str">"E1"</span>, amount=<span class="de-num">10.0</span>, event_type=<span class="de-str">"CHARGE"</span>)]  <span class="de-cm"># duplicate</span>
    df = spark.createDataFrame(data)
    result = <span class="de-fn">transform</span>(df)
    <span class="de-kw">assert</span> result.count() == <span class="de-num">1</span>

<span class="de-kw">def</span> <span class="de-fn">test_null_event_type_defaults_to_unknown</span>(spark):
    df = spark.createDataFrame([Row(event_id=<span class="de-str">"E2"</span>, amount=<span class="de-num">5.0</span>, event_type=<span class="de-kw">None</span>)])
    result = <span class="de-fn">transform</span>(df)
    <span class="de-kw">assert</span> result.first()[<span class="de-str">"event_type"</span>] == <span class="de-str">"UNKNOWN"</span>

<span class="de-kw">def</span> <span class="de-fn">test_fx_conversion_applied</span>(spark):
    df = spark.createDataFrame([Row(event_id=<span class="de-str">"E3"</span>, amount=<span class="de-num">100.0</span>, event_type=<span class="de-str">"CHARGE"</span>)])
    result = <span class="de-fn">transform</span>(df, fx_rate=<span class="de-num">1.27</span>)
    <span class="de-kw">assert</span> result.first()[<span class="de-str">"amount_usd"</span>] == pytest.approx(<span class="de-num">127.0</span>, rel=<span class="de-num">1e-3</span>)`;

  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-jira-ok">✓ 3 artifacts generated — PySpark job · dbt model · 5 pytest tests</div>
    <div class="de-tabs"><span class="de-tab on" id="de-t1" onclick="deEtlTab('py')">billing_transform.py</span><span class="de-tab" id="de-t2" onclick="deEtlTab('test')">test_billing.py</span></div>
    <div class="de-codeblock" id="de-etlcode">${pyCode}</div>
    <div class="de-rsec">
      <div class="de-rshdr">Test coverage</div>
      <div style="overflow-x:auto;border-radius:7px;border:1px solid var(--border)">
        <table class="de-tbl">
          <tr><th>Test</th><th>Scenario</th><th>Status</th></tr>
          <tr><td style="color:var(--text)">test_deduplication</td><td>Duplicate event_id removed</td><td><span class="de-pill dp-ok">PASS</span></td></tr>
          <tr><td style="color:var(--text)">test_null_event_type</td><td>NULL → "UNKNOWN"</td><td><span class="de-pill dp-ok">PASS</span></td></tr>
          <tr><td style="color:var(--text)">test_fx_conversion</td><td>GBP × rate = USD</td><td><span class="de-pill dp-ok">PASS</span></td></tr>
          <tr><td style="color:var(--text)">test_missing_fx_rate</td><td>No FX row → fallback 1.27</td><td><span class="de-pill dp-ok">PASS</span></td></tr>
          <tr><td style="color:var(--text)">test_schema_enforcement</td><td>Output has all required columns</td><td><span class="de-pill dp-ok">PASS</span></td></tr>
        </table>
      </div>
    </div>
  </div>`;
  window.deEtlTab = function(t) {
    document.getElementById('de-t1').className = 'de-tab' + (t === 'py' ? ' on' : '');
    document.getElementById('de-t2').className = 'de-tab' + (t === 'test' ? ' on' : '');
    document.getElementById('de-etlcode').innerHTML = t === 'py' ? pyCode : testCode;
  };
  document.getElementById('de-panel-ftr').innerHTML = `<button class="de-btn de-btn-g" onclick="deGo(2)">← Back</button><div style="display:flex;gap:7px"><button class="de-expbtn">Push to GitHub</button><button class="de-btn de-btn-p" onclick="closeDePanel()">Done ✓</button></div>`;
}

// ============================================================
//  DE AGENT 6: STREAMING PIPELINE
// ============================================================
function de_s1_streaming() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-fg"><label class="de-fl">Kafka topic</label><input class="de-fi" value="oss.network.alarm.events"></div>
    <div class="de-frow">
      <div class="de-fg"><label class="de-fl">Stream processor</label><select class="de-fi"><option>Apache Flink 1.18</option><option>Spark Streaming</option><option>Kafka Streams</option></select></div>
      <div class="de-fg"><label class="de-fl">Window type</label><select class="de-fi"><option>Tumbling (5 min)</option><option>Sliding (10 min / 1 min step)</option><option>Session (idle 30 sec)</option></select></div>
    </div>
    <div class="de-fg"><label class="de-fl">Use case</label><select class="de-fi"><option>Network fault CEP — correlate alarm sequences into root cause</option><option>Fraud real-time scoring</option><option>CDR aggregation</option></select></div>
    <div class="de-fg"><label class="de-fl">Output sink</label><select class="de-fi"><option>Kafka topic (enriched events)</option><option>Snowflake (via Kafka connector)</option><option>Elasticsearch</option></select></div>
    <div class="de-fg"><label class="de-fl">Semantics</label><select class="de-fi"><option>Exactly-once</option><option>At-least-once</option></select></div>
  </div>`;
  deFtr(0, 'Generate topology →', 'de_s2_streaming()');
}
function de_s2_streaming() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-ok">✓ Stream config validated — Flink 1.18 · exactly-once · Kafka source/sink</div>
    ${deProgHtml([
      { l: 'Designing Kafka consumer topology', s: 'Partition strategy · consumer group · offset management' },
      { l: 'Configuring watermark strategy', s: 'BoundedOutOfOrderness(30s) · event-time semantics' },
      { l: 'Generating Flink CEP pattern', s: 'Alarm sequence correlation · 5-min tumbling window' },
      { l: 'Configuring exactly-once checkpointing', s: 'RocksDB state backend · checkpoint interval 60s' },
      { l: 'Generating Flink job code', s: 'DataStream API · KeyedStream · CEP library' },
    ])}
  </div>`;
  deFtr(1, '', '');
  deRunProgress([1, 2, 3, 4, 5], () => deGo(3));
}
function de_s3_streaming() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-jira-ok">✓ Flink job generated · CEP pattern defined · Kafka source/sink configured</div>
    <div class="de-rsec">
      <div class="de-rshdr">Stream topology</div>
      <div class="de-row-card">
        <div style="display:flex;align-items:center;gap:8px;font-family:var(--mono);font-size:11px;flex-wrap:wrap;">
          <span style="background:rgba(0,217,166,0.08);color:var(--accent);padding:4px 10px;border-radius:5px;border:1px solid rgba(0,217,166,0.2)">Kafka: oss.network.alarm.events</span>
          <span style="color:var(--text3)">→</span>
          <span style="background:rgba(139,92,246,0.08);color:#9B96FF;padding:4px 10px;border-radius:5px;border:1px solid rgba(139,92,246,0.2)">Flink source (WatermarkStrategy)</span>
          <span style="color:var(--text3)">→</span>
          <span style="background:rgba(139,92,246,0.08);color:#9B96FF;padding:4px 10px;border-radius:5px;border:1px solid rgba(139,92,246,0.2)">keyBy(cellId)</span>
          <span style="color:var(--text3)">→</span>
          <span style="background:rgba(245,166,35,0.08);color:var(--amber);padding:4px 10px;border-radius:5px;border:1px solid rgba(245,166,35,0.2)">CEP.pattern(alarmSequence)</span>
          <span style="color:var(--text3)">→</span>
          <span style="background:rgba(0,217,166,0.08);color:var(--accent);padding:4px 10px;border-radius:5px;border:1px solid rgba(0,217,166,0.2)">Kafka: oss.fault.root_cause</span>
        </div>
      </div>
    </div>
    <div class="de-rsec">
      <div class="de-rshdr">Generated Flink job (excerpt)</div>
      <div class="de-codeblock"><span class="de-cm">// Flink CEP: correlate alarm sequences → root cause events</span>
<span class="de-kw">val</span> alarmStream = env
  .<span class="de-fn">fromSource</span>(kafkaSource, <span class="de-fn">WatermarkStrategy</span>
    .forBoundedOutOfOrderness(<span class="de-fn">Duration</span>.ofSeconds(<span class="de-num">30</span>)), <span class="de-str">"Alarm Source"</span>)
  .<span class="de-fn">keyBy</span>(alarm => alarm.cellId)

<span class="de-kw">val</span> pattern = Pattern.&lt;Alarm&gt;<span class="de-fn">begin</span>(<span class="de-str">"first"</span>)
  .where(_.alarmType == <span class="de-str">"LINK_DOWN"</span>)
  .followedBy(<span class="de-str">"second"</span>)
  .where(_.alarmType == <span class="de-str">"HIGH_BER"</span>)
  .within(<span class="de-fn">Time</span>.minutes(<span class="de-num">5</span>))

<span class="de-kw">val</span> rootCauses = CEP.<span class="de-fn">pattern</span>(alarmStream, pattern)
  .<span class="de-fn">select</span> { patternMatch =>
    <span class="de-kw">val</span> first = patternMatch(<span class="de-str">"first"</span>).head
    RootCauseEvent(first.cellId, <span class="de-str">"FIBRE_DEGRADATION"</span>,
      <span class="de-fn">System</span>.currentTimeMillis())
  }

rootCauses.<span class="de-fn">sinkTo</span>(kafkaSink)  <span class="de-cm">// exactly-once via 2PC</span>
env.<span class="de-fn">execute</span>(<span class="de-str">"network-fault-cep"</span>)</div>
    </div>
  </div>`;
  document.getElementById('de-panel-ftr').innerHTML = `<button class="de-btn de-btn-g" onclick="deGo(2)">← Back</button><div style="display:flex;gap:7px"><button class="de-expbtn">Download Flink project</button><button class="de-btn de-btn-p" onclick="closeDePanel()">Done ✓</button></div>`;
}

// ============================================================
//  DE AGENT 7: DATA QUALITY
// ============================================================
function de_s1_dq() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-fg"><label class="de-fl">Dataset</label><select class="de-fi"><option>Snowflake: BILLING_EVENTS_FACT</option><option>Snowflake: DIM_SUBSCRIBER</option><option>Delta: CDR_ENRICHED</option></select></div>
    <div class="de-frow">
      <div class="de-fg"><label class="de-fl">Rule source</label><select class="de-fi"><option>Auto-infer from profile + business glossary</option><option>Business rules (natural language)</option><option>Import existing GE suite</option></select></div>
      <div class="de-fg"><label class="de-fl">DQ framework</label><select class="de-fi"><option>Great Expectations</option><option>dbt tests</option><option>Soda</option></select></div>
    </div>
    <div class="de-fg"><label class="de-fl">Business rules (optional)</label><textarea class="de-fi" rows="2" style="resize:none">MSISDN must be exactly 10 digits. amount_usd must be positive. event_date must not be in the future.</textarea></div>
    <div class="de-fg"><label class="de-fl">Alert on failure</label><select class="de-fi"><option>Slack #data-quality + Jira ticket</option><option>PagerDuty</option><option>Email only</option></select></div>
  </div>`;
  deFtr(0, 'Run DQ suite →', 'de_s2_dq()');
}
function de_s2_dq() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-ok">✓ Dataset connected — 18.4M rows in BILLING_EVENTS_FACT</div>
    ${deProgHtml([
      { l: 'Fetching column profiles from catalogue', s: 'Statistics from last discovery run' },
      { l: 'Inferring expectations from profiles', s: 'Null rates · ranges · uniqueness · format patterns' },
      { l: 'Converting business rules to expectations', s: 'NLP → Great Expectations expectation JSON' },
      { l: 'Running expectation suite against dataset', s: 'Sampling 500K rows · statistical validation' },
      { l: 'Detecting statistical anomalies', s: 'Comparing to 30-day baseline distributions' },
      { l: 'Generating incident tickets for failures', s: 'Jira DQ-xxx · Slack alert with context' },
    ])}
  </div>`;
  deFtr(1, '', '');
  deRunProgress([1, 2, 3, 4, 5, 6], () => deGo(3));
}
function de_s3_dq() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-ok">✓ Suite completed · 21 expectations · 18 passed · 3 failed → 1 Jira ticket raised</div>
    <div class="de-rsec">
      <div class="de-rshdr">Summary</div>
      <div class="de-sgrid">
        <div class="de-scard"><div class="de-sval" style="color:var(--accent)">21</div><div class="de-slbl">Expectations</div></div>
        <div class="de-scard"><div class="de-sval" style="color:var(--accent)">18</div><div class="de-slbl">Passed</div></div>
        <div class="de-scard"><div class="de-sval" style="color:var(--red)">3</div><div class="de-slbl">Failed</div></div>
        <div class="de-scard"><div class="de-sval" style="color:var(--amber)">86%</div><div class="de-slbl">DQ score</div></div>
      </div>
    </div>
    <div class="de-rsec">
      <div class="de-rshdr">Expectation results</div>
      <div style="overflow-x:auto;border-radius:7px;border:1px solid var(--border)">
        <table class="de-tbl">
          <tr><th>Expectation</th><th>Column</th><th>Result</th><th>Detail</th></tr>
          <tr><td>expect_column_values_to_not_be_null</td><td>billing_event_sk</td><td><span class="de-pill dp-ok">PASS</span></td><td>0 nulls</td></tr>
          <tr><td>expect_column_values_to_be_positive</td><td>amount_usd</td><td><span class="de-pill dp-err">FAIL</span></td><td>1,247 rows ≤ 0 (0.007%)</td></tr>
          <tr><td>expect_column_values_to_match_regex</td><td>msisdn</td><td><span class="de-pill dp-err">FAIL</span></td><td>382 values not 10 digits</td></tr>
          <tr><td>expect_column_values_to_not_be_in_future</td><td>event_date</td><td><span class="de-pill dp-err">FAIL</span></td><td>14 rows event_date > today</td></tr>
          <tr><td>expect_column_to_exist</td><td>subscriber_sk</td><td><span class="de-pill dp-ok">PASS</span></td><td>Column present</td></tr>
          <tr><td>expect_table_row_count_to_be_between</td><td>—</td><td><span class="de-pill dp-ok">PASS</span></td><td>18.4M within [15M, 25M]</td></tr>
        </table>
      </div>
    </div>
    <div class="de-rsec">
      <div class="de-rshdr">Anomaly detection</div>
      <div class="de-row-card"><div style="display:flex;gap:9px"><div class="de-lbar de-lbar-warn"></div><div><div style="font-size:12px;font-weight:500;color:var(--text);margin-bottom:2px">amount_usd mean shifted +18% vs 30-day baseline</div><div style="font-size:11px;color:var(--text3)">Today: $47.20 avg · Baseline: $40.00 avg · Possible FX rate issue in yesterday's load</div></div></div></div>
    </div>
    <div class="de-jira-ok" style="margin-top:4px">📋 Jira ticket DQ-0041 raised · assigned to data-platform-team · Slack #data-quality alerted</div>
  </div>`;
  document.getElementById('de-panel-ftr').innerHTML = `<button class="de-btn de-btn-g" onclick="deGo(2)">← Back</button><div style="display:flex;gap:7px"><button class="de-expbtn">Export GE suite JSON</button><button class="de-expbtn">View Jira DQ-0041</button><button class="de-btn de-btn-p" onclick="closeDePanel()">Done ✓</button></div>`;
}

// ============================================================
//  DE AGENT 8: QUERY OPTIMISATION
// ============================================================
function de_s1_queryopt() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-fg"><label class="de-fl">Slow query (paste SQL)</label><textarea class="de-fi" rows="7" style="resize:none;font-family:var(--mono);font-size:11px">SELECT s.msisdn, s.full_name, COUNT(be.billing_event_sk) as event_count,
  SUM(be.amount_usd) as total_spend,
  (SELECT AVG(amount_usd) FROM billing_events_fact) as global_avg
FROM dim_subscriber s, billing_events_fact be
WHERE s.subscriber_sk = be.subscriber_sk
AND YEAR(be.event_date) = 2024
GROUP BY s.msisdn, s.full_name
ORDER BY total_spend DESC;</textarea></div>
    <div class="de-frow">
      <div class="de-fg"><label class="de-fl">Platform</label><select class="de-fi"><option>Snowflake</option><option>BigQuery</option><option>Spark (explain plan text)</option></select></div>
      <div class="de-fg"><label class="de-fl">Query duration (observed)</label><input class="de-fi" value="4 min 22 sec · $2.40 credits"></div>
    </div>
  </div>`;
  deFtr(0, 'Analyse query →', 'de_s2_queryopt()');
}
function de_s2_queryopt() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-ok">✓ Query parsed — 3 anti-patterns detected</div>
    ${deProgHtml([
      { l: 'Parsing SQL AST', s: 'Identifying table scans · join types · subquery structure' },
      { l: 'Fetching execution plan from Snowflake', s: 'EXPLAIN output · partition pruning status · spill-to-disk' },
      { l: 'Identifying anti-patterns', s: 'Implicit cross join · correlated subquery · non-sargable filter' },
      { l: 'Rewriting query with fixes', s: 'ANSI JOIN · pre-aggregated CTE · partition filter push-down' },
      { l: 'Estimating cost improvement', s: 'Credit model · row reduction factor · partition elimination' },
    ])}
  </div>`;
  deFtr(1, '', '');
  deRunProgress([1, 2, 3, 4, 5], () => deGo(3));
}
function de_s3_queryopt() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-ok">✓ 3 issues fixed · estimated 87% cost reduction · ~2.4M row scan eliminated</div>
    <div class="de-rsec">
      <div class="de-rshdr">Issues detected</div>
      <div class="de-row-card"><div style="display:flex;gap:9px"><div class="de-lbar de-lbar-err"></div><div><div style="font-size:12px;font-weight:500;color:var(--text);margin-bottom:2px">Implicit cross join (comma syntax)</div><div style="font-size:11px;color:var(--text3)">Table separator comma in FROM clause creates a cross join evaluated before the WHERE filter. Replace with explicit INNER JOIN.</div></div></div></div>
      <div class="de-row-card"><div style="display:flex;gap:9px"><div class="de-lbar de-lbar-err"></div><div><div style="font-size:12px;font-weight:500;color:var(--text);margin-bottom:2px">Correlated subquery in SELECT</div><div style="font-size:11px;color:var(--text3)">"SELECT AVG(...) FROM billing_events_fact" executes once per output row (18.4M times). Move to a CTE computed once.</div></div></div></div>
      <div class="de-row-card"><div style="display:flex;gap:9px"><div class="de-lbar de-lbar-warn"></div><div><div style="font-size:12px;font-weight:500;color:var(--text);margin-bottom:2px">Non-sargable date filter</div><div style="font-size:11px;color:var(--text3)">YEAR(event_date) = 2024 wraps the column in a function, preventing partition pruning. Rewrite as event_date BETWEEN '2024-01-01' AND '2024-12-31'.</div></div></div></div>
    </div>
    <div class="de-rsec">
      <div class="de-rshdr">Optimised query</div>
      <div class="de-codeblock"><span class="de-kw">WITH</span> global_avg <span class="de-kw">AS</span> (
  <span class="de-kw">SELECT</span> <span class="de-fn">AVG</span>(amount_usd) <span class="de-kw">AS</span> global_avg_spend
  <span class="de-kw">FROM</span> billing_events_fact
  <span class="de-kw">WHERE</span> event_date <span class="de-kw">BETWEEN</span> <span class="de-str">'2024-01-01'</span> <span class="de-kw">AND</span> <span class="de-str">'2024-12-31'</span>  <span class="de-cm">-- partition pruning</span>
)
<span class="de-kw">SELECT</span>
  s.msisdn,
  s.full_name,
  <span class="de-fn">COUNT</span>(be.billing_event_sk)  <span class="de-kw">AS</span> event_count,
  <span class="de-fn">SUM</span>(be.amount_usd)          <span class="de-kw">AS</span> total_spend,
  g.global_avg_spend
<span class="de-kw">FROM</span> dim_subscriber s
<span class="de-kw">INNER JOIN</span> billing_events_fact be  <span class="de-cm">-- explicit join, no cross-product risk</span>
  <span class="de-kw">ON</span> s.subscriber_sk = be.subscriber_sk
 <span class="de-kw">AND</span> be.event_date <span class="de-kw">BETWEEN</span> <span class="de-str">'2024-01-01'</span> <span class="de-kw">AND</span> <span class="de-str">'2024-12-31'</span>
<span class="de-kw">CROSS JOIN</span> global_avg g
<span class="de-kw">GROUP BY</span> s.msisdn, s.full_name, g.global_avg_spend
<span class="de-kw">ORDER BY</span> total_spend <span class="de-kw">DESC</span>;</div>
    </div>
    <div style="display:flex;gap:8px">
      <div class="de-scard" style="flex:1;text-align:left;padding:10px 13px"><div class="de-slbl">Before</div><div style="font-size:16px;font-family:var(--mono);color:var(--red);margin-top:3px">4m 22s · $2.40</div></div>
      <div class="de-scard" style="flex:1;text-align:left;padding:10px 13px"><div class="de-slbl">Estimated after</div><div style="font-size:16px;font-family:var(--mono);color:var(--accent);margin-top:3px">~34s · $0.31</div></div>
    </div>
  </div>`;
  document.getElementById('de-panel-ftr').innerHTML = `<button class="de-btn de-btn-g" onclick="deGo(2)">← Back</button><div style="display:flex;gap:7px"><button class="de-expbtn">Copy optimised SQL</button><button class="de-btn de-btn-p" onclick="closeDePanel()">Done ✓</button></div>`;
}

// ============================================================
//  DE AGENT 9: LINEAGE & IMPACT ANALYSIS
// ============================================================
function de_s1_lineage() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-fg"><label class="de-fl">Asset to analyse</label><select class="de-fi"><option>Table: BSS.BILLING_EVENT (source)</option><option>Column: BILLING_EVENT.AMOUNT</option><option>Model: fct_billing_events</option></select></div>
    <div class="de-fg"><label class="de-fl">Analysis type</label><select class="de-fi"><option>Impact analysis — what breaks if this changes?</option><option>Root lineage — where does this data come from?</option><option>Column-level lineage trace</option></select></div>
    <div class="de-frow">
      <div class="de-fg"><label class="de-fl">Proposed change</label><input class="de-fi" value="Rename AMOUNT → AMOUNT_GBP, add AMOUNT_USD column"></div>
      <div class="de-fg"><label class="de-fl">Lineage sources</label><select class="de-fi"><option>dbt manifest + OpenLineage + Airflow</option><option>dbt manifest only</option></select></div>
    </div>
  </div>`;
  deFtr(0, 'Trace lineage →', 'de_s2_lineage()');
}
function de_s2_lineage() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-ok">✓ Lineage graph loaded — 847 nodes, 1,204 edges</div>
    ${deProgHtml([
      { l: 'Loading dbt manifest.json', s: 'Parsing model → source dependencies' },
      { l: 'Loading OpenLineage event history', s: 'Airflow task lineage · job → dataset mappings' },
      { l: 'Traversing downstream graph from AMOUNT column', s: 'Column-level propagation across dbt models' },
      { l: 'Identifying all affected assets', s: 'Models · dashboards · ML features · API endpoints' },
      { l: 'Computing migration impact', s: 'Breaking changes · backward-compatible changes · affected owners' },
    ])}
  </div>`;
  deFtr(1, '', '');
  deRunProgress([1, 2, 3, 4, 5], () => deGo(3));
}
function de_s3_lineage() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-err">⚠ High blast radius — 14 downstream assets affected · 3 dashboard owners to notify</div>
    <div class="de-rsec">
      <div class="de-rshdr">Blast radius — renaming AMOUNT → AMOUNT_GBP</div>
      <div style="overflow-x:auto;border-radius:7px;border:1px solid var(--border)">
        <table class="de-tbl">
          <tr><th>Asset</th><th>Type</th><th>Impact</th><th>Owner</th></tr>
          <tr><td style="color:var(--text)">stg_billing_events</td><td>dbt staging</td><td><span class="de-pill dp-err">BREAKING</span></td><td>data-eng</td></tr>
          <tr><td style="color:var(--text)">fct_billing_events</td><td>dbt mart</td><td><span class="de-pill dp-err">BREAKING</span></td><td>data-eng</td></tr>
          <tr><td style="color:var(--text)">billing_transform.py</td><td>PySpark job</td><td><span class="de-pill dp-err">BREAKING</span></td><td>data-eng</td></tr>
          <tr><td style="color:var(--text)">rpt_subscriber_arpu</td><td>dbt report model</td><td><span class="de-pill dp-err">BREAKING</span></td><td>analytics</td></tr>
          <tr><td style="color:var(--text)">Snowflake dashboard: ARPU by Plan</td><td>Dashboard</td><td><span class="de-pill dp-warn">UPDATE NEEDED</span></td><td>bi-team</td></tr>
          <tr><td style="color:var(--text)">ML Feature: avg_spend_30d</td><td>Feature store</td><td><span class="de-pill dp-warn">UPDATE NEEDED</span></td><td>ml-platform</td></tr>
          <tr><td style="color:var(--text)">API: /v2/subscriber/spend</td><td>Data API</td><td><span class="de-pill dp-warn">UPDATE NEEDED</span></td><td>platform-api</td></tr>
          <tr><td style="color:var(--text)">great_expectations suite</td><td>DQ tests</td><td><span class="de-pill dp-info">UPDATE NEEDED</span></td><td>data-eng</td></tr>
        </table>
      </div>
    </div>
    <div class="de-rsec">
      <div class="de-rshdr">Migration checklist (generated)</div>
      <div class="de-codeblock" style="font-size:10px"><span class="de-str">[ ]</span> <span class="de-num">1.</span> Add AMOUNT_USD column alongside AMOUNT_GBP in source (dual-write period)
<span class="de-str">[ ]</span> <span class="de-num">2.</span> Update stg_billing_events.sql: rename source column reference
<span class="de-str">[ ]</span> <span class="de-num">3.</span> Update fct_billing_events.sql: update column reference + add amount_usd metric
<span class="de-str">[ ]</span> <span class="de-num">4.</span> Update billing_transform.py: col("amount") → col("amount_gbp")
<span class="de-str">[ ]</span> <span class="de-num">5.</span> Notify bi-team, ml-platform, platform-api owners (email generated)
<span class="de-str">[ ]</span> <span class="de-num">6.</span> Run dbt --select state:modified+ to validate downstream
<span class="de-str">[ ]</span> <span class="de-num">7.</span> Drop AMOUNT_GBP alias after 2-week deprecation period</div>
    </div>
  </div>`;
  document.getElementById('de-panel-ftr').innerHTML = `<button class="de-btn de-btn-g" onclick="deGo(2)">← Back</button><div style="display:flex;gap:7px"><button class="de-expbtn">Export impact report</button><button class="de-expbtn">Notify asset owners</button><button class="de-btn de-btn-p" onclick="closeDePanel()">Done ✓</button></div>`;
}

// ============================================================
//  DE AGENT 10: PIPELINE MONITORING & INCIDENT
// ============================================================
function de_s1_monitoring() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-fg"><label class="de-fl">Airflow environment</label><input class="de-fi" value="https://airflow.telecom-prod.internal"></div>
    <div class="de-frow">
      <div class="de-fg"><label class="de-fl">DAG filter</label><input class="de-fi" value="bss_billing_cdc_pipeline"></div>
      <div class="de-fg"><label class="de-fl">Lookback window</label><select class="de-fi"><option>Last 24 hours</option><option>Last 7 days</option><option>Last 30 days</option></select></div>
    </div>
    <div class="de-fg"><label class="de-fl">Log sources</label><select class="de-fi"><option>Airflow logs + Spark UI + Datadog</option><option>Airflow logs only</option></select></div>
    <div class="de-fg"><label class="de-fl">Escalation</label><select class="de-fi"><option>Auto-raise Jira + Slack #data-oncall</option><option>PagerDuty page</option><option>Report only</option></select></div>
  </div>`;
  deFtr(0, 'Scan pipeline health →', 'de_s2_monitoring()');
}
function de_s2_monitoring() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-ok">✓ Connected to Airflow · 24h window · 96 task instances found</div>
    ${deProgHtml([
      { l: 'Fetching DAG run history from Airflow API', s: '96 task instances · state distribution · duration stats' },
      { l: 'Identifying failures and SLA misses', s: '4 task failures detected in last 24h' },
      { l: 'Reading Spark executor logs for failed tasks', s: 'OOMKilledException · executor lost events · GC logs' },
      { l: 'Performing root cause analysis', s: 'Correlating log patterns with known failure signatures' },
      { l: 'Generating incident report and fix suggestion', s: 'Raising Jira INCIDENT-0219' },
    ])}
  </div>`;
  deFtr(1, '', '');
  deRunProgress([1, 2, 3, 4, 5], () => deGo(3));
}
function de_s3_monitoring() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-err">⚠ 4 task failures detected · 1 SLA breach · Jira INCIDENT-0219 raised</div>
    <div class="de-rsec">
      <div class="de-rshdr">Pipeline health — last 24h</div>
      <div class="de-sgrid">
        <div class="de-scard"><div class="de-sval" style="color:var(--accent)">92</div><div class="de-slbl">Succeeded</div></div>
        <div class="de-scard"><div class="de-sval" style="color:var(--red)">4</div><div class="de-slbl">Failed</div></div>
        <div class="de-scard"><div class="de-sval" style="color:var(--amber)">1</div><div class="de-slbl">SLA breach</div></div>
        <div class="de-scard"><div class="de-sval" style="color:var(--accent)">96%</div><div class="de-slbl">Success rate</div></div>
      </div>
    </div>
    <div class="de-rsec">
      <div class="de-rshdr">Recent DAG runs</div>
      <div style="overflow-x:auto;border-radius:7px;border:1px solid var(--border)">
        <table class="de-tbl">
          <tr><th>Run ID</th><th>Start</th><th>Duration</th><th>Status</th><th>Failed task</th></tr>
          <tr><td style="font-family:var(--mono);font-size:10px">2024-01-15T09:00</td><td>09:00</td><td>18m 22s</td><td><span class="de-pill dp-ok">SUCCESS</span></td><td>—</td></tr>
          <tr><td style="font-family:var(--mono);font-size:10px">2024-01-15T08:45</td><td>08:45</td><td>32m 10s</td><td><span class="de-pill dp-err">FAILED</span></td><td>merge_target</td></tr>
          <tr><td style="font-family:var(--mono);font-size:10px">2024-01-15T08:30</td><td>08:30</td><td>19m 04s</td><td><span class="de-pill dp-ok">SUCCESS</span></td><td>—</td></tr>
          <tr><td style="font-family:var(--mono);font-size:10px">2024-01-15T08:15</td><td>08:15</td><td>41m 55s</td><td><span class="de-pill dp-err">FAILED</span></td><td>merge_target</td></tr>
        </table>
      </div>
    </div>
    <div class="de-rsec">
      <div class="de-rshdr">Root cause analysis</div>
      <div class="de-row-card"><div style="display:flex;gap:9px"><div class="de-lbar de-lbar-err"></div><div>
        <div style="font-size:12px;font-weight:500;color:var(--text);margin-bottom:4px">OOMKilledException in merge_target task</div>
        <div style="font-family:var(--mono);font-size:10px;color:var(--red);background:var(--bg3);border:1px solid var(--border);border-radius:5px;padding:7px 10px;margin-bottom:6px">ERROR SparkContext: OOMKilledException: Executor killed by external signal
        Java heap space — executor 4 lost after GC overhead 98%</div>
        <div style="font-size:11.5px;color:var(--text2);line-height:1.7"><b style="color:var(--text)">Cause:</b> Unusual spike in billing volume (+340% vs baseline) on 08:15 run caused Spark executor OOM during shuffle phase of the MERGE operation.<br><b style="color:var(--text)">Fix recommendation:</b> Increase executor memory from 8GB to 16GB in SparkSubmitOperator config, OR enable adaptive query execution (AQE) with coalesce on shuffle partitions.<br><b style="color:var(--text)">Immediate action:</b> Re-run failed DAG runs with --conf spark.executor.memory=16g override.</div>
      </div></div></div>
    </div>
    <div class="de-jira-ok">📋 INCIDENT-0219 raised · assigned to data-platform-team · Slack #data-oncall alerted</div>
  </div>`;
  document.getElementById('de-panel-ftr').innerHTML = `<button class="de-btn de-btn-g" onclick="deGo(2)">← Back</button><div style="display:flex;gap:7px"><button class="de-expbtn">View INCIDENT-0219</button><button class="de-expbtn">Trigger re-run</button><button class="de-btn de-btn-p" onclick="closeDePanel()">Done ✓</button></div>`;
}

// ============================================================
//  DE AGENT 11: DATAOPS COST OPTIMISATION
// ============================================================
function de_s1_cost() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-fg"><label class="de-fl">Warehouse platform</label><select class="de-fi"><option>Snowflake (ACCOUNT_USAGE)</option><option>BigQuery (INFORMATION_SCHEMA)</option><option>Databricks (cluster usage API)</option></select></div>
    <div class="de-frow">
      <div class="de-fg"><label class="de-fl">Analysis period</label><select class="de-fi"><option>Last 30 days</option><option>Last 7 days</option><option>Last quarter</option></select></div>
      <div class="de-fg"><label class="de-fl">Credit cost (USD)</label><input class="de-fi" value="$3.00 per credit"></div>
    </div>
    <div class="de-fg"><label class="de-fl">Team filter (leave blank for all)</label><input class="de-fi" placeholder="e.g. data-eng, analytics, ml-platform"></div>
    <div class="de-fg"><label class="de-fl">Report recipients</label><input class="de-fi" value="data-platform-lead@telecom.com, cto-office@telecom.com"></div>
  </div>`;
  deFtr(0, 'Analyse spend →', 'de_s2_cost()');
}
function de_s2_cost() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-ok">✓ Snowflake ACCOUNT_USAGE connected · 30-day window</div>
    ${deProgHtml([
      { l: 'Querying QUERY_HISTORY and WAREHOUSE_METERING_HISTORY', s: '2.4M query records · 30 warehouse-days' },
      { l: 'Attributing spend by role and query tag', s: 'Mapping Snowflake roles to teams' },
      { l: 'Identifying top expensive queries', s: 'Total credit cost per query hash · frequency analysis' },
      { l: 'Detecting idle warehouses and unused tables', s: 'Auto-suspend gaps · zero-query tables' },
      { l: 'Computing optimisation opportunities', s: 'Credit savings per recommendation · ROI ranking' },
    ])}
  </div>`;
  deFtr(1, '', '');
  deRunProgress([1, 2, 3, 4, 5], () => deGo(3));
}
function de_s3_cost() {
  document.getElementById('de-panel-body').innerHTML = `<div class="de-fu">
    <div class="de-ok">✓ Analysis complete · $47,200 total spend · $18,400 savings identified</div>
    <div class="de-rsec">
      <div class="de-rshdr">30-day summary</div>
      <div class="de-sgrid">
        <div class="de-scard"><div class="de-sval" style="color:var(--red)">$47.2K</div><div class="de-slbl">Total spend</div></div>
        <div class="de-scard"><div class="de-sval" style="color:var(--accent)">$18.4K</div><div class="de-slbl">Saveable</div></div>
        <div class="de-scard"><div class="de-sval" style="color:var(--amber)">15,733</div><div class="de-slbl">Credits used</div></div>
        <div class="de-scard"><div class="de-sval" style="color:var(--red)">39%</div><div class="de-slbl">Waste ratio</div></div>
      </div>
    </div>
    <div class="de-rsec">
      <div class="de-rshdr">Spend by team</div>
      <div style="overflow-x:auto;border-radius:7px;border:1px solid var(--border)">
        <table class="de-tbl">
          <tr><th>Team</th><th>Credits</th><th>Cost</th><th>Top driver</th><th>Trend</th></tr>
          <tr><td style="color:var(--text)">analytics</td><td>6,420</td><td>$19,260</td><td>Ad-hoc queries</td><td><span style="color:var(--red)">↑ 34%</span></td></tr>
          <tr><td style="color:var(--text)">data-engineering</td><td>5,180</td><td>$15,540</td><td>Pipeline loads</td><td><span style="color:var(--accent)">↓ 8%</span></td></tr>
          <tr><td style="color:var(--text)">ml-platform</td><td>2,940</td><td>$8,820</td><td>Feature engineering</td><td><span style="color:var(--amber)">→ 2%</span></td></tr>
          <tr><td style="color:var(--text)">bi-team</td><td>1,193</td><td>$3,580</td><td>Dashboard refreshes</td><td><span style="color:var(--accent)">↓ 5%</span></td></tr>
        </table>
      </div>
    </div>
    <div class="de-rsec">
      <div class="de-rshdr">Top savings opportunities</div>
      <div class="de-row-card"><div style="display:flex;gap:9px;align-items:flex-start"><div class="de-lbar de-lbar-err"></div><div style="flex:1"><div style="display:flex;justify-content:space-between"><div style="font-size:12px;font-weight:500;color:var(--text)">Enable auto-suspend on ANALYTICS_WH (currently 0 min)</div><span style="font-family:var(--mono);font-size:11px;color:var(--accent)">-$6,200/mo</span></div><div style="font-size:11px;color:var(--text3)">Warehouse idle 38% of time · Set AUTO_SUSPEND = 60s → immediate saving</div></div></div></div>
      <div class="de-row-card"><div style="display:flex;gap:9px;align-items:flex-start"><div class="de-lbar de-lbar-err"></div><div style="flex:1"><div style="display:flex;justify-content:space-between"><div style="font-size:12px;font-weight:500;color:var(--text)">Optimise 3 high-cost queries (analytics team)</div><span style="font-family:var(--mono);font-size:11px;color:var(--accent)">-$4,800/mo</span></div><div style="font-size:11px;color:var(--text3)">3 query hashes account for 25% of analytics spend · missing partition filters · run Query Optimisation Agent</div></div></div></div>
      <div class="de-row-card"><div style="display:flex;gap:9px;align-items:flex-start"><div class="de-lbar de-lbar-warn"></div><div style="flex:1"><div style="display:flex;justify-content:space-between"><div style="font-size:12px;font-weight:500;color:var(--text)">Drop 12 unused tables (>90 days no query)</div><span style="font-family:var(--mono);font-size:11px;color:var(--accent)">-$1,800/mo</span></div><div style="font-size:11px;color:var(--text3)">Combined 4.2TB in Snowflake storage · zero queries in 90 days · archive or drop after owner confirmation</div></div></div></div>
      <div class="de-row-card"><div style="display:flex;gap:9px;align-items:flex-start"><div class="de-lbar de-lbar-warn"></div><div style="flex:1"><div style="display:flex;justify-content:space-between"><div style="font-size:12px;font-weight:500;color:var(--text)">Enable result_scan caching for repeated BI queries</div><span style="font-family:var(--mono);font-size:11px;color:var(--accent)">-$5,600/mo</span></div><div style="font-size:11px;color:var(--text3)">47 identical query patterns re-execute daily without cache · RESULT_SCAN + session caching reduces re-compute</div></div></div></div>
    </div>
  </div>`;
  document.getElementById('de-panel-ftr').innerHTML = `<button class="de-btn de-btn-g" onclick="deGo(2)">← Back</button><div style="display:flex;gap:7px"><button class="de-expbtn">Export PDF report</button><button class="de-expbtn">Email to stakeholders</button><button class="de-btn de-btn-p" onclick="closeDePanel()">Done ✓</button></div>`;
}

// ============================================================
//  Window Exports
// ============================================================
window.openPanel = openPanel;
window.closePanel = closePanel;
window.goToStep = goToStep;
window.selectAgent = selectAgent;
window.switchDomain = switchDomain;
window.toggleFolder = toggleFolder;
window.handleConnect = handleConnect;
window.selectEpic = selectEpic;
window.selectAllEpics = selectAllEpics;
window.handleGitConnect = handleGitConnect;
window.skipGitConfig = skipGitConfig;
window.handleCloneAndOpen = handleCloneAndOpen;
window.handlePushCode = handlePushCode;
window.handleCreatePR = handleCreatePR;
window.toggleAC = toggleAC;
window.exportPDF = exportPDF;
window.copyPoMarkdown = copyPoMarkdown;
window.publishStoriesToJira = publishStoriesToJira;
window.toggleTheme = toggleTheme;
window.toggleItemSelection = toggleItemSelection;
window.selectAllItems = selectAllItems;
window.openPromptEditor = openPromptEditor;
window.closePromptEditor = closePromptEditor;
window.saveAgentPrompt = saveAgentPrompt;
window.resetAgentPrompt = resetAgentPrompt;
// DE agent panel functions exposed globally
window.openDePanel = openDePanel;
window.closeDePanel = closeDePanel;
window.deGo = deGo;
window.de_s1_discovery = de_s1_discovery;
window.de_s2_discovery = de_s2_discovery;
window.de_s3_discovery = de_s3_discovery;
window.de_s1_modelling = de_s1_modelling;
window.de_s2_modelling = de_s2_modelling;
window.de_s3_modelling = de_s3_modelling;
window.de_s1_governance = de_s1_governance;
window.de_s2_governance = de_s2_governance;
window.de_s3_governance = de_s3_governance;
window.de_s1_pipelinedesign = de_s1_pipelinedesign;
window.de_s2_pipelinedesign = de_s2_pipelinedesign;
window.de_s3_pipelinedesign = de_s3_pipelinedesign;
window.de_s1_etl = de_s1_etl;
window.de_s2_etl = de_s2_etl;
window.de_s3_etl = de_s3_etl;
window.de_s1_streaming = de_s1_streaming;
window.de_s2_streaming = de_s2_streaming;
window.de_s3_streaming = de_s3_streaming;
window.de_s1_dq = de_s1_dq;
window.de_s2_dq = de_s2_dq;
window.de_s3_dq = de_s3_dq;
window.de_s1_queryopt = de_s1_queryopt;
window.de_s2_queryopt = de_s2_queryopt;
window.de_s3_queryopt = de_s3_queryopt;
window.de_s1_lineage = de_s1_lineage;
window.de_s2_lineage = de_s2_lineage;
window.de_s3_lineage = de_s3_lineage;
window.de_s1_monitoring = de_s1_monitoring;
window.de_s2_monitoring = de_s2_monitoring;
window.de_s3_monitoring = de_s3_monitoring;
window.de_s1_cost = de_s1_cost;
window.de_s2_cost = de_s2_cost;
window.de_s3_cost = de_s3_cost;
window.deFtr = deFtr;

initializeTheme();

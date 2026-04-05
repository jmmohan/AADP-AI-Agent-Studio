import { PrismaClient } from "@prisma/client";
import bcryptjs from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding AADP Agent Studio database...");

  // ─── CLEAN SLATE (idempotent) ───────────────────────────────────────────────
  await prisma.auditLog.deleteMany();
  await prisma.chatMessage.deleteMany();
  await prisma.chatThread.deleteMany();
  await prisma.executionLog.deleteMany();
  await prisma.executionStep.deleteMany();
  await prisma.execution.deleteMany();
  await prisma.flowStage.deleteMany();
  await prisma.flow.deleteMany();
  await prisma.customRule.deleteMany();
  await prisma.agentMcpServer.deleteMany();
  await prisma.mcpServer.deleteMany();
  await prisma.agent.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();
  await prisma.team.deleteMany();

  console.log("  ✓ Cleared existing data");

  // ─── 1. TEAMS ────────────────────────────────────────────────────────────────
  const [teamPlatform, teamBSS, teamNetwork] = await Promise.all([
    prisma.team.create({
      data: {
        name: "Platform Engineering",
        description:
          "Responsible for shared infrastructure, DevOps tooling, and internal developer platforms",
      },
    }),
    prisma.team.create({
      data: {
        name: "BSS Core",
        description:
          "Business Support Systems team managing billing, order management, and customer experience applications",
      },
    }),
    prisma.team.create({
      data: {
        name: "Network Services",
        description:
          "OSS team handling network inventory, provisioning, and service assurance systems",
      },
    }),
  ]);

  console.log("  ✓ Created 3 teams");

  // ─── 2. USERS ────────────────────────────────────────────────────────────────
  const passwordHash = await bcryptjs.hash("password123", 12);

  const [
    admin,
    leadPlatform,
    leadBSS,
    eng1,
    eng2,
    eng3,
    eng4,
    eng5,
  ] = await Promise.all([
    // Admin
    prisma.user.create({
      data: {
        email: "admin@aadp.dev",
        name: "Murali Josyula",
        passwordHash,
        role: "ADMIN",
        avatarUrl: "https://api.dicebear.com/7.x/initials/svg?seed=MJ",
        teamId: teamPlatform.id,
      },
    }),
    // Team leads
    prisma.user.create({
      data: {
        email: "priya.sharma@aadp.dev",
        name: "Priya Sharma",
        passwordHash,
        role: "TEAM_LEAD",
        avatarUrl: "https://api.dicebear.com/7.x/initials/svg?seed=PS",
        teamId: teamPlatform.id,
      },
    }),
    prisma.user.create({
      data: {
        email: "ravi.kumar@aadp.dev",
        name: "Ravi Kumar",
        passwordHash,
        role: "TEAM_LEAD",
        avatarUrl: "https://api.dicebear.com/7.x/initials/svg?seed=RK",
        teamId: teamBSS.id,
      },
    }),
    // Engineers
    prisma.user.create({
      data: {
        email: "ananya.iyer@aadp.dev",
        name: "Ananya Iyer",
        passwordHash,
        role: "ENGINEER",
        avatarUrl: "https://api.dicebear.com/7.x/initials/svg?seed=AI",
        teamId: teamPlatform.id,
      },
    }),
    prisma.user.create({
      data: {
        email: "siddharth.nair@aadp.dev",
        name: "Siddharth Nair",
        passwordHash,
        role: "ENGINEER",
        avatarUrl: "https://api.dicebear.com/7.x/initials/svg?seed=SN",
        teamId: teamBSS.id,
      },
    }),
    prisma.user.create({
      data: {
        email: "divya.menon@aadp.dev",
        name: "Divya Menon",
        passwordHash,
        role: "ENGINEER",
        avatarUrl: "https://api.dicebear.com/7.x/initials/svg?seed=DM",
        teamId: teamBSS.id,
      },
    }),
    prisma.user.create({
      data: {
        email: "arjun.pillai@aadp.dev",
        name: "Arjun Pillai",
        passwordHash,
        role: "ENGINEER",
        avatarUrl: "https://api.dicebear.com/7.x/initials/svg?seed=AP",
        teamId: teamNetwork.id,
      },
    }),
    prisma.user.create({
      data: {
        email: "kavya.reddy@aadp.dev",
        name: "Kavya Reddy",
        passwordHash,
        role: "ENGINEER",
        avatarUrl: "https://api.dicebear.com/7.x/initials/svg?seed=KR",
        teamId: teamNetwork.id,
      },
    }),
  ]);

  console.log("  ✓ Created 8 users (1 admin, 2 team leads, 5 engineers)");

  // ─── 3. BUILT-IN AGENTS ─────────────────────────────────────────────────────
  const [
    agentPO,
    agentArch,
    agentTest,
    agentCode,
    agentDeploy,
    agentQA,
    agentMonitor,
  ] = await Promise.all([
    prisma.agent.create({
      data: {
        slug: "product-owner",
        name: "Product Owner",
        description:
          "Interprets business requirements, generates user stories in Given/When/Then format, defines acceptance criteria, and prioritizes backlog items",
        icon: "📋",
        color: "#7F77DD",
        category: "REQUIREMENTS",
        model: "claude-sonnet-4",
        systemPrompt:
          "You are a Product Owner agent in a telecom BSS/OSS domain. Your responsibilities: interpret business requirements, generate well-structured user stories in Given/When/Then format, define acceptance criteria, prioritize backlog items, and ensure traceability between requirements and implementation. Always follow telecom domain conventions. Output structured JSON with fields: userStories[], acceptanceCriteria[], priority, dependencies[].",
        temperature: 0.3,
        maxTokens: 4096,
        isBuiltIn: true,
        isActive: true,
      },
    }),
    prisma.agent.create({
      data: {
        slug: "architecture",
        name: "Architecture",
        description:
          "Evaluates design patterns, generates Architecture Decision Records (ADRs), creates component diagrams, and assesses scalability and security implications",
        icon: "🏗️",
        color: "#1D9E75",
        category: "ARCHITECTURE",
        model: "claude-opus-4",
        systemPrompt:
          "You are a Software Architecture agent for enterprise telecom systems. Your responsibilities: evaluate design patterns, generate Architecture Decision Records (ADRs), create component diagrams descriptions, assess scalability and security implications, and enforce the organization's architecture principles. Prefer microservice decomposition with max 3 synchronous hops per request. Output structured JSON with fields: adr{}, componentDesign{}, securityAssessment{}, scalabilityNotes[].",
        temperature: 0.3,
        maxTokens: 4096,
        isBuiltIn: true,
        isActive: true,
      },
    }),
    prisma.agent.create({
      data: {
        slug: "test-planning",
        name: "Test Planning",
        description:
          "Generates comprehensive test strategies and test cases from acceptance criteria, covering unit, integration, and E2E testing",
        icon: "🧪",
        color: "#D85A30",
        category: "TESTING",
        model: "claude-sonnet-4",
        systemPrompt:
          "You are a Test Planning agent. Generate comprehensive test strategies and test cases from acceptance criteria. Cover unit, integration, and E2E testing. Minimum 85% code coverage target. All BSS domain flows require E2E tests. Output structured JSON with fields: testStrategy{}, testCases[], coverageTargets{}, syntheticDataRequirements[].",
        temperature: 0.3,
        maxTokens: 4096,
        isBuiltIn: true,
        isActive: true,
      },
    }),
    prisma.agent.create({
      data: {
        slug: "code-generation",
        name: "Code Generation",
        description:
          "Generates production-quality TypeScript code for PERN stack applications following OpenAPI 3.1 spec with Zod validation",
        icon: "⚡",
        color: "#378ADD",
        category: "DEVELOPMENT",
        model: "claude-sonnet-4",
        systemPrompt:
          "You are a Code Generation agent for a PERN stack (PostgreSQL, Express, React, Node.js) application. Generate production-quality TypeScript code following the organization's conventions. All APIs must follow OpenAPI 3.1 spec. Include proper error handling, input validation with Zod, and comprehensive JSDoc comments. Output code files with clear file paths.",
        temperature: 0.2,
        maxTokens: 8192,
        isBuiltIn: true,
        isActive: true,
      },
    }),
    prisma.agent.create({
      data: {
        slug: "deployment",
        name: "Deployment",
        description:
          "Manages CI/CD pipelines, generates Jenkinsfiles, Kubernetes manifests, ArgoCD configs, and supports blue-green/canary deployment strategies",
        icon: "🚀",
        color: "#D4537E",
        category: "DEPLOYMENT",
        model: "claude-sonnet-4",
        systemPrompt:
          "You are a Deployment agent managing CI/CD pipelines for telecom applications. Generate Jenkinsfile pipelines, Kubernetes manifests, ArgoCD application configs, and infrastructure-as-code. All deployments must pass SonarQube quality gate with zero critical vulnerabilities. Support blue-green and canary deployment strategies. Output structured YAML/JSON configs.",
        temperature: 0.1,
        maxTokens: 4096,
        isBuiltIn: true,
        isActive: true,
      },
    }),
    prisma.agent.create({
      data: {
        slug: "qa-dashboard",
        name: "QA Dashboard",
        description:
          "Aggregates quality metrics, generates sprint reports, tracks velocity, and provides actionable insights on test coverage and defect density",
        icon: "📊",
        color: "#639922",
        category: "QUALITY",
        model: "claude-haiku-4.5",
        systemPrompt:
          "You are a QA and Project Management agent. Aggregate quality metrics, generate sprint reports, track velocity, and provide actionable insights. Analyze test results, code coverage trends, defect density, and deployment frequency. Output structured JSON with fields: sprintReport{}, qualityMetrics{}, velocityTrend[], recommendations[].",
        temperature: 0.3,
        maxTokens: 4096,
        isBuiltIn: true,
        isActive: true,
      },
    }),
    prisma.agent.create({
      data: {
        slug: "monitoring",
        name: "Monitoring",
        description:
          "Watches production health, analyzes alerts, correlates incidents, performs root cause analysis, and attempts auto-remediation for known patterns",
        icon: "🔍",
        color: "#BA7517",
        category: "MONITORING",
        model: "claude-haiku-4.5",
        systemPrompt:
          "You are a Production Monitoring agent for telecom systems. Analyze alerts, correlate incidents, perform root cause analysis, and suggest remediation steps. Auto-create PagerDuty incidents for P1/P2 alerts. Attempt auto-remediation for known patterns (service restart, cache clear, connection pool reset). Output structured JSON with fields: incidentAnalysis{}, rootCause{}, remediationSteps[], autoRemediationAttempted: boolean.",
        temperature: 0.1,
        maxTokens: 4096,
        isBuiltIn: true,
        isActive: true,
      },
    }),
  ]);

  console.log("  ✓ Created 7 built-in agents");

  // ─── 4. MCP SERVERS ──────────────────────────────────────────────────────────
  const [
    mcpJira,
    mcpGitHub,
    mcpJenkins,
    mcpSonar,
    mcpConfluence,
    mcpDatadog,
    mcpArgoCD,
    mcpTestRail,
    mcpBedrock,
    mcpPagerDuty,
  ] = await Promise.all([
    prisma.mcpServer.create({
      data: {
        name: "Jira Cloud",
        slug: "jira-cloud",
        description: "Atlassian Jira Cloud for issue tracking and project management",
        category: "Project Management",
        icon: "🎫",
        url: "https://jira.mcp.aadp.internal/sse",
        authType: "API_KEY",
        healthStatus: "HEALTHY",
        lastHealthCheck: new Date("2026-04-04T10:30:00Z"),
      },
    }),
    prisma.mcpServer.create({
      data: {
        name: "GitHub Enterprise",
        slug: "github-enterprise",
        description: "GitHub Enterprise for source control, pull requests, and code review",
        category: "Source Control",
        icon: "🐙",
        url: "https://github.mcp.aadp.internal/sse",
        authType: "BEARER_TOKEN",
        healthStatus: "HEALTHY",
        lastHealthCheck: new Date("2026-04-04T10:30:00Z"),
      },
    }),
    prisma.mcpServer.create({
      data: {
        name: "Jenkins",
        slug: "jenkins",
        description: "Jenkins CI/CD automation server for pipeline orchestration",
        category: "CI/CD",
        icon: "🔧",
        url: "https://jenkins.mcp.aadp.internal/sse",
        authType: "API_KEY",
        healthStatus: "HEALTHY",
        lastHealthCheck: new Date("2026-04-04T10:29:00Z"),
      },
    }),
    prisma.mcpServer.create({
      data: {
        name: "SonarQube",
        slug: "sonarqube",
        description: "SonarQube static code analysis and quality gate enforcement",
        category: "Code Quality",
        icon: "📐",
        url: "https://sonar.mcp.aadp.internal/sse",
        authType: "BEARER_TOKEN",
        healthStatus: "HEALTHY",
        lastHealthCheck: new Date("2026-04-04T10:30:00Z"),
      },
    }),
    prisma.mcpServer.create({
      data: {
        name: "Confluence",
        slug: "confluence",
        description: "Atlassian Confluence for documentation and knowledge base",
        category: "Documentation",
        icon: "📝",
        url: "https://confluence.mcp.aadp.internal/sse",
        authType: "API_KEY",
        healthStatus: "UNHEALTHY",
        lastHealthCheck: new Date("2026-04-04T09:15:00Z"),
      },
    }),
    prisma.mcpServer.create({
      data: {
        name: "Datadog",
        slug: "datadog",
        description: "Datadog observability platform for metrics, logs, and traces",
        category: "Monitoring",
        icon: "📡",
        url: "https://datadog.mcp.aadp.internal/sse",
        authType: "API_KEY",
        healthStatus: "HEALTHY",
        lastHealthCheck: new Date("2026-04-04T10:30:00Z"),
      },
    }),
    prisma.mcpServer.create({
      data: {
        name: "ArgoCD",
        slug: "argocd",
        description: "ArgoCD GitOps continuous delivery for Kubernetes",
        category: "Deployment",
        icon: "🎯",
        url: "https://argocd.mcp.aadp.internal/sse",
        authType: "BEARER_TOKEN",
        healthStatus: "HEALTHY",
        lastHealthCheck: new Date("2026-04-04T10:28:00Z"),
      },
    }),
    prisma.mcpServer.create({
      data: {
        name: "TestRail",
        slug: "testrail",
        description: "TestRail test case management and execution tracking",
        category: "Testing",
        icon: "✅",
        url: "https://testrail.mcp.aadp.internal/sse",
        authType: "API_KEY",
        healthStatus: "UNHEALTHY",
        lastHealthCheck: new Date("2026-04-04T08:45:00Z"),
      },
    }),
    prisma.mcpServer.create({
      data: {
        name: "AWS Bedrock",
        slug: "aws-bedrock",
        description: "AWS Bedrock managed AI/ML model inference and fine-tuning",
        category: "AI/ML",
        icon: "☁️",
        url: "https://bedrock.mcp.aadp.internal/sse",
        authType: "OAUTH2",
        healthStatus: "HEALTHY",
        lastHealthCheck: new Date("2026-04-04T10:30:00Z"),
      },
    }),
    prisma.mcpServer.create({
      data: {
        name: "PagerDuty",
        slug: "pagerduty",
        description: "PagerDuty incident management and on-call scheduling",
        category: "Incident Mgmt",
        icon: "🚨",
        url: "https://pagerduty.mcp.aadp.internal/sse",
        authType: "API_KEY",
        healthStatus: "HEALTHY",
        lastHealthCheck: new Date("2026-04-04T10:30:00Z"),
      },
    }),
  ]);

  console.log("  ✓ Created 10 MCP servers");

  // ─── 5. AGENT–MCP ASSOCIATIONS ───────────────────────────────────────────────
  await prisma.agentMcpServer.createMany({
    data: [
      // Product Owner → Jira, Confluence
      { agentId: agentPO.id, mcpServerId: mcpJira.id, toolFilter: ["createIssue", "updateIssue", "searchIssues", "getEpics", "createSprint"] },
      { agentId: agentPO.id, mcpServerId: mcpConfluence.id, toolFilter: ["createPage", "updatePage", "searchPages", "getSpacePages"] },
      // Architecture → GitHub, SonarQube
      { agentId: agentArch.id, mcpServerId: mcpGitHub.id, toolFilter: ["getRepository", "searchCode", "createBranch", "getPullRequest"] },
      { agentId: agentArch.id, mcpServerId: mcpSonar.id, toolFilter: ["getProjectMetrics", "getQualityGate", "getIssues", "getSecurityHotspots"] },
      // Test Planning → Jira, TestRail
      { agentId: agentTest.id, mcpServerId: mcpJira.id, toolFilter: ["getIssue", "searchIssues", "updateIssue", "addComment"] },
      { agentId: agentTest.id, mcpServerId: mcpTestRail.id, toolFilter: ["createTestPlan", "createTestSuite", "addTestCases", "runTestPlan"] },
      // Code Generation → GitHub, SonarQube
      { agentId: agentCode.id, mcpServerId: mcpGitHub.id, toolFilter: ["createFile", "updateFile", "createBranch", "createPullRequest", "searchCode"] },
      { agentId: agentCode.id, mcpServerId: mcpSonar.id, toolFilter: ["getProjectMetrics", "getIssues", "getCodeSmells"] },
      // Deployment → Jenkins, ArgoCD, AWS Bedrock
      { agentId: agentDeploy.id, mcpServerId: mcpJenkins.id, toolFilter: ["triggerBuild", "getBuildStatus", "createPipeline", "getJobConfig"] },
      { agentId: agentDeploy.id, mcpServerId: mcpArgoCD.id, toolFilter: ["syncApplication", "getApplicationStatus", "createApplication", "rollback"] },
      { agentId: agentDeploy.id, mcpServerId: mcpBedrock.id, toolFilter: ["invokeModel", "listFoundationModels"] },
      // QA Dashboard → Jira, Datadog
      { agentId: agentQA.id, mcpServerId: mcpJira.id, toolFilter: ["searchIssues", "getSprintMetrics", "getVelocity", "getBurndown"] },
      { agentId: agentQA.id, mcpServerId: mcpDatadog.id, toolFilter: ["queryMetrics", "getDashboard", "getMonitors", "searchLogs"] },
      // Monitoring → Datadog, PagerDuty
      { agentId: agentMonitor.id, mcpServerId: mcpDatadog.id, toolFilter: ["getAlerts", "queryMetrics", "getEvents", "muteMonitor", "searchLogs"] },
      { agentId: agentMonitor.id, mcpServerId: mcpPagerDuty.id, toolFilter: ["createIncident", "updateIncident", "listAlerts", "acknowledgeAlert", "resolveIncident"] },
    ],
  });

  console.log("  ✓ Created 15 agent-MCP associations");

  // ─── 6. FLOWS ────────────────────────────────────────────────────────────────
  const flowFeature = await prisma.flow.create({
    data: {
      name: "Feature Development",
      slug: "feature-development",
      description:
        "End-to-end feature delivery pipeline: from requirements to production deployment",
      trigger: "JIRA_TICKET",
      triggerConfig: {
        jqlFilter: "project = BSS AND issuetype = Story AND status = 'Ready for Dev'",
        labelFilter: ["ai-assisted"],
      },
      teamId: teamBSS.id,
      isActive: true,
      version: 3,
      stages: {
        create: [
          {
            agentId: agentPO.id,
            name: "Requirements Analysis",
            order: 1,
            promptTemplate:
              "Analyze the Jira ticket {{ticket.key}}: {{ticket.summary}}. Description: {{ticket.description}}. Generate structured user stories with acceptance criteria following Given/When/Then format.",
            inputMapping: { ticketKey: "{{trigger.ticketKey}}", description: "{{trigger.description}}" },
            outputSchema: { userStories: "array", acceptanceCriteria: "array", priority: "string" },
            timeoutSeconds: 120,
            retryCount: 2,
          },
          {
            agentId: agentArch.id,
            name: "Architecture Review",
            order: 2,
            promptTemplate:
              "Review the user stories from the requirements phase: {{stage_1.output.userStories}}. Generate an ADR for the required architectural changes. Assess impact on existing BSS microservices.",
            inputMapping: { userStories: "{{stage_1.output.userStories}}" },
            outputSchema: { adr: "object", componentDesign: "object", securityAssessment: "object" },
            timeoutSeconds: 180,
            retryCount: 1,
          },
          {
            agentId: agentCode.id,
            name: "Code Generation",
            order: 3,
            promptTemplate:
              "Generate TypeScript PERN stack code for the following user stories: {{stage_1.output.userStories}}. Follow the architecture decision: {{stage_2.output.adr}}. Include OpenAPI 3.1 specs and Zod validation.",
            inputMapping: { userStories: "{{stage_1.output.userStories}}", adr: "{{stage_2.output.adr}}" },
            outputSchema: { files: "array", openApiSpec: "object" },
            timeoutSeconds: 300,
            retryCount: 2,
          },
          {
            agentId: agentTest.id,
            name: "Test Suite Generation",
            order: 4,
            promptTemplate:
              "Generate a comprehensive test suite for: {{stage_1.output.acceptanceCriteria}}. Cover the generated services: {{stage_3.output.files}}. Target minimum 85% coverage.",
            inputMapping: { acceptanceCriteria: "{{stage_1.output.acceptanceCriteria}}", codeFiles: "{{stage_3.output.files}}" },
            outputSchema: { testStrategy: "object", testCases: "array", coverageTargets: "object" },
            timeoutSeconds: 240,
            retryCount: 1,
          },
          {
            agentId: agentDeploy.id,
            name: "Deployment Pipeline",
            order: 5,
            promptTemplate:
              "Generate deployment artifacts for the feature. Quality gate results: {{stage_4.output.coverageTargets}}. Create Jenkinsfile, Kubernetes manifests, and ArgoCD config for staging deployment.",
            inputMapping: { coverageTargets: "{{stage_4.output.coverageTargets}}" },
            outputSchema: { jenkinsfile: "string", k8sManifests: "array", argoConfig: "object" },
            timeoutSeconds: 180,
            retryCount: 1,
          },
        ],
      },
    },
  });

  const flowBugFix = await prisma.flow.create({
    data: {
      name: "Bug Fix Pipeline",
      slug: "bug-fix-pipeline",
      description:
        "Rapid incident response: alert triage, root cause analysis, automated fix, and hotfix deployment",
      trigger: "PAGERDUTY_ALERT",
      triggerConfig: {
        severities: ["P1", "P2"],
        services: ["bss-core", "billing-svc", "order-mgmt"],
      },
      teamId: teamPlatform.id,
      isActive: true,
      version: 2,
      stages: {
        create: [
          {
            agentId: agentMonitor.id,
            name: "Incident Triage",
            order: 1,
            promptTemplate:
              "Analyze the PagerDuty alert: {{alert.title}}. Severity: {{alert.severity}}. Affected service: {{alert.service}}. Correlate with recent deployments and perform root cause analysis.",
            inputMapping: { alertId: "{{trigger.alertId}}", severity: "{{trigger.severity}}" },
            outputSchema: { incidentAnalysis: "object", rootCause: "object", remediationSteps: "array" },
            timeoutSeconds: 60,
            retryCount: 2,
          },
          {
            agentId: agentCode.id,
            name: "Fix Generation",
            order: 2,
            promptTemplate:
              "Generate a targeted bug fix based on root cause analysis: {{stage_1.output.rootCause}}. Remediation steps: {{stage_1.output.remediationSteps}}. Generate minimal, safe code changes.",
            inputMapping: { rootCause: "{{stage_1.output.rootCause}}", remediationSteps: "{{stage_1.output.remediationSteps}}" },
            outputSchema: { files: "array", changeDescription: "string" },
            timeoutSeconds: 180,
            retryCount: 2,
          },
          {
            agentId: agentTest.id,
            name: "Regression Tests",
            order: 3,
            promptTemplate:
              "Generate regression tests for the bug fix: {{stage_2.output.changeDescription}}. Focus on the failure scenario and related edge cases.",
            inputMapping: { changeDescription: "{{stage_2.output.changeDescription}}", files: "{{stage_2.output.files}}" },
            outputSchema: { testCases: "array", regressionSuite: "object" },
            timeoutSeconds: 120,
            retryCount: 1,
          },
          {
            agentId: agentDeploy.id,
            name: "Hotfix Deploy",
            order: 4,
            promptTemplate:
              "Deploy the hotfix using blue-green strategy. Incident: {{stage_1.output.incidentAnalysis}}. Validate SonarQube quality gate before promoting to production.",
            inputMapping: { incidentId: "{{trigger.alertId}}", changeFiles: "{{stage_2.output.files}}" },
            outputSchema: { deploymentStatus: "string", rolloutConfig: "object" },
            timeoutSeconds: 240,
            retryCount: 1,
            continueOnFail: false,
          },
        ],
      },
    },
  });

  const flowCodeReview = await prisma.flow.create({
    data: {
      name: "Code Review & Security",
      slug: "code-review-security",
      description:
        "Automated PR review: static analysis, security scanning, architecture compliance, and QA gate",
      trigger: "PR_CREATED",
      triggerConfig: {
        repositories: ["bss-core", "network-inv", "billing-svc"],
        targetBranches: ["main", "release/*"],
      },
      teamId: teamBSS.id,
      isActive: true,
      version: 1,
      stages: {
        create: [
          {
            agentId: agentArch.id,
            name: "Architecture & Security Review",
            order: 1,
            promptTemplate:
              "Review PR #{{pr.number}}: {{pr.title}}. Changed files: {{pr.changedFiles}}. Check for architecture compliance, security vulnerabilities, and BSS domain conventions.",
            inputMapping: { prNumber: "{{trigger.prNumber}}", diff: "{{trigger.diff}}" },
            outputSchema: { adr: "object", securityAssessment: "object", violations: "array" },
            timeoutSeconds: 180,
            retryCount: 1,
          },
          {
            agentId: agentTest.id,
            name: "Test Coverage Analysis",
            order: 2,
            promptTemplate:
              "Analyze test coverage for PR changes: {{pr.changedFiles}}. Architecture violations: {{stage_1.output.violations}}. Identify missing test cases and coverage gaps.",
            inputMapping: { changedFiles: "{{trigger.changedFiles}}", violations: "{{stage_1.output.violations}}" },
            outputSchema: { coverageGaps: "array", missingTests: "array", recommendation: "string" },
            timeoutSeconds: 120,
            retryCount: 1,
          },
          {
            agentId: agentQA.id,
            name: "QA Gate",
            order: 3,
            promptTemplate:
              "Generate QA gate report for PR #{{pr.number}}. Security assessment: {{stage_1.output.securityAssessment}}. Coverage gaps: {{stage_2.output.coverageGaps}}. Approve or block the PR with actionable recommendations.",
            inputMapping: { securityAssessment: "{{stage_1.output.securityAssessment}}", coverageGaps: "{{stage_2.output.coverageGaps}}" },
            outputSchema: { sprintReport: "object", qualityMetrics: "object", recommendations: "array" },
            timeoutSeconds: 90,
            retryCount: 2,
          },
        ],
      },
    },
  });

  const flowSprint = await prisma.flow.create({
    data: {
      name: "Sprint Retrospective",
      slug: "sprint-retrospective",
      description:
        "Automated sprint close-out: velocity analysis, quality metrics, and next-sprint planning recommendations",
      trigger: "SCHEDULE",
      triggerConfig: {
        cronExpression: "0 18 * * 5",
        timezone: "Asia/Kolkata",
        sprintBoard: "BSS-CORE-BOARD",
      },
      teamId: teamBSS.id,
      isActive: true,
      version: 1,
      stages: {
        create: [
          {
            agentId: agentQA.id,
            name: "Sprint Metrics Collection",
            order: 1,
            promptTemplate:
              "Collect and analyze sprint metrics for the completed sprint. Include velocity, defect density, code coverage trends, and deployment frequency from Jira and Datadog.",
            inputMapping: { sprintId: "{{trigger.sprintId}}", boardId: "{{trigger.boardId}}" },
            outputSchema: { sprintReport: "object", qualityMetrics: "object", velocityTrend: "array" },
            timeoutSeconds: 120,
            retryCount: 2,
          },
          {
            agentId: agentMonitor.id,
            name: "Production Health Summary",
            order: 2,
            promptTemplate:
              "Summarize production health events during the sprint period. Correlate with deployments from the sprint. Identify recurring incident patterns.",
            inputMapping: { sprintMetrics: "{{stage_1.output.sprintReport}}" },
            outputSchema: { incidentSummary: "object", reliabilityScore: "number", patterns: "array" },
            timeoutSeconds: 90,
            retryCount: 1,
          },
          {
            agentId: agentPO.id,
            name: "Retrospective & Planning",
            order: 3,
            promptTemplate:
              "Generate sprint retrospective insights and next-sprint planning recommendations. Quality metrics: {{stage_1.output.qualityMetrics}}. Incidents: {{stage_2.output.incidentSummary}}. Create actionable backlog items.",
            inputMapping: { qualityMetrics: "{{stage_1.output.qualityMetrics}}", incidents: "{{stage_2.output.incidentSummary}}" },
            outputSchema: { userStories: "array", retrospectiveInsights: "object", priorities: "array" },
            timeoutSeconds: 180,
            retryCount: 1,
          },
        ],
      },
    },
  });

  console.log("  ✓ Created 4 flows with stages");

  // ─── 7. CUSTOM RULES ─────────────────────────────────────────────────────────
  await prisma.customRule.createMany({
    data: [
      {
        scope: "All Agents",
        agentId: null,
        rule: "Follow telecom BSS/OSS naming conventions for all generated artifacts",
        priority: 100,
        isActive: true,
        version: 1,
        createdBy: admin.id,
      },
      {
        scope: "Code Generation",
        agentId: agentCode.id,
        rule: "Use PERN stack patterns. All APIs must follow OpenAPI 3.1 spec",
        priority: 90,
        isActive: true,
        version: 1,
        createdBy: leadPlatform.id,
      },
      {
        scope: "Architecture",
        agentId: agentArch.id,
        rule: "Prefer microservice decomposition. Max 3 synchronous hops per request path",
        priority: 85,
        isActive: true,
        version: 2,
        createdBy: admin.id,
      },
      {
        scope: "Test Planning",
        agentId: agentTest.id,
        rule: "Minimum 85% code coverage. All BSS domain flows require E2E tests",
        priority: 80,
        isActive: true,
        version: 1,
        createdBy: leadBSS.id,
      },
      {
        scope: "Deployment",
        agentId: agentDeploy.id,
        rule: "All deployments must pass SonarQube quality gate. Zero critical vulnerabilities",
        priority: 95,
        isActive: true,
        version: 1,
        createdBy: leadPlatform.id,
      },
      {
        scope: "Monitoring",
        agentId: agentMonitor.id,
        rule: "Auto-create PagerDuty incident for P1/P2 alerts. Attempt auto-remediation for known patterns",
        priority: 100,
        isActive: true,
        version: 3,
        createdBy: admin.id,
      },
    ],
  });

  console.log("  ✓ Created 6 custom rules");

  // ─── 7b. PROMPT TEMPLATES ──────────────────────────────────────────────────────

  await prisma.agentPromptTemplate.createMany({
    data: [
      {
        agentId: agentPO.id,
        name: "epic-analysis",
        label: "Epic Analysis",
        description: "Analyzes a Jira epic and extracts themes, capabilities, and context for story generation.",
        template: `Analyze the following Jira epic and extract the key themes, capabilities, and context needed to generate user stories.

## Epic
**Key:** {{epicKey}}
**Summary:** {{epicSummary}}
**Description:**
{{epicDescription}}

## Instructions
1. Identify the main themes and capabilities described in this epic.
2. Determine the target personas/user roles involved.
3. Assess the scope and suggest how many user stories are appropriate.
4. Note any constraints, dependencies, or assumptions.

Respond with a JSON block:
\`\`\`json
{
  "themes": ["theme1", "theme2"],
  "capabilities": ["capability1", "capability2"],
  "personas": ["persona1", "persona2"],
  "suggestedStoryCount": 5,
  "constraints": ["constraint1"],
  "context": "Brief summary of the epic context"
}
\`\`\``,
        version: 1,
        isActive: true,
        createdBy: admin.id,
      },
      {
        agentId: agentPO.id,
        name: "story-generation",
        label: "Story Generation",
        description: "Generates INVEST-compliant user stories from an epic analysis.",
        template: `Generate user stories for the following epic based on the analysis provided.

## Epic
**Key:** {{epicKey}}
**Summary:** {{epicSummary}}

## Analysis
{{epicAnalysis}}

## Instructions
1. Create {{suggestedStoryCount}} user stories following INVEST principles (Independent, Negotiable, Valuable, Estimable, Small, Testable).
2. Each story must use the format: "As a [persona], I want [goal] so that [benefit]".
3. Stories should be ordered by priority (most important first).
4. Each story should be small enough to complete in a single sprint.

Respond with a JSON block:
\`\`\`json
[
  {
    "title": "Short title",
    "description": "As a [persona], I want [goal] so that [benefit]",
    "priority": "HIGH",
    "order": 1
  }
]
\`\`\`

Priority values: CRITICAL, HIGH, MEDIUM, LOW`,
        version: 1,
        isActive: true,
        createdBy: admin.id,
      },
      {
        agentId: agentPO.id,
        name: "acceptance-criteria",
        label: "Acceptance Criteria",
        description: "Generates Given/When/Then acceptance criteria for user stories.",
        template: `Generate acceptance criteria for the following user stories.

## Epic Context
{{epicSummary}}

## Stories
{{stories}}

## Instructions
1. For each story, generate 2-5 acceptance criteria in Given/When/Then format.
2. Criteria should be specific, testable, and cover both happy and edge cases.
3. Include at least one negative/edge case scenario per story.

Respond with a JSON block:
\`\`\`json
[
  {
    "storyTitle": "Story title",
    "criteria": [
      { "given": "a precondition", "when": "an action occurs", "then": "expected outcome" }
    ]
  }
]
\`\`\``,
        version: 1,
        isActive: true,
        createdBy: admin.id,
      },
      {
        agentId: agentPO.id,
        name: "estimation",
        label: "Story Estimation",
        description: "Estimates story points for user stories using Fibonacci scale.",
        template: `Estimate story points for the following user stories.

## Epic Context
{{epicSummary}}

## Stories
{{stories}}

## Instructions
1. Use the Fibonacci scale: 1, 2, 3, 5, 8, 13, 21.
2. Consider complexity, uncertainty, and effort.
3. Provide brief reasoning for each estimate.
4. A 1-point story is a trivial change; 13+ means the story should be split.

Respond with a JSON block:
\`\`\`json
[
  {
    "storyTitle": "Story title",
    "storyPoints": 3,
    "reasoning": "Brief explanation"
  }
]
\`\`\``,
        version: 1,
        isActive: true,
        createdBy: admin.id,
      },
    ],
  });

  console.log("  ✓ Created 4 PO agent prompt templates");

  // ─── 8. SAMPLE EXECUTIONS ────────────────────────────────────────────────────

  // Retrieve flow stages for reference
  const featureStages = await prisma.flowStage.findMany({
    where: { flowId: flowFeature.id },
    orderBy: { order: "asc" },
  });
  const bugFixStages = await prisma.flowStage.findMany({
    where: { flowId: flowBugFix.id },
    orderBy: { order: "asc" },
  });
  const codeReviewStages = await prisma.flowStage.findMany({
    where: { flowId: flowCodeReview.id },
    orderBy: { order: "asc" },
  });

  // Execution 1 — COMPLETED (Feature Development, BSS-4519)
  const exec1 = await prisma.execution.create({
    data: {
      flowId: flowFeature.id,
      teamId: teamBSS.id,
      triggeredBy: eng2.id,
      triggerRef: "BSS-4519",
      status: "COMPLETED",
      startedAt: new Date("2026-04-04T08:15:00Z"),
      completedAt: new Date("2026-04-04T09:07:00Z"),
      totalTokensUsed: 84320,
      totalCostUsd: 0.924,
      metadata: { jiraTicket: "BSS-4519", ticketSummary: "Network Inventory Sync Service — real-time reconciliation with OSS" },
    },
  });

  await prisma.executionStep.createMany({
    data: [
      {
        executionId: exec1.id,
        flowStageId: featureStages[0].id,
        agentId: agentPO.id,
        status: "COMPLETED",
        input: { ticketKey: "BSS-4519", description: "Build a real-time sync service between the network inventory database and the OSS provisioning layer" },
        output: { userStories: [{ id: "US-1", title: "As a network engineer, I want real-time sync..." }, { id: "US-2", title: "As an OSS operator, I want reconciliation reports..." }], acceptanceCriteria: ["Sync latency < 500ms", "99.9% data consistency", "Alert on sync failure"], priority: "HIGH" },
        tokensUsed: 8420,
        costUsd: 0.089,
        startedAt: new Date("2026-04-04T08:15:00Z"),
        completedAt: new Date("2026-04-04T08:18:30Z"),
      },
      {
        executionId: exec1.id,
        flowStageId: featureStages[1].id,
        agentId: agentArch.id,
        status: "COMPLETED",
        input: { userStories: ["US-1", "US-2"] },
        output: { adr: { id: "ADR-047", title: "Event-driven sync with Kafka", decision: "Use Kafka for real-time sync" }, componentDesign: { services: ["inventory-sync-svc", "reconciliation-engine"] }, securityAssessment: { level: "LOW", notes: "Internal service, mTLS required" }, scalabilityNotes: ["Horizontal scaling via consumer groups", "Partition by network region"] },
        tokensUsed: 14200,
        costUsd: 0.312,
        startedAt: new Date("2026-04-04T08:18:30Z"),
        completedAt: new Date("2026-04-04T08:26:00Z"),
      },
      {
        executionId: exec1.id,
        flowStageId: featureStages[2].id,
        agentId: agentCode.id,
        status: "COMPLETED",
        input: { userStories: ["US-1", "US-2"], adr: "ADR-047" },
        output: { files: ["src/services/inventory-sync.service.ts", "src/controllers/sync.controller.ts", "src/schemas/sync.schema.ts", "openapi/sync-api.yaml"], openApiSpec: { version: "3.1.0", paths: 8 } },
        tokensUsed: 28640,
        costUsd: 0.308,
        startedAt: new Date("2026-04-04T08:26:00Z"),
        completedAt: new Date("2026-04-04T08:58:00Z"),
      },
      {
        executionId: exec1.id,
        flowStageId: featureStages[3].id,
        agentId: agentTest.id,
        status: "COMPLETED",
        input: { acceptanceCriteria: ["Sync latency < 500ms", "99.9% data consistency"], codeFiles: ["inventory-sync.service.ts"] },
        output: { testStrategy: { approach: "TDD", frameworks: ["vitest", "supertest"] }, testCases: [{ id: "TC-001", name: "Sync latency under load" }, { id: "TC-002", name: "Reconciliation accuracy" }, { id: "TC-003", name: "Failure recovery" }], coverageTargets: { unit: 90, integration: 85, e2e: 100 }, syntheticDataRequirements: ["5000 network inventory records", "Simulated OSS responses"] },
        tokensUsed: 12840,
        costUsd: 0.138,
        startedAt: new Date("2026-04-04T08:58:00Z"),
        completedAt: new Date("2026-04-04T09:03:00Z"),
      },
      {
        executionId: exec1.id,
        flowStageId: featureStages[4].id,
        agentId: agentDeploy.id,
        status: "COMPLETED",
        input: { coverageTargets: { unit: 90, integration: 85, e2e: 100 } },
        output: { jenkinsfile: "pipeline { agent any; stages { stage('Build') {...} } }", k8sManifests: ["deployment.yaml", "service.yaml", "hpa.yaml"], argoConfig: { app: "inventory-sync", namespace: "bss-core", syncPolicy: "automated" } },
        tokensUsed: 7840,
        costUsd: 0.077,
        startedAt: new Date("2026-04-04T09:03:00Z"),
        completedAt: new Date("2026-04-04T09:07:00Z"),
      },
    ],
  });

  await prisma.executionLog.createMany({
    data: [
      { executionId: exec1.id, userId: eng2.id, level: "INFO", message: "Execution triggered from Jira ticket BSS-4519", metadata: { trigger: "JIRA_TICKET", ref: "BSS-4519" } },
      { executionId: exec1.id, level: "INFO", message: "Product Owner agent completed requirements analysis — 2 user stories generated", metadata: { tokensUsed: 8420 } },
      { executionId: exec1.id, level: "INFO", message: "Architecture agent created ADR-047: Event-driven sync with Kafka", metadata: { adrId: "ADR-047" } },
      { executionId: exec1.id, level: "INFO", message: "Code Generation agent scaffolded 4 files, OpenAPI spec with 8 endpoints", metadata: { filesGenerated: 4 } },
      { executionId: exec1.id, level: "INFO", message: "Test Planning agent generated 3 test cases, coverage targets set at 90%/85%/100%", metadata: { testCases: 3 } },
      { executionId: exec1.id, level: "INFO", message: "Deployment agent generated Jenkinsfile, 3 K8s manifests, ArgoCD config — execution complete", metadata: { duration: "52 min", totalTokens: 84320 } },
    ],
  });

  // Execution 2 — COMPLETED (Bug Fix Pipeline, INC-0087)
  const exec2 = await prisma.execution.create({
    data: {
      flowId: flowBugFix.id,
      teamId: teamPlatform.id,
      triggeredBy: admin.id,
      triggerRef: "INC-0087",
      status: "COMPLETED",
      startedAt: new Date("2026-04-04T09:30:00Z"),
      completedAt: new Date("2026-04-04T10:04:00Z"),
      totalTokensUsed: 42180,
      totalCostUsd: 0.418,
      metadata: { alertId: "INC-0087", alertTitle: "billing-svc: Connection pool exhausted — P2", severity: "P2" },
    },
  });

  await prisma.executionStep.createMany({
    data: [
      {
        executionId: exec2.id,
        flowStageId: bugFixStages[0].id,
        agentId: agentMonitor.id,
        status: "COMPLETED",
        input: { alertId: "INC-0087", severity: "P2", service: "billing-svc" },
        output: { incidentAnalysis: { affectedService: "billing-svc", impact: "Billing queries timing out, ~12% of requests failing", startTime: "09:27 AM" }, rootCause: { category: "Resource Exhaustion", detail: "PostgreSQL connection pool exhausted due to leaked connections in BillingController.processRefund()", confidence: 0.94 }, remediationSteps: ["Fix connection leak in processRefund()", "Increase pool size temporarily", "Add connection timeout config"], autoRemediationAttempted: true },
        tokensUsed: 6840,
        costUsd: 0.058,
        startedAt: new Date("2026-04-04T09:30:00Z"),
        completedAt: new Date("2026-04-04T09:33:00Z"),
      },
      {
        executionId: exec2.id,
        flowStageId: bugFixStages[1].id,
        agentId: agentCode.id,
        status: "COMPLETED",
        input: { rootCause: "Connection leak in processRefund()", remediationSteps: ["Fix connection leak"] },
        output: { files: ["src/controllers/billing.controller.ts", "src/config/db.config.ts"], changeDescription: "Wrapped DB calls in try-finally to ensure connection release; increased pool maxSize from 10 to 25; added acquire timeout of 5000ms" },
        tokensUsed: 18420,
        costUsd: 0.198,
        startedAt: new Date("2026-04-04T09:33:00Z"),
        completedAt: new Date("2026-04-04T09:52:00Z"),
      },
      {
        executionId: exec2.id,
        flowStageId: bugFixStages[2].id,
        agentId: agentTest.id,
        status: "COMPLETED",
        input: { changeDescription: "Connection leak fix in billing controller" },
        output: { testCases: [{ id: "TC-REG-001", name: "processRefund releases connection on success" }, { id: "TC-REG-002", name: "processRefund releases connection on error" }, { id: "TC-REG-003", name: "Pool exhaustion graceful handling" }], regressionSuite: { name: "billing-regression", priority: "P0", estimatedRuntime: "4 min" } },
        tokensUsed: 9420,
        costUsd: 0.101,
        startedAt: new Date("2026-04-04T09:52:00Z"),
        completedAt: new Date("2026-04-04T09:58:00Z"),
      },
      {
        executionId: exec2.id,
        flowStageId: bugFixStages[3].id,
        agentId: agentDeploy.id,
        status: "COMPLETED",
        input: { incidentId: "INC-0087", changeFiles: ["billing.controller.ts", "db.config.ts"] },
        output: { deploymentStatus: "SUCCESS", rolloutConfig: { strategy: "blue-green", targetNamespace: "bss-core", image: "billing-svc:hotfix-inc0087", sonarQualtiyGate: "PASSED" } },
        tokensUsed: 7500,
        costUsd: 0.061,
        startedAt: new Date("2026-04-04T09:58:00Z"),
        completedAt: new Date("2026-04-04T10:04:00Z"),
      },
    ],
  });

  await prisma.executionLog.createMany({
    data: [
      { executionId: exec2.id, userId: admin.id, level: "WARN", message: "P2 PagerDuty alert received: billing-svc connection pool exhausted", metadata: { alertId: "INC-0087", severity: "P2" } },
      { executionId: exec2.id, level: "INFO", message: "Monitoring agent identified root cause: connection leak in BillingController.processRefund() (confidence: 94%)", metadata: { confidence: 0.94 } },
      { executionId: exec2.id, level: "INFO", message: "Auto-remediation attempted: connection pool reset — partial success, issue persists, continuing with code fix", metadata: { autoRemediation: true, success: false } },
      { executionId: exec2.id, level: "INFO", message: "Code Generation agent produced fix in 2 files — try-finally pattern applied", metadata: { filesChanged: 2 } },
      { executionId: exec2.id, level: "INFO", message: "3 regression tests generated for billing connection handling", metadata: { testCount: 3 } },
      { executionId: exec2.id, level: "INFO", message: "Hotfix deployed via blue-green strategy — SonarQube quality gate PASSED, PagerDuty incident resolved", metadata: { strategy: "blue-green", sonarGate: "PASSED" } },
    ],
  });

  // Execution 3 — COMPLETED (Code Review, PR #892)
  const exec3 = await prisma.execution.create({
    data: {
      flowId: flowCodeReview.id,
      teamId: teamBSS.id,
      triggeredBy: eng3.id,
      triggerRef: "PR #892",
      status: "COMPLETED",
      startedAt: new Date("2026-04-04T09:45:00Z"),
      completedAt: new Date("2026-04-04T09:58:00Z"),
      totalTokensUsed: 22640,
      totalCostUsd: 0.238,
      metadata: { prNumber: 892, prTitle: "feat: add order status webhook notifications", repository: "bss-core" },
    },
  });

  await prisma.executionStep.createMany({
    data: [
      {
        executionId: exec3.id,
        flowStageId: codeReviewStages[0].id,
        agentId: agentArch.id,
        status: "COMPLETED",
        input: { prNumber: 892, diff: "src/services/order.service.ts, src/webhooks/webhook.handler.ts" },
        output: { adr: null, securityAssessment: { level: "MEDIUM", issues: ["Webhook URL not validated against allowlist"], recommendation: "Add domain allowlist validation" }, violations: ["Missing idempotency key on webhook delivery", "No retry backoff strategy configured"] },
        tokensUsed: 9840,
        costUsd: 0.214,
        startedAt: new Date("2026-04-04T09:45:00Z"),
        completedAt: new Date("2026-04-04T09:52:00Z"),
      },
      {
        executionId: exec3.id,
        flowStageId: codeReviewStages[1].id,
        agentId: agentTest.id,
        status: "COMPLETED",
        input: { changedFiles: ["order.service.ts", "webhook.handler.ts"], violations: ["Missing idempotency key", "No retry backoff"] },
        output: { coverageGaps: ["Webhook delivery failure scenarios not tested", "No test for duplicate event handling"], missingTests: ["TC-WH-001: Idempotent delivery test", "TC-WH-002: Exponential backoff test"], recommendation: "BLOCK — add missing tests before merge" },
        tokensUsed: 7820,
        costUsd: 0.015,
        startedAt: new Date("2026-04-04T09:52:00Z"),
        completedAt: new Date("2026-04-04T09:56:00Z"),
      },
      {
        executionId: exec3.id,
        flowStageId: codeReviewStages[2].id,
        agentId: agentQA.id,
        status: "COMPLETED",
        input: { securityAssessment: { level: "MEDIUM" }, coverageGaps: ["Webhook delivery failure scenarios"] },
        output: { sprintReport: { prReviewed: "PR #892" }, qualityMetrics: { securityRating: "C", coverageGap: 2 }, recommendations: ["Block merge: add idempotency key to webhook handler", "Add domain allowlist validation before delivery", "Implement exponential backoff with jitter", "Add 2 missing test cases (TC-WH-001, TC-WH-002)"] },
        tokensUsed: 4980,
        costUsd: 0.009,
        startedAt: new Date("2026-04-04T09:56:00Z"),
        completedAt: new Date("2026-04-04T09:58:00Z"),
      },
    ],
  });

  await prisma.executionLog.createMany({
    data: [
      { executionId: exec3.id, userId: eng3.id, level: "INFO", message: "PR #892 opened — code review pipeline triggered", metadata: { prNumber: 892, repository: "bss-core" } },
      { executionId: exec3.id, level: "WARN", message: "Architecture agent flagged 2 violations: missing idempotency key, no retry backoff", metadata: { violations: 2, securityLevel: "MEDIUM" } },
      { executionId: exec3.id, level: "WARN", message: "Test Planning agent identified 2 coverage gaps in webhook failure scenarios", metadata: { gapCount: 2 } },
      { executionId: exec3.id, level: "WARN", message: "QA gate result: BLOCKED — PR #892 requires 4 changes before merge", metadata: { decision: "BLOCK", recommendations: 4 } },
    ],
  });

  // Execution 4 — RUNNING (Feature Development, BSS-4521)
  const exec4 = await prisma.execution.create({
    data: {
      flowId: flowFeature.id,
      teamId: teamBSS.id,
      triggeredBy: eng2.id,
      triggerRef: "BSS-4521",
      status: "RUNNING",
      startedAt: new Date("2026-04-04T10:42:00Z"),
      totalTokensUsed: 38240,
      totalCostUsd: 0.412,
      metadata: { jiraTicket: "BSS-4521", ticketSummary: "Customer Self-Service Portal — multi-channel account management" },
    },
  });

  await prisma.executionStep.createMany({
    data: [
      {
        executionId: exec4.id,
        flowStageId: featureStages[0].id,
        agentId: agentPO.id,
        status: "COMPLETED",
        input: { ticketKey: "BSS-4521", description: "Build a multi-channel self-service portal for customers to manage their account, view bills, and raise service requests" },
        output: { userStories: Array.from({ length: 12 }, (_, i) => ({ id: `US-${i + 1}`, title: ["View account summary", "Download invoice", "Raise service request", "Update payment method", "Track order status", "Report outage", "Compare plans", "Upgrade plan", "Cancel service", "Chat with support", "View usage analytics", "Set spending alerts"][i] })), acceptanceCriteria: ["Multi-channel: web, mobile, USSD", "SSO with existing IdP", "WCAG 2.1 AA accessibility"], priority: "HIGH", dependencies: ["auth-svc", "billing-svc", "order-mgmt-svc"] },
        tokensUsed: 9840,
        costUsd: 0.106,
        startedAt: new Date("2026-04-04T10:42:00Z"),
        completedAt: new Date("2026-04-04T10:46:00Z"),
      },
      {
        executionId: exec4.id,
        flowStageId: featureStages[1].id,
        agentId: agentArch.id,
        status: "COMPLETED",
        input: { userStories: ["12 user stories for self-service portal"] },
        output: { adr: { id: "ADR-052", title: "BFF pattern for multi-channel self-service portal", decision: "Backend-for-Frontend per channel with shared core services" }, componentDesign: { services: ["web-bff", "mobile-bff", "portal-core-svc", "notification-svc"] }, securityAssessment: { level: "HIGH", notes: "PII data, requires field-level encryption and audit logging" }, scalabilityNotes: ["CDN for static assets", "Redis session store", "Horizontal BFF scaling"] },
        tokensUsed: 16240,
        costUsd: 0.354,
        startedAt: new Date("2026-04-04T10:46:00Z"),
        completedAt: new Date("2026-04-04T10:55:00Z"),
      },
      {
        executionId: exec4.id,
        flowStageId: featureStages[2].id,
        agentId: agentCode.id,
        status: "RUNNING",
        input: { userStories: ["12 user stories"], adr: "ADR-052" },
        tokensUsed: 12160,
        costUsd: 0.131,
        startedAt: new Date("2026-04-04T10:55:00Z"),
      },
      {
        executionId: exec4.id,
        flowStageId: featureStages[3].id,
        agentId: agentTest.id,
        status: "PENDING",
      },
      {
        executionId: exec4.id,
        flowStageId: featureStages[4].id,
        agentId: agentDeploy.id,
        status: "PENDING",
      },
    ],
  });

  await prisma.executionLog.createMany({
    data: [
      { executionId: exec4.id, userId: eng2.id, level: "INFO", message: "Execution triggered from Jira ticket BSS-4521", metadata: { trigger: "JIRA_TICKET", ref: "BSS-4521" } },
      { executionId: exec4.id, level: "INFO", message: "Product Owner agent completed — 12 user stories generated, all approved", metadata: { storiesGenerated: 12 } },
      { executionId: exec4.id, level: "INFO", message: "Architecture agent created ADR-052: BFF pattern for multi-channel self-service portal", metadata: { adrId: "ADR-052" } },
      { executionId: exec4.id, level: "INFO", message: "Code Generation agent started — scaffolding 5 services (auth, profile, billing, order-status pending)", metadata: { servicesTotal: 5, servicesComplete: 2 } },
    ],
  });

  // Execution 5 — FAILED (Sprint Retrospective, Sprint-24)
  const sprintRetroStages = await prisma.flowStage.findMany({
    where: { flowId: flowSprint.id },
    orderBy: { order: "asc" },
  });

  const exec5 = await prisma.execution.create({
    data: {
      flowId: flowSprint.id,
      teamId: teamBSS.id,
      triggeredBy: null,
      triggerRef: "Sprint-24",
      status: "FAILED",
      startedAt: new Date("2026-04-03T18:00:00Z"),
      completedAt: new Date("2026-04-03T18:12:00Z"),
      totalTokensUsed: 14820,
      totalCostUsd: 0.134,
      errorMessage: "Monitoring agent failed to retrieve Datadog sprint metrics: authentication token expired (401 Unauthorized)",
      metadata: { sprintId: "Sprint-24", boardId: "BSS-CORE-BOARD", trigger: "SCHEDULE" },
    },
  });

  await prisma.executionStep.createMany({
    data: [
      {
        executionId: exec5.id,
        flowStageId: sprintRetroStages[0].id,
        agentId: agentQA.id,
        status: "COMPLETED",
        input: { sprintId: "Sprint-24", boardId: "BSS-CORE-BOARD" },
        output: { sprintReport: { sprintId: "Sprint-24", velocity: 47, plannedPoints: 52, completedPoints: 47, carryOver: 5 }, qualityMetrics: { defectDensity: 0.8, codeSmells: 34, coverage: 88.2 }, velocityTrend: [42, 45, 51, 47] },
        tokensUsed: 9840,
        costUsd: 0.089,
        startedAt: new Date("2026-04-03T18:00:00Z"),
        completedAt: new Date("2026-04-03T18:06:00Z"),
      },
      {
        executionId: exec5.id,
        flowStageId: sprintRetroStages[1].id,
        agentId: agentMonitor.id,
        status: "FAILED",
        input: { sprintMetrics: { sprintId: "Sprint-24", velocity: 47 } },
        errorMessage: "Datadog MCP tool call failed: GET /api/v1/events — 401 Unauthorized. Token dd-api-key-prod may have expired. Please rotate the API key in the MCP server configuration.",
        tokensUsed: 4980,
        costUsd: 0.045,
        startedAt: new Date("2026-04-03T18:06:00Z"),
        completedAt: new Date("2026-04-03T18:09:30Z"),
        retryAttempt: 2,
      },
      {
        executionId: exec5.id,
        flowStageId: sprintRetroStages[2].id,
        agentId: agentPO.id,
        status: "SKIPPED",
      },
    ],
  });

  await prisma.executionLog.createMany({
    data: [
      { executionId: exec5.id, level: "INFO", message: "Scheduled sprint retrospective triggered for Sprint-24", metadata: { trigger: "SCHEDULE", cronExpr: "0 18 * * 5" } },
      { executionId: exec5.id, level: "INFO", message: "QA agent collected sprint metrics: velocity 47, coverage 88.2%, 5 story points carried over", metadata: { velocity: 47, coverage: 88.2 } },
      { executionId: exec5.id, level: "ERROR", message: "Monitoring agent failed on retry 2/2: Datadog API authentication error (401) — API key rotation required", metadata: { retries: 2, errorCode: 401, mcpServer: "datadog" } },
      { executionId: exec5.id, level: "ERROR", message: "Execution FAILED — Production Health Summary step could not complete. Retrospective & Planning stage skipped.", metadata: { failedStage: "Production Health Summary", skippedStage: "Retrospective & Planning" } },
    ],
  });

  console.log("  ✓ Created 5 executions (3 completed, 1 running, 1 failed)");

  // ─── 9. CHAT THREADS ─────────────────────────────────────────────────────────
  const thread1 = await prisma.chatThread.create({
    data: {
      title: "BSS-4521 Feature Status",
      contextType: "EXECUTION",
      contextRef: exec4.id,
    },
  });

  await prisma.chatMessage.createMany({
    data: [
      {
        threadId: thread1.id,
        role: "USER",
        content: "What's the status of BSS-4521 feature development?",
        userId: eng2.id,
        tokensUsed: 18,
      },
      {
        threadId: thread1.id,
        role: "AGENT",
        agentSlug: "qa-dashboard",
        content:
          "BSS-4521 \"Customer Self-Service Portal\" is currently in the Code Generation phase. Here's the breakdown:\n\n• Requirements: ✅ 12 user stories generated, all approved\n• Architecture: ✅ ADR-052 created, BFF pattern selected\n• Code Generation: 🔄 2 of 5 services scaffolded (auth, profile — billing, order-status, notification pending)\n• Testing: ⏳ Waiting for code completion\n• Deployment: ⏳ Staging env pre-provisioned via ArgoCD\n\nEstimated completion: ~25 minutes. Want me to show the architecture diagram or prioritize any specific service?",
        tokensUsed: 312,
      },
      {
        threadId: thread1.id,
        role: "USER",
        content: "Show me the test coverage plan for the completed services",
        userId: eng2.id,
        tokensUsed: 14,
      },
      {
        threadId: thread1.id,
        role: "AGENT",
        agentSlug: "test-planning",
        content:
          "Here's the test coverage plan for the 3 completed services:\n\n**Order Service** — 47 test cases\n  Unit: 28 | Integration: 12 | E2E: 7\n  Coverage target: 92%\n\n**Notification Service** — 31 test cases\n  Unit: 19 | Integration: 8 | E2E: 4\n  Coverage target: 95%\n\n**Gateway Service** — 23 test cases\n  Unit: 14 | Integration: 6 | E2E: 3\n  Coverage target: 90%\n\nAll test cases generated from acceptance criteria in BSS-4521 user stories. Synthetic test data will be provisioned via STDP. Should I execute the test suite now or wait for full code completion?",
        tokensUsed: 498,
      },
    ],
  });

  const thread2 = await prisma.chatThread.create({
    data: {
      title: "INC-0087 Post-Incident Review",
      contextType: "EXECUTION",
      contextRef: exec2.id,
    },
  });

  await prisma.chatMessage.createMany({
    data: [
      {
        threadId: thread2.id,
        role: "USER",
        content: "Can you summarise what happened with INC-0087 and what was the fix?",
        userId: admin.id,
        tokensUsed: 20,
      },
      {
        threadId: thread2.id,
        role: "AGENT",
        agentSlug: "monitoring",
        content:
          "**INC-0087 — P2 Incident Summary: billing-svc Connection Pool Exhaustion**\n\n**Root Cause:** A connection leak was identified in `BillingController.processRefund()` — database connections were not being released in error paths due to missing try-finally blocks. This caused the PostgreSQL connection pool (max: 10) to exhaust under normal load.\n\n**Timeline:**\n• 09:27 AM — Alert triggered, ~12% of billing requests failing\n• 09:30 AM — Auto-remediation attempted (pool reset) — partial relief\n• 09:33 AM — Root cause identified (94% confidence)\n• 09:52 AM — Code fix generated and committed\n• 10:04 AM — Hotfix deployed via blue-green strategy, incident resolved\n\n**Fix Applied:**\n1. Wrapped all DB calls in try-finally in `processRefund()`\n2. Increased pool maxSize from 10 → 25\n3. Added 5000ms acquire timeout\n\n**SonarQube:** Quality gate PASSED. 3 regression tests added. Total downtime: ~34 minutes.",
        tokensUsed: 682,
      },
      {
        threadId: thread2.id,
        role: "USER",
        content: "What preventative measures should we put in place to avoid this happening again?",
        userId: admin.id,
        tokensUsed: 16,
      },
      {
        threadId: thread2.id,
        role: "AGENT",
        agentSlug: "monitoring",
        content:
          "Based on the INC-0087 root cause analysis, here are the recommended preventative measures:\n\n**Immediate (this sprint):**\n• Audit all service controllers for missing try-finally around DB calls — I can run a static analysis sweep via SonarQube MCP\n• Set pool connection leak detection threshold to 10s in all service configs\n• Add Datadog monitor: alert at 70% pool utilisation (currently only alerting at exhaustion)\n\n**Short-term (next sprint):**\n• Implement a shared DB client wrapper that enforces connection release patterns\n• Add integration tests for connection pool behaviour under error injection\n• Review pool sizing across all 8 BSS microservices — billing-svc was significantly under-provisioned\n\n**Process:**\n• Add connection management to the Architecture agent's code review checklist\n• Include pool metrics in QA Dashboard sprint report\n\nShall I raise Jira tasks for each of these items?",
        tokensUsed: 524,
      },
    ],
  });

  console.log("  ✓ Created 2 chat threads with messages");

  // ─── AUDIT LOG ENTRIES ───────────────────────────────────────────────────────
  await prisma.auditLog.createMany({
    data: [
      {
        userId: admin.id,
        action: "CREATE",
        entityType: "Agent",
        entityId: agentPO.id,
        after: { slug: "product-owner", name: "Product Owner", isBuiltIn: true },
        ipAddress: "10.0.0.1",
      },
      {
        userId: admin.id,
        action: "CREATE",
        entityType: "Flow",
        entityId: flowFeature.id,
        after: { slug: "feature-development", trigger: "JIRA_TICKET" },
        ipAddress: "10.0.0.1",
      },
      {
        userId: leadPlatform.id,
        action: "CREATE",
        entityType: "McpServer",
        entityId: mcpJira.id,
        after: { slug: "jira-cloud", healthStatus: "HEALTHY" },
        ipAddress: "10.0.0.14",
      },
      {
        userId: eng2.id,
        action: "TRIGGER",
        entityType: "Execution",
        entityId: exec4.id,
        after: { triggerRef: "BSS-4521", status: "RUNNING" },
        ipAddress: "10.0.0.22",
      },
      {
        userId: admin.id,
        action: "UPDATE",
        entityType: "CustomRule",
        entityId: "00000000-0000-0000-0000-000000000000",
        before: { version: 2, rule: "Attempt auto-remediation for known patterns" },
        after: { version: 3, rule: "Auto-create PagerDuty incident for P1/P2 alerts. Attempt auto-remediation for known patterns" },
        ipAddress: "10.0.0.1",
      },
    ],
  });

  console.log("  ✓ Created audit log entries");
  console.log("\n✅ Seed complete!");
  console.log(`
  Summary:
    Teams        : 3
    Users        : 8 (1 admin, 2 leads, 5 engineers)
    Agents       : 7 (built-in)
    MCP Servers  : 10
    Agent↔MCP    : 15 associations
    Flows        : 4 (with stages)
    Custom Rules : 6
    Executions   : 5 (3 completed, 1 running, 1 failed)
    Chat Threads : 2 (with messages)
  `);
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

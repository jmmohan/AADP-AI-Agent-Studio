export function buildMockReviewReport(items) {
  return {
    arch_review: {
      title: 'Architecture Conformance Review — 5G Slice Platform v1.4.0',
      overall_verdict: 'Approved with Conditions',
      score: 87,
      max_score: 100,
      categories: [
        {
          name: 'Component Boundary Compliance',
          score: 92,
          status: 'Pass',
          findings: [
            'All 5 components respect defined service boundaries from HLD',
            'No cross-boundary direct database access detected',
            'Event-driven communication between Slice Provisioning and SLA Monitor adheres to ADR-003'
          ],
          violations: []
        },
        {
          name: 'ADR Adherence',
          score: 85,
          status: 'Pass with Notes',
          findings: [
            'ADR-001 (Event Sourcing): Correctly implemented for slice lifecycle transitions',
            'ADR-002 (Schema Isolation): Tenant isolation verified at schema level',
            'ADR-003 (Kafka Backbone): Avro schemas registered, topic naming follows convention'
          ],
          violations: [
            { severity: 'Medium', rule: 'ADR-002', description: 'Shared table `audit_log` uses row-level security instead of schema isolation — acceptable but deviates from ADR decision', recommendation: 'Document as ADR-002 amendment or migrate to schema-level isolation' }
          ]
        },
        {
          name: 'API Contract Compliance',
          score: 90,
          status: 'Pass',
          findings: [
            'All 12 endpoints match OpenAPI 3.0 specification',
            'Request/response schemas validated against generated contracts',
            'Proper HTTP status codes used (201 for creation, 404 for not found)'
          ],
          violations: [
            { severity: 'Low', rule: 'OpenAPI-Spec', description: 'PATCH /api/v1/slices/{id} missing from implementation but defined in spec', recommendation: 'Implement PATCH endpoint or remove from OpenAPI contract' }
          ]
        },
        {
          name: 'Design Pattern Correctness',
          score: 88,
          status: 'Pass',
          findings: [
            'Dependency injection used consistently across all NestJS modules',
            'Repository pattern correctly abstracts data access layer',
            'CQRS separation between read and write models in SliceService'
          ],
          violations: [
            { severity: 'Low', rule: 'DI-Pattern', description: 'EventBusService uses static method for Kafka producer initialization instead of injectable factory', recommendation: 'Refactor to use NestJS custom provider with useFactory' }
          ]
        }
      ]
    },
    code_review: {
      title: 'Code Quality & Static Analysis Review',
      overall_verdict: 'Approved',
      score: 91,
      max_score: 100,
      static_analysis: {
        tool: 'SonarQube 10.3',
        quality_gate: 'Passed',
        metrics: {
          bugs: 0,
          vulnerabilities: 1,
          code_smells: 5,
          coverage: '87.3%',
          duplications: '2.1%',
          complexity: 'A',
          maintainability: 'A',
          reliability: 'A',
          security: 'B'
        }
      },
      violations: [
        {
          id: 'VIO-001',
          severity: 'High',
          category: 'Security',
          rule: 'S5131',
          file: 'src/slice/slice.controller.ts',
          line: 47,
          message: 'User-supplied data used in SQL query without parameterization in custom query builder',
          recommendation: 'Use Prisma parameterized queries or prepared statements',
          code_suggestion: `// Before: vulnerable to SQL injection
const result = await this.prisma.$queryRaw(\`SELECT * FROM slices WHERE tenant_id = '\${tenantId}'\`);

// After: parameterized query
const result = await this.prisma.$queryRaw\`SELECT * FROM slices WHERE tenant_id = \${tenantId}\`;`
        },
        {
          id: 'VIO-002',
          severity: 'Medium',
          category: 'Maintainability',
          rule: 'S1192',
          file: 'src/slice/slice.service.ts',
          line: 23,
          message: 'String literal "slice.provisioning.failed" duplicated 4 times — extract to constant',
          recommendation: 'Create an enum or constants file for event type strings',
          code_suggestion: ''
        },
        {
          id: 'VIO-003',
          severity: 'Medium',
          category: 'Reliability',
          rule: 'S4030',
          file: 'src/events/event-bus.service.ts',
          line: 89,
          message: 'Unused local variable `retryCount` — dead code after refactoring',
          recommendation: 'Remove unused variable or implement retry logic',
          code_suggestion: ''
        },
        {
          id: 'VIO-004',
          severity: 'Low',
          category: 'Convention',
          rule: 'S1135',
          file: 'src/sla/sla-evaluator.service.ts',
          line: 112,
          message: 'TODO comment found: "// TODO: implement breach notification webhook"',
          recommendation: 'Create a Jira ticket and remove TODO, or implement the webhook',
          code_suggestion: ''
        },
        {
          id: 'VIO-005',
          severity: 'Low',
          category: 'Complexity',
          rule: 'S3776',
          file: 'src/slice/slice.service.ts',
          line: 67,
          message: 'Cognitive complexity of method `provisionSlice` is 18 (max allowed: 15)',
          recommendation: 'Extract validation and event publishing into separate private methods',
          code_suggestion: ''
        }
      ],
      naming_conventions: {
        status: 'Pass',
        checked: 142,
        violations: 3,
        details: [
          'Class names: PascalCase ✓ (42/42)',
          'Method names: camelCase ✓ (86/86)',
          'Constants: UPPER_SNAKE_CASE — 3 violations in event-bus.service.ts (kafkaTopic, schemaVersion, retryDelay)'
        ]
      },
      dependency_audit: {
        total_dependencies: 34,
        outdated: 2,
        vulnerable: 0,
        license_issues: 0,
        details: [
          { package: '@nestjs/core', current: '10.2.1', latest: '10.3.0', severity: 'None' },
          { package: 'prisma', current: '5.6.0', latest: '5.8.1', severity: 'None' }
        ]
      }
    },
    compliance_checks: [
      { check: 'Unit test coverage ≥ 80%', status: 'Pass', value: '87.3%' },
      { check: 'No critical/blocker SonarQube issues', status: 'Pass', value: '0 blockers, 0 critical' },
      { check: 'All ADRs addressed in implementation', status: 'Pass', value: '3/3 ADRs compliant' },
      { check: 'OpenAPI contract matches endpoints', status: 'Warning', value: '11/12 endpoints (1 missing PATCH)' },
      { check: 'No hardcoded secrets or credentials', status: 'Pass', value: '0 secrets detected' },
      { check: 'Error handling on all external calls', status: 'Pass', value: 'try-catch on 8/8 external calls' },
      { check: 'Logging standards compliance', status: 'Pass', value: 'Structured JSON logging on all services' },
      { check: 'API versioning enforced', status: 'Pass', value: '/api/v1/ prefix on all endpoints' }
    ],
    summary: {
      overall_verdict: 'Approved with Conditions',
      arch_score: 87,
      code_score: 91,
      total_violations: 8,
      critical_violations: 0,
      high_violations: 1,
      medium_violations: 3,
      low_violations: 4,
      conditions: [
        'Fix S5131 SQL injection vulnerability before merging to main',
        'Document ADR-002 amendment for audit_log table isolation approach'
      ],
      reviewer: 'AI Review Agent',
      reviewed_at: '2026-03-24T11:15:00Z'
    }
  };
}

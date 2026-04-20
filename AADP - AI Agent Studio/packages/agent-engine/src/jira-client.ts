export interface JiraConfig {
  baseUrl: string;
  email: string;
  apiToken: string;
  storyPointsField?: string;
}

export interface JiraEpic {
  id: string;
  key: string;
  summary: string;
  description: string | null;
  status: string;
  priority: string | null;
  labels: string[];
  assignee: string | null;
  projectKey: string;
}

export interface JiraCreateIssuePayload {
  projectKey: string;
  parentKey: string;
  summary: string;
  description: string;
  issueType?: string;
  storyPoints?: number;
  priority?: string;
  labels?: string[];
  acceptanceCriteria?: Array<{ given: string; when: string; then: string }>;
}

export interface JiraCreateIssueResult {
  id: string;
  key: string;
  self: string;
}

export class JiraClient {
  private baseUrl: string;
  private authHeader: string;
  private storyPointsField: string;

  constructor(config: JiraConfig) {
    this.baseUrl = config.baseUrl.replace(/\/+$/, "");
    this.authHeader =
      "Basic " +
      Buffer.from(`${config.email}:${config.apiToken}`).toString("base64");
    this.storyPointsField = config.storyPointsField ?? "customfield_10016";
  }

  private async request<T>(
    path: string,
    options: RequestInit = {},
  ): Promise<T> {
    const url = `${this.baseUrl}/rest/api/3${path}`;
    const res = await fetch(url, {
      ...options,
      headers: {
        Authorization: this.authHeader,
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(options.headers as Record<string, string>),
      },
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(
        `Jira API ${res.status}: ${res.statusText} — ${body.slice(0, 300)}`,
      );
    }
    return res.json() as Promise<T>;
  }

  async testConnection(): Promise<{
    ok: boolean;
    user?: string;
    error?: string;
  }> {
    try {
      const me = await this.request<{ displayName: string }>("/myself");
      return { ok: true, user: me.displayName };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : "Connection failed",
      };
    }
  }

  async getEpics(
    projectKey: string,
    maxResults = 50,
  ): Promise<JiraEpic[]> {
    const jql = `issuetype = Epic AND project = "${projectKey}" ORDER BY created DESC`;
    const data = await this.request<{
      issues: Array<{
        id: string;
        key: string;
        fields: {
          summary: string;
          description: unknown;
          status: { name: string };
          priority: { name: string } | null;
          labels: string[];
          assignee: { displayName: string } | null;
          project: { key: string };
        };
      }>;
    }>(`/search/jql`, {
      method: "POST",
      body: JSON.stringify({
        jql,
        maxResults,
        fields: ["summary", "description", "status", "priority", "labels", "assignee", "project"],
      }),
    });

    return data.issues.map((issue) => ({
      id: issue.id,
      key: issue.key,
      summary: issue.fields.summary,
      description: this.extractText(issue.fields.description),
      status: issue.fields.status.name,
      priority: issue.fields.priority?.name ?? null,
      labels: issue.fields.labels ?? [],
      assignee: issue.fields.assignee?.displayName ?? null,
      projectKey: issue.fields.project.key,
    }));
  }

  async getEpicDetail(epicKey: string): Promise<JiraEpic> {
    const issue = await this.request<{
      id: string;
      key: string;
      fields: {
        summary: string;
        description: unknown;
        status: { name: string };
        priority: { name: string } | null;
        labels: string[];
        assignee: { displayName: string } | null;
        project: { key: string };
      };
    }>(`/issue/${epicKey}`);

    return {
      id: issue.id,
      key: issue.key,
      summary: issue.fields.summary,
      description: this.extractText(issue.fields.description),
      status: issue.fields.status.name,
      priority: issue.fields.priority?.name ?? null,
      labels: issue.fields.labels ?? [],
      assignee: issue.fields.assignee?.displayName ?? null,
      projectKey: issue.fields.project.key,
    };
  }

  private mapPriority(priority: string): string {
    const map: Record<string, string> = {
      CRITICAL: "Highest",
      HIGH: "High",
      MEDIUM: "Medium",
      LOW: "Low",
    };
    return map[priority] ?? priority;
  }

  async createIssue(
    payload: JiraCreateIssuePayload,
  ): Promise<JiraCreateIssueResult> {
    const descriptionContent = this.buildAdfDescription(
      payload.description,
      payload.acceptanceCriteria,
    );

    const fields: Record<string, unknown> = {
      project: { key: payload.projectKey },
      parent: { key: payload.parentKey },
      summary: payload.summary,
      description: descriptionContent,
      issuetype: { name: payload.issueType ?? "Story" },
    };

    if (payload.storyPoints != null && this.storyPointsField.startsWith("customfield_")) {
      fields[this.storyPointsField] = payload.storyPoints;
    }
    if (payload.priority) {
      fields.priority = { name: this.mapPriority(payload.priority) };
    }
    if (payload.labels?.length) {
      fields.labels = payload.labels;
    }

    return this.request<JiraCreateIssueResult>("/issue", {
      method: "POST",
      body: JSON.stringify({ fields }),
    });
  }

  async createIssuesBatch(
    payloads: JiraCreateIssuePayload[],
  ): Promise<Array<{ payload: JiraCreateIssuePayload; result?: JiraCreateIssueResult; error?: string }>> {
    const results: Array<{ payload: JiraCreateIssuePayload; result?: JiraCreateIssueResult; error?: string }> = [];
    for (const payload of payloads) {
      try {
        const result = await this.createIssue(payload);
        results.push({ payload, result });
      } catch (err) {
        results.push({
          payload,
          error: err instanceof Error ? err.message : "Unknown error",
        });
      }
    }
    return results;
  }

  /** Convert Jira ADF (Atlassian Document Format) to plain text */
  private extractText(adf: unknown): string | null {
    if (!adf) return null;
    if (typeof adf === "string") return adf;
    try {
      const doc = adf as { content?: Array<{ content?: Array<{ text?: string }> }> };
      return (
        doc.content
          ?.map((block) =>
            block.content?.map((inline) => inline.text ?? "").join("") ?? "",
          )
          .join("\n")
          .trim() || null
      );
    } catch {
      return JSON.stringify(adf);
    }
  }

  /** Build ADF document from description + acceptance criteria */
  private buildAdfDescription(
    description: string,
    acceptanceCriteria?: Array<{ given: string; when: string; then: string }>,
  ): Record<string, unknown> {
    const content: Array<Record<string, unknown>> = [];

    // Description paragraph
    content.push({
      type: "paragraph",
      content: [{ type: "text", text: description }],
    });

    // Acceptance criteria section
    if (acceptanceCriteria?.length) {
      content.push({
        type: "heading",
        attrs: { level: 3 },
        content: [{ type: "text", text: "Acceptance Criteria" }],
      });

      for (const ac of acceptanceCriteria) {
        content.push({
          type: "bulletList",
          content: [
            {
              type: "listItem",
              content: [
                {
                  type: "paragraph",
                  content: [
                    { type: "text", text: "Given ", marks: [{ type: "strong" }] },
                    { type: "text", text: ac.given },
                    { type: "hardBreak" },
                    { type: "text", text: "When ", marks: [{ type: "strong" }] },
                    { type: "text", text: ac.when },
                    { type: "hardBreak" },
                    { type: "text", text: "Then ", marks: [{ type: "strong" }] },
                    { type: "text", text: ac.then },
                  ],
                },
              ],
            },
          ],
        });
      }
    }

    return { version: 1, type: "doc", content };
  }
}

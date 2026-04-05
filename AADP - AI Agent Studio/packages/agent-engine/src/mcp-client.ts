export interface McpTool {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
}

export interface McpToolResult {
  content: string;
  isError: boolean;
}

export class McpClient {
  private serverUrl: string;
  private connected = false;

  constructor(serverUrl: string) {
    this.serverUrl = serverUrl;
  }

  async connect(): Promise<void> {
    // Stub: mark as connected
    // In production, would establish an SSE connection to this.serverUrl
    // and perform the MCP handshake (initialize / initialized)
    this.connected = true;
  }

  async listTools(): Promise<McpTool[]> {
    // Stub: return empty array
    // In production, would send a list_tools request over the SSE channel
    // and parse the returned tool descriptors
    return [];
  }

  async callTool(
    name: string,
    args: Record<string, unknown>
  ): Promise<McpToolResult> {
    // Stub: return a mock result
    // In production, would send a call_tool request over the SSE channel,
    // wait for the response event, and return the tool output
    return {
      content: `Tool ${name} executed with args: ${JSON.stringify(args)}`,
      isError: false,
    };
  }

  async disconnect(): Promise<void> {
    // In production, would close the SSE connection gracefully
    this.connected = false;
  }

  get isConnected(): boolean {
    return this.connected;
  }
}

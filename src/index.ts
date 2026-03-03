/**
 * CivitAI MCP Server - stdio transport.
 * Run: npx tsx src/index.ts or node dist/index.js
 * API key: set CIVITAI_API_TOKEN when configuring the MCP in Cursor.
 */

import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { server } from "./server.js";

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("CivitAI MCP Server running on stdio");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});

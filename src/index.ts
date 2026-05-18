#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import { LeexiClient, getConfigFromEnv } from "./api-client.js";
import { registerCallTools } from "./tools/calls.js";
import { registerUserTools } from "./tools/users.js";

const server = new McpServer({
  name: "leexi",
  version: "0.1.0",
  description:
    "MCP Server for Leexi.ai public API (calls/meetings + users). Phase 1: list_calls, get_call, list_users. Auth via HTTP Basic (LEEXI_KEY_ID:LEEXI_SECRET_KEY).",
});

const cfg = getConfigFromEnv();
const client = new LeexiClient(cfg);

registerCallTools(server, client);
registerUserTools(server, client);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Leexi MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});

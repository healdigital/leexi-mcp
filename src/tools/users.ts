import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { LeexiClient } from "../api-client.js";

export function registerUserTools(server: McpServer, client: LeexiClient): void {
  server.tool(
    "list_users",
    "List Leexi workspace users (paginated). Default page=1, items=10 (max 100). Returns uuid, name, email, active, license, team.",
    {
      page: z.number().int().min(1).optional(),
      items: z.number().int().min(1).max(100).optional(),
    },
    async (params) => {
      const res = await client.listUsers(params);
      return {
        content: [
          { type: "text", text: JSON.stringify(res, null, 2) },
        ],
      };
    }
  );
}

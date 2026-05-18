import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { LeexiClient } from "../api-client.js";

export function registerCallTools(server: McpServer, client: LeexiClient): void {
  server.tool(
    "list_calls",
    "List Leexi calls (meetings) with filters and pagination. Returns metadata + summaries (transcripts only when with_simple_transcript=true, which is heavy). Default page=1, items=10 (max 100).",
    {
      page: z.number().int().min(1).optional(),
      items: z.number().int().min(1).max(100).optional(),
      order: z
        .enum([
          "created_at desc",
          "created_at asc",
          "performed_at desc",
          "performed_at asc",
          "updated_at desc",
          "updated_at asc",
        ])
        .optional()
        .describe("Sort order, default 'created_at desc'"),
      date_filter: z
        .enum(["created_at", "performed_at", "updated_at"])
        .optional(),
      from: z.string().optional().describe("ISO 8601 lower bound"),
      to: z.string().optional().describe("ISO 8601 upper bound"),
      source: z.string().optional().describe("Integration slug (e.g. 'gmeet')"),
      source_id: z.array(z.string()).optional(),
      owner_uuid: z.array(z.string()).optional(),
      participating_user_uuid: z.array(z.string()).optional(),
      customer_phone_number: z.array(z.string()).optional(),
      customer_email_address: z.array(z.string()).optional(),
      with_simple_transcript: z
        .boolean()
        .optional()
        .describe("Include the full transcript text in each call object — heavy, use only when needed"),
    },
    async (params) => {
      const res = await client.listCalls(params);
      return {
        content: [
          { type: "text", text: JSON.stringify(res, null, 2) },
        ],
      };
    }
  );

  server.tool(
    "get_call",
    "Get a single Leexi call by UUID. Returns the full call object (summary, speakers, chapters, scorecards, tags, tasks, etc.) and optionally the transcript.",
    {
      uuid: z.string().describe("Call UUID"),
      with_simple_transcript: z
        .boolean()
        .default(false)
        .describe("Include the simple transcript text"),
    },
    async ({ uuid, with_simple_transcript }) => {
      const res = await client.getCall(uuid, with_simple_transcript);
      return {
        content: [
          { type: "text", text: JSON.stringify(res, null, 2) },
        ],
      };
    }
  );
}

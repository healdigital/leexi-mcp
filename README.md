# Leexi MCP Server

MCP server exposing the [Leexi.ai](https://www.leexi.ai/) public API (calls, meetings, transcripts, users) as Model Context Protocol tools.

Part of the Heal Digital ecosystem — companion to `nextcloud-mcp-server`, `sellsy-mcp`, `atera-mcp-server`, `affine-mcp`.

## Phase 1 tools

| Tool | Purpose |
|------|---------|
| `list_calls` | List calls (meetings) with rich filters: page, items, order, date_filter, from, to, source, owner_uuid, participating_user_uuid, customer_phone_number, customer_email_address, with_simple_transcript |
| `get_call` | Get a single call by UUID — returns summary, speakers, chapters, scorecards, tags, tasks, recording_url, transcript_url. Optional `with_simple_transcript=true` for the transcript text. |
| `list_users` | List Leexi workspace users (paginated) |

## Auth

HTTP Basic auth — `LEEXI_KEY_ID:LEEXI_SECRET_KEY` from your Leexi Settings → Integrations → Public API.

## Environment

| Variable | Required | Description |
|----------|----------|-------------|
| `LEEXI_BASE_URL` | no (default `https://public-api.leexi.ai/v1`) | Base URL of the Leexi public API |
| `LEEXI_KEY_ID` | yes | Public API Key ID |
| `LEEXI_SECRET_KEY` | yes | Public API Secret Key |

## Usage

### Via npx (once published to github:healdigital/leexi-mcp)

```bash
LEEXI_KEY_ID=... LEEXI_SECRET_KEY=... \
npx -y github:healdigital/leexi-mcp
```

### Local dev

```bash
npm install
npm run build
LEEXI_KEY_ID=... LEEXI_SECRET_KEY=... node dist/index.js
```

### Claude Desktop config

```jsonc
{
  "mcpServers": {
    "leexi": {
      "command": "npx",
      "args": ["-y", "github:healdigital/leexi-mcp"],
      "env": {
        "LEEXI_KEY_ID": "<your-key-id>",
        "LEEXI_SECRET_KEY": "<your-secret-key>"
      }
    }
  }
}
```

### Paperclip profile (per company)

```jsonc
{
  "command": "npx",
  "args": ["-y", "github:healdigital/leexi-mcp"],
  "env": {
    "LEEXI_BASE_URL":    { "type": "plain",      "value": "https://public-api.leexi.ai/v1" },
    "LEEXI_KEY_ID":      { "type": "secret_ref", "secretId": "..." },
    "LEEXI_SECRET_KEY":  { "type": "secret_ref", "secretId": "..." }
  },
  "enabledByDefault": false
}
```

## Call object reference

Each call returned by `list_calls` / `get_call` includes:

- `uuid`, `locale`, `duration` (seconds), `is_video`, `visible`
- `title`, `description`, `summary`
- `created_at`, `updated_at`, `performed_at` (ISO 8601)
- `direction` (inbound/outbound)
- `recording_url`, `transcript_url`, `leexi_url`
- `*_archived_at` (video, audio, transcript, completions)
- `source`, `source_id` (integration origin — `gmeet`, `zoom`, etc.)
- `conversation_type`, `deal`, `meeting_event`
- `owner` (user)
- `participating_users` (array)
- `customer_phone_numbers`, `customer_email_addresses`
- `speakers`, `chapters`, `scorecards`, `tags`, `tasks`, `feedbacks`, `prompts`
- `simple_transcript` (only when `with_simple_transcript=true` is set)

## Roadmap (Phase 2+)

- Webhook subscription (when Leexi exposes a public webhook API endpoint)
- Search (when Leexi exposes a search endpoint — currently filtering happens via `list_calls` params)
- Contacts (when Leexi exposes `/contacts` — currently 404)
- Account / `/me` endpoint (currently 404)

## API docs

Official Leexi public API reference: https://docs.public-api.leexi.ai/reference/public-api

## License

ISC — Heal Digital

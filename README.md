# CivitAI MCP Server

MCP (Model Context Protocol) server for [CivitAI](https://civitai.com): search models, LoRAs, creators, images, tags, and download models/LoRAs with full type awareness. Uses Node.js, TypeScript, and **stdio** transport.

## Requirements

- Node.js 18+
- CivitAI API token (for downloads that require auth and for authenticated filters)

## Installation

```bash
npm install
npm run build
```

## Running the server

- **Development:** `npm run dev` or `npx tsx src/index.ts`
- **Production:** `npm run build` then `node dist/index.js` or `npm start`

## Configuring the MCP in Cursor

1. Open Cursor MCP settings (e.g. **Settings → MCP** or your project’s MCP config).
2. Add a new server with **stdio** transport.

**API key:** Set the CivitAI API key **when configuring the MCP**, in the server’s `env` block. Do **not** rely on a `.env` file in the project; the key is provided by the MCP config.

Example config in Cursor `mcp.json` (using a built server):

```json
{
  "mcpServers": {
    "civitai": {
      "command": "node",
      "args": ["/absolute/path/to/civitai-mcp/dist/index.js"],
      "env": {
        "CIVITAI_API_TOKEN": "your-civitai-api-token-here"
      }
    }
  }
}
```

With `tsx` (no build step):

```json
{
  "mcpServers": {
    "civitai": {
      "command": "npx",
      "args": ["tsx", "/absolute/path/to/civitai-mcp/src/index.ts"],
      "env": {
        "CIVITAI_API_TOKEN": "your-civitai-api-token-here"
      }
    }
  }
}
```

Replace `/absolute/path/to/civitai-mcp` with the real path to this project.

If you prefer the same style used in Cursor with `${userHome}` and `${env:...}`, this also works in `mcp.json`:

```json
{
  "mcpServers": {
    "civitai": {
      "command": "npx",
      "args": ["tsx", "${userHome}/projects/civitai-mcp/src/index.ts"],
      "env": {
        "CIVITAI_API_TOKEN": "${env:CIVITAI_API_TOKEN}"
      }
    }
  }
}
```

## Output path for downloads

The download directory is **not** configured in the MCP. For each download, the user (or the LLM) must say **where** to save the file. That path is passed as the **`outputPath`** argument to the `civitai_download_model` tool (directory or full file path).

## Tools

| Tool | Description |
|------|-------------|
| `civitai_search_models` | Search models by query, tag, username, type (Checkpoint, LORA, etc.), sort, period, and other filters. |
| `civitai_get_model` | Get a single model by ID. |
| `civitai_search_creators` | Search creators by username. |
| `civitai_get_images` | Get images filtered by model, version, post, user, NSFW, sort, period. |
| `civitai_get_model_version` | Get a model version by ID or by hash. |
| `civitai_get_tags` | List tags. |
| `civitai_download_model` | Download a model version to a path. Requires `modelVersionId` and `outputPath`; returns model type (Checkpoint, LORA, etc.), name, version, file path, size, format. |
| `civitai_rename_with_base_model` | Given a file path to an already-downloaded CivitAI file (LoRA, model, etc.), looks it up on CivitAI (by file hash or by filename search), gets the base model, and renames the file to include the base model as a prefix (e.g. `my_lora.safetensors` → `flux2_my_lora.safetensors`). If the filename already has the base model prefix, the name is not changed. |

## Prompts

| Prompt | Description |
|--------|-------------|
| `rename_civitai_file_with_base_model` | No arguments. Invoke the prompt, then in the same chat indicate which files to process (write their full paths, list them, or refer to them). The assistant will use `civitai_rename_with_base_model` for each file you give. If a filename already has the base model prefix, it is left unchanged. |

## API reference

- [CivitAI API v1](https://developer.civitai.com/docs/api/public-rest)
- [Downloading via API](https://education.civitai.com/civitais-guide-to-downloading-via-api/)

## License

ISC

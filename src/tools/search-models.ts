import { z } from "zod";
import { getModels } from "../client/index.js";
import { MODEL_TYPES, MODEL_SORT, PERIOD } from "../types.js";

export const name = "civitai_search_models";

export const description =
  "Search CivitAI models by query, tag, username, type (Checkpoint, LORA, etc.), sort (Highest Rated, Most Downloaded, Newest), period (AllTime, Year, Month, Week, Day), and other filters. Returns paginated results with metadata.";

export const inputSchema = z.object({
  query: z.string().optional().describe("Search query to filter models by name"),
  tag: z.string().optional().describe("Filter by tag"),
  username: z.string().optional().describe("Filter by creator username"),
  types: z.array(z.enum(MODEL_TYPES)).optional().describe("Model types: Checkpoint, LORA, TextualInversion, etc."),
  sort: z.enum(MODEL_SORT).optional().describe("Sort order: Highest Rated, Most Downloaded, Newest"),
  period: z.enum(PERIOD).optional().describe("Time frame: AllTime, Year, Month, Week, Day"),
  limit: z.number().min(1).max(100).optional().describe("Results per page (default 100)"),
  page: z.number().min(1).optional().describe("Page number"),
  nsfw: z.boolean().optional().describe("Include NSFW models (false = safer images only)"),
  favorites: z.boolean().optional().describe("Filter to authenticated user's favorites (requires API token)"),
  hidden: z.boolean().optional().describe("Filter to authenticated user's hidden models (requires API token)"),
  primaryFileOnly: z.boolean().optional().describe("Only include primary file per model"),
  allowNoCredit: z.boolean().optional(),
  allowDerivatives: z.boolean().optional(),
  allowDifferentLicenses: z.boolean().optional(),
  allowCommercialUse: z.enum(["None", "Image", "Rent", "Sell"]).optional(),
  supportsGeneration: z.boolean().optional().describe("Only models that support generation"),
});

export type SearchModelsInput = z.infer<typeof inputSchema>;

export async function handler(args: SearchModelsInput): Promise<{ content: Array<{ type: "text"; text: string }> }> {
  const result = await getModels(args);
  const text = JSON.stringify(
    { items: result.items, metadata: result.metadata },
    null,
    2
  );
  return { content: [{ type: "text", text }] };
}

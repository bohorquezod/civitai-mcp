import { z } from "zod";
import { getCreators } from "../client/index.js";

export const name = "civitai_search_creators";

export const description = "Search CivitAI creators by username. Returns paginated list of creators with model counts and links.";

export const inputSchema = z.object({
  query: z.string().optional().describe("Search query to filter creators by username"),
  limit: z.number().min(0).max(200).optional().describe("Results per page (0 = all, default 20)"),
  page: z.number().min(1).optional().describe("Page number"),
});

export type SearchCreatorsInput = z.infer<typeof inputSchema>;

export async function handler(args: SearchCreatorsInput): Promise<{ content: Array<{ type: "text"; text: string }> }> {
  const result = await getCreators(args);
  const text = JSON.stringify(
    { items: result.items, metadata: result.metadata },
    null,
    2
  );
  return { content: [{ type: "text", text }] };
}

import { z } from "zod";
import { getTags } from "../client/index.js";

export const name = "civitai_get_tags";

export const description = "Get list of available tags from CivitAI. Optionally paginate with limit and page.";

export const inputSchema = z.object({
  limit: z.number().min(1).optional().describe("Results per page"),
  page: z.number().min(1).optional().describe("Page number"),
});

export type GetTagsInput = z.infer<typeof inputSchema>;

export async function handler(args: GetTagsInput): Promise<{ content: Array<{ type: "text"; text: string }> }> {
  const result = await getTags(args);
  const text = JSON.stringify(
    { items: result.items, metadata: result.metadata },
    null,
    2
  );
  return { content: [{ type: "text", text }] };
}

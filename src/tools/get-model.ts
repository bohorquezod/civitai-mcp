import { z } from "zod";
import { getModelById } from "../client/index.js";

export const name = "civitai_get_model";

export const description = "Get a single CivitAI model by its ID. Returns full model details including versions, files, and stats.";

export const inputSchema = z.object({
  modelId: z.number().describe("The CivitAI model ID"),
});

export type GetModelInput = z.infer<typeof inputSchema>;

export async function handler(args: GetModelInput): Promise<{ content: Array<{ type: "text"; text: string }> }> {
  const model = await getModelById(args.modelId);
  const text = JSON.stringify(model, null, 2);
  return { content: [{ type: "text", text }] };
}

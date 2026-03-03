import { createHash } from "node:crypto";
import { readFile, rename } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { z } from "zod";
import { getModelVersionByHash } from "../client/model-versions.js";
import { getModels } from "../client/models.js";
import type { ModelVersion } from "../types.js";

export const name = "civitai_rename_with_base_model";

export const description =
  "Given a file path to a CivitAI model/LoRA/etc. already downloaded, looks up the base model on CivitAI (by file hash or by filename search), then renames the file to include the base model as a prefix (e.g. my_lora.safetensors -> flux2_my_lora.safetensors). If the filename already starts with the base model prefix, the name is not changed (avoids flux2_flux2_my_lora.safetensors).";

export const inputSchema = z.object({
  filePath: z.string().describe("Full path to the file on disk (e.g. /path/to/my_lora.safetensors)"),
});

export type RenameWithBaseModelInput = z.infer<typeof inputSchema>;

/**
 * Normalize CivitAI baseModel string to a short prefix (lowercase, no spaces/dots).
 * e.g. "SD 1.5" -> "sd15", "FLUX.1 dev" -> "flux1dev"
 */
function baseModelToPrefix(baseModel: string): string {
  const normalized = baseModel
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/\./g, "");
  return normalized || "unknown";
}

/**
 * Check if filename already starts with the given prefix (case-insensitive).
 * Avoids adding prefix again (e.g. flux2_flux2_my_lora).
 */
function filenameHasPrefix(filename: string, prefix: string): boolean {
  if (!prefix) return false;
  const lower = filename.toLowerCase();
  const prefixLower = prefix.toLowerCase();
  return lower === prefixLower || lower.startsWith(prefixLower + "_");
}

/**
 * Resolve model version from CivitAI: try by-hash (SHA256) first, then search by filename.
 */
async function findModelVersion(filePath: string): Promise<ModelVersion | null> {
  try {
    const buffer = await readFile(filePath);
    const sha256 = createHash("sha256").update(buffer).digest("hex");
    const version = await getModelVersionByHash(sha256);
    return version;
  } catch {
    // Hash lookup failed (404 or file error); try search by filename
  }

  const filename = basename(filePath);
  const nameWithoutExt = filename.replace(/\.[^.]+$/, "") || filename;
  const res = await getModels({ query: nameWithoutExt, limit: 5 });
  if (!res.items?.length) return null;

  // Prefer exact filename match in model name or version files
  for (const model of res.items) {
    if (model.name.toLowerCase().includes(nameWithoutExt.toLowerCase())) {
      const version = model.modelVersions?.[0];
      if (version) return version;
    }
  }
  const first = res.items[0];
  const version = first.modelVersions?.[0];
  return version ?? null;
}

export async function handler(
  args: RenameWithBaseModelInput
): Promise<{ content: Array<{ type: "text"; text: string }> }> {
  const { filePath } = args;
  const filename = basename(filePath);
  const dir = dirname(filePath);

  let version: ModelVersion | null = null;
  try {
    version = await findModelVersion(filePath);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({ error: "Could not find this file on CivitAI", detail: msg }, null, 2),
        },
      ],
    };
  }

  if (!version) {
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            { error: "File not found on CivitAI", filePath, hint: "Try with the full path so hash lookup can be used." },
            null,
            2
          ),
        },
      ],
    };
  }

  const baseModel = version.baseModel ?? "Unknown";
  const prefix = baseModelToPrefix(baseModel);

  if (filenameHasPrefix(filename, prefix)) {
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            { unchanged: true, message: "Filename already has base model prefix", filename, baseModel },
            null,
            2
          ),
        },
      ],
    };
  }

  const newFilename = `${prefix}_${filename}`;
  const newPath = join(dir, newFilename);

  try {
    await rename(filePath, newPath);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({ error: "Failed to rename file", detail: msg, filePath, suggestedName: newFilename }, null, 2),
        },
      ],
    };
  }

  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(
          { renamed: true, baseModel, oldName: filename, newName: newFilename, newPath },
          null,
          2
        ),
      },
    ],
  };
}

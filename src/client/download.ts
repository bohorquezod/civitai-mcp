import { writeFile } from "node:fs/promises";
import { mkdir, stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import { downloadUrl, authHeaders } from "./api.js";
import { getModelVersion } from "./model-versions.js";
import { getModelById } from "./models.js";
import type { ModelVersion, ModelType } from "../types.js";
import type { FileFormat, FileFp, FileSize } from "../types.js";

export interface DownloadParams {
  modelVersionId: number;
  outputPath: string;
  type?: string;
  format?: FileFormat | string;
  size?: FileSize | string;
  fp?: FileFp | string;
}

export interface DownloadResult {
  modelType: ModelType;
  modelName: string;
  versionName: string;
  filePath: string;
  size: number;
  format?: string;
}

/**
 * Resolve filename from Content-Disposition header or fallback.
 */
function getFilenameFromResponse(res: Response, fallback: string): string {
  const disposition = res.headers.get("content-disposition");
  if (disposition) {
    const match = /filename\*?=(?:UTF-8'')?"?([^";\n]+)"?/i.exec(disposition);
    if (match?.[1]) {
      return decodeURIComponent(match[1].trim());
    }
    const simple = /filename="?([^";\n]+)"?/i.exec(disposition);
    if (simple?.[1]) {
      return simple[1].trim();
    }
  }
  return fallback;
}

/**
 * Download a model version file to outputPath.
 * outputPath can be a directory (then filename from Content-Disposition or derived) or a full file path.
 * Returns metadata including modelType, modelName, versionName, filePath, size, format.
 */
export async function downloadModelVersion(params: DownloadParams): Promise<DownloadResult> {
  const { modelVersionId, outputPath, type, format, size, fp } = params;

  // Fetch model version (for files, fallback filename) and model (for type and name)
  let versionInfo: ModelVersion;
  try {
    versionInfo = await getModelVersion(modelVersionId);
  } catch (e) {
    throw new Error(`Failed to get model version ${modelVersionId}: ${e instanceof Error ? e.message : String(e)}`);
  }

  let modelType: ModelType = "Checkpoint";
  let modelName = "unknown";
  try {
    const model = await getModelById(versionInfo.modelId);
    modelType = model.type;
    modelName = model.name;
  } catch {
    // keep defaults
  }
  const versionName = versionInfo.name ?? "unknown";

  const url = downloadUrl(modelVersionId, { type, format, size, fp });
  const res = await fetch(url, {
    headers: authHeaders(),
    redirect: "follow",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Download failed ${res.status}: ${text || res.statusText}`);
  }

  const fallbackFilename = versionInfo.files?.[0]?.name ?? `${versionName}.safetensors`;
  const filename = getFilenameFromResponse(res, fallbackFilename);

  let targetPath: string;
  let isDir = false;
  try {
    const st = await stat(outputPath);
    isDir = st.isDirectory();
  } catch {
    isDir = !outputPath.includes(".") || outputPath.endsWith("/");
  }

  if (isDir) {
    targetPath = join(outputPath, filename);
  } else {
    targetPath = outputPath;
  }

  const dir = dirname(targetPath);
  await mkdir(dir, { recursive: true });

  const buffer = await res.arrayBuffer();
  const bytes = buffer.byteLength;
  await writeFile(targetPath, new Uint8Array(buffer));

  const fileFormat = versionInfo.files?.[0]?.metadata?.format;

  return {
    modelType,
    modelName,
    versionName,
    filePath: targetPath,
    size: bytes,
    format: fileFormat ?? undefined,
  };
}

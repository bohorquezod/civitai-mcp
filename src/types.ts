/**
 * CivitAI API v1 types and enums.
 * @see https://developer.civitai.com/docs/api/public-rest
 */

export const MODEL_TYPES = [
  "Checkpoint",
  "TextualInversion",
  "Hypernetwork",
  "AestheticGradient",
  "LORA",
  "Controlnet",
  "Poses",
] as const;
export type ModelType = (typeof MODEL_TYPES)[number];

export const MODEL_SORT = ["Highest Rated", "Most Downloaded", "Newest"] as const;
export type ModelSort = (typeof MODEL_SORT)[number];

export const PERIOD = ["AllTime", "Year", "Month", "Week", "Day"] as const;
export type Period = (typeof PERIOD)[number];

export const IMAGE_SORT = ["Most Reactions", "Most Comments", "Newest"] as const;
export type ImageSort = (typeof IMAGE_SORT)[number];

export const NSFW_LEVEL = ["None", "Soft", "Mature", "X"] as const;
export type NsfwLevel = (typeof NSFW_LEVEL)[number];

export const ALLOW_COMMERCIAL_USE = ["None", "Image", "Rent", "Sell"] as const;
export type AllowCommercialUse = (typeof ALLOW_COMMERCIAL_USE)[number];

export const FILE_FORMAT = ["SafeTensor", "PickleTensor", "Other"] as const;
export type FileFormat = (typeof FILE_FORMAT)[number];

export const FILE_FP = ["fp16", "fp32"] as const;
export type FileFp = (typeof FILE_FP)[number];

export const FILE_SIZE = ["full", "pruned"] as const;
export type FileSize = (typeof FILE_SIZE)[number];

// Pagination metadata (common shape)
export interface PaginationMetadata {
  totalItems?: number;
  currentPage?: number;
  pageSize?: number;
  totalPages?: number;
  nextPage?: string;
  prevPage?: string;
  nextCursor?: number;
}

// Creator
export interface Creator {
  username: string;
  modelCount: number;
  link: string;
}

export interface CreatorsResponse {
  items: Creator[];
  metadata: PaginationMetadata;
}

// Image
export interface ImageStats {
  cryCount?: number;
  laughCount?: number;
  likeCount?: number;
  dislikeCount?: number;
  heartCount?: number;
  commentCount?: number;
}

export interface Image {
  id: number;
  url: string;
  hash?: string;
  width: number;
  height: number;
  nsfw: boolean;
  nsfwLevel?: NsfwLevel;
  createdAt: string;
  postId: number;
  stats?: ImageStats;
  meta?: Record<string, unknown>;
  username?: string;
}

export interface ImagesResponse {
  items: Image[];
  metadata: PaginationMetadata;
}

// Model version file
export interface ModelVersionFile {
  id: number;
  name: string;
  sizeKB: number;
  type: string;
  metadata?: {
    fp?: FileFp;
    size?: FileSize;
    format?: FileFormat;
  };
  pickleScanResult?: string;
  virusScanResult?: string;
  scannedAt?: string;
  hashes?: Record<string, string>;
  downloadUrl: string;
  primary?: boolean;
}

// Model version image
export interface ModelVersionImage {
  id?: number;
  url: string;
  nsfw: boolean;
  width: number;
  height: number;
  hash?: string;
  meta?: Record<string, unknown>;
}

export interface ModelVersionStats {
  downloadCount?: number;
  ratingCount?: number;
  rating?: number;
}

export interface ModelVersion {
  id: number;
  modelId: number;
  name: string;
  createdAt: string;
  updatedAt?: string;
  trainedWords?: string[];
  baseModel?: string;
  description?: string;
  stats?: ModelVersionStats;
  files: ModelVersionFile[];
  images?: ModelVersionImage[];
  downloadUrl?: string;
}

// Model
export interface ModelCreator {
  username: string;
  image?: string | null;
}

export interface ModelStats {
  downloadCount: number;
  favoriteCount: number;
  commentCount: number;
  ratingCount: number;
  rating: number;
}

export interface Model {
  id: number;
  name: string;
  description: string;
  type: ModelType;
  nsfw: boolean;
  tags: string[];
  mode?: "Archived" | "TakenDown" | null;
  creator: ModelCreator;
  stats: ModelStats;
  modelVersions: ModelVersion[];
  poi?: boolean;
  allowNoCredit?: boolean;
  allowCommercialUse?: AllowCommercialUse;
  allowDerivatives?: boolean;
  allowDifferentLicense?: boolean;
}

export interface ModelsResponse {
  items: Model[];
  metadata: PaginationMetadata;
}

// Tags
export interface Tag {
  name: string;
  modelCount?: number;
  link?: string;
}

export interface TagsResponse {
  items: Tag[];
  metadata?: PaginationMetadata;
}

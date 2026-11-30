export interface TemplateDef {
  id: string;
  family: string;
  name: readonly [string, string];
  colors: readonly [string, string];
  prompt: string;
  aspectRatio?: string;
  slots?: 1 | 2 | 3 | 4;
  images?: readonly (string | null)[];
  previewVideo?: string | null;
  uploadHint?: string;
  uploadHints?: readonly (string | null)[];
  variantSlot?: number;
}

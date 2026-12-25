export interface TemplateDef {
  id: string;
  family: string;
  name: string;
  colors: readonly [string, string];
  prompt: string;
  aspectRatio?: string;
  preferredDuration?: number;
  /** Lock the dialog to exactly preferredDuration (clip-length templates). */
  fixedDuration?: boolean;
  /** Explicit dialog duration choices; wins over the fixed/fallback ladder. */
  durationOptions?: readonly number[];
  slots?: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  /** Localized names in upload order. */
  uploadLabels?: readonly string[];
  images?: readonly (string | null)[];
  poster?: string;
  referenceVideo?: string;
  previewVideo?: string | null;
  uploadHint?: string;
  uploadHints?: readonly (string | null)[];
  variantSlot?: number;
}

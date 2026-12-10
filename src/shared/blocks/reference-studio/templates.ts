export interface TemplateDef {
  id: string;
  family: string;
  name: readonly [string, string];
  colors: readonly [string, string];
  prompt: string;
  aspectRatio?: string;
  preferredDuration?: number;
  /** Lock the dialog to exactly preferredDuration (clip-length templates). */
  fixedDuration?: boolean;
  slots?: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  /** English and Chinese names for each photo the template requires. */
  uploadLabels?: readonly (readonly [string, string])[];
  images?: readonly (string | null)[];
  poster?: string;
  referenceVideo?: string;
  previewVideo?: string | null;
  uploadHint?: string;
  uploadHints?: readonly (string | null)[];
  variantSlot?: number;
}

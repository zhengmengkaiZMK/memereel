/**
 * Decoupled Free Online Tools Registry for MemeReel.
 *
 * Adding a new free tool under the top "Tools" menu requires only registering
 * an entry here and mounting its route under `src/app/[locale]/(landing)/tools/<slug>/page.tsx`.
 */

export type ToolNavItem = Readonly<{
  id: string;
  href: string;
  /** Translation key inside `site.json` (e.g. `gillaPfpMaker`) */
  labelKey: 'gillaPfpMaker';
  /** Optional short badge key inside `site.json` */
  badgeKey?: 'toolFreeBadge';
}>;

export const HEADER_TOOLS: readonly ToolNavItem[] = [
  {
    id: 'gilla-pfp-maker',
    href: '/tools/gilla-pfp-maker',
    labelKey: 'gillaPfpMaker',
    badgeKey: 'toolFreeBadge',
  },
] as const;

export const GILLA_PFP_HANDOFF_KEY = 'memereel-tool-character-handoff';
export const GILLA_PFP_MAKER_PATH = '/tools/gilla-pfp-maker';

/** Meme video gallery, the destination of the studio's video CTA. */
export const MEME_VIDEO_CREATE_PATH = '/templates';

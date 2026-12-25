/**
 * The exact images the Gilla PFP Maker page and its two blog posts embed.
 * Keys become <name>.png under public/media/tools/gilla-pfp-maker.
 *
 * `size` is the square render size; `width`/`height` (og only) letterbox that
 * square onto a flat canvas of the given size.
 */

export const GILLA_PAGE_IMAGES = [
  // Open Graph / social share, 1200 x 630 as required by Google and X.
  {
    name: 'og',
    size: 630,
    width: 1200,
    height: 630,
    bg: '#101018',
    look: {
      pose: 'chest-beat',
      hat: 'propeller',
      eyewear: 'shades',
      neck: 'banana-chain',
      frame: 'square',
      stickerOutline: true,
    },
  },
  // How-to steps, rendered at the size the page shows them.
  {
    name: 'step-1',
    size: 520,
    look: {
      pose: 'wave',
      hat: 'propeller',
      eyewear: 'none',
      frame: 'square',
      stickerOutline: true,
    },
  },
  {
    name: 'step-2',
    size: 520,
    look: {
      pose: 'peace',
      hat: 'crown',
      eyewear: 'iced-shades',
      neck: 'banana-chain',
      frame: 'square',
      stickerOutline: true,
    },
  },
  {
    name: 'step-3',
    size: 520,
    look: {
      pose: 'chest-beat',
      hat: 'none',
      eyewear: 'shades',
      lighting: 'neon',
      pattern: 'rays',
      frame: 'circle',
      ring: 'gold',
      stickerOutline: false,
    },
  },
  // Blog covers, square 1024 masters.
  {
    name: 'blog-how-to',
    size: 1024,
    look: {
      pose: 'flex',
      hat: 'wizard',
      eyewear: 'shades',
      pattern: 'rays',
      stickerOutline: false,
    },
  },
  {
    name: 'blog-viral',
    size: 1024,
    look: {
      pose: 'dab',
      hat: 'propeller',
      eyewear: 'star-glasses',
      lighting: 'sunset',
      pattern: 'glow',
      stickerOutline: false,
    },
  },
];

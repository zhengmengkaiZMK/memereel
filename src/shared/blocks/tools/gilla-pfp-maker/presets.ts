/**
 * Data models, 3-digit Gilla VR fur color code math (000–999), cosmetics,
 * poses, lighting modes, backgrounds, and starter preset looks for Gilla PFP Maker.
 */

export type GillaPoseCategory = 'hands' | 'mood' | 'action';

export type GillaPoseId =
  | 'chest-beat'
  | 'wave'
  | 'flex'
  | 'peace'
  | 'thumbs-up'
  | 'scream-arms'
  | 'shrug'
  | 'point-camera'
  | 'crossed-arms'
  | 'thinking'
  | 'salute'
  | 'heart-hands'
  | 'dab'
  | 'boxer'
  | 'facepalm'
  | 't-pose'
  | 'leaning-cool'
  | 'cheer';

export type GillaFaceId =
  | 'calm'
  | 'talking'
  | 'open'
  | 'scream'
  | 'shocked'
  | 'big-eyes'
  | 'smirk'
  | 'angry';

export type GillaMouthTrait = 'none' | 'buck-teeth' | 'puffed-cheeks' | 'both';

export type GillaEyeStyle = 'normal' | 'crossed' | 'starry' | 'glow';

export type GillaHatId =
  | 'none'
  | 'propeller'
  | 'crown'
  | 'wizard'
  | 'beanie'
  | 'top-hat'
  | 'cowboy'
  | 'bucket'
  | 'santa'
  | 'antlers'
  | 'headphones'
  | 'party'
  | 'bunny'
  | 'cat-ears'
  | 'viking'
  | 'halo';

export type GillaEyewearId =
  | 'none'
  | 'shades'
  | 'iced-shades'
  | 'round-glasses'
  | 'star-glasses'
  | 'ski-mask'
  | 'vr-headset';

export type GillaNeckId =
  | 'none'
  | 'banana-chain'
  | 'scarf'
  | 'bandana'
  | 'bow-tie'
  | 'necktie';

export type GillaLipId = 'none' | 'pacifier' | 'tongue' | 'toothpick' | 'banana';

export type GillaWingId = 'none' | 'angel' | 'bat' | 'jetpack';

export type GillaLightingId =
  | 'studio'
  | 'day'
  | 'sunset'
  | 'ice'
  | 'neon'
  | 'flashlight';

export type GillaPatternId =
  | 'solid'
  | 'glow'
  | 'rays'
  | 'dots'
  | 'stripes'
  | 'checks'
  | 'bunker'
  | 'forest';

export type GillaFrameShape = 'square' | 'circle';

export type GillaRingStyle = 'none' | 'lime' | 'white' | 'gold' | 'black' | 'neon';

export type GillaExportSize = 512 | 800 | 1024 | 2048;

export interface GillaLookState {
  pose: GillaPoseId;
  face: GillaFaceId;
  mouthTrait: GillaMouthTrait;
  eyeStyle: GillaEyeStyle;
  eyeColor: string;
  /** Hex fur color; kept in sync with 3-digit `furCode` when matching */
  furHex: string;
  /** Optional 3-digit 000–999 VR game code */
  furCode: string;
  hat: GillaHatId;
  hatColor: string;
  eyewear: GillaEyewearId;
  neck: GillaNeckId;
  neckColor: string;
  lip: GillaLipId;
  lipColor: string;
  wings: GillaWingId;
  bgHex: string;
  pattern: GillaPatternId;
  customBgUrl: string | null;
  frame: GillaFrameShape;
  ring: GillaRingStyle;
  stickerOutline: boolean;
  transparentBg: boolean;
  lighting: GillaLightingId;
  /** Normalized 0..1 pointer position used by interactive flashlight lighting */
  lightX: number;
  lightY: number;
  /** Camera controls */
  turn: number; // -65 to 65 degrees
  tilt: number; // -30 to 30 degrees
  zoom: number; // 0.8 to 1.65
  idleAnimate: boolean;
}

export interface BilingualLabel {
  en: string;
  zh: string;
}

export interface GillaPoseDef {
  id: GillaPoseId;
  category: GillaPoseCategory;
  label: BilingualLabel;
  /** Left & right arm angles and hand target offsets in normalized ape space */
  leftShoulder: number;
  leftElbow: number;
  rightShoulder: number;
  rightElbow: number;
  headTilt: number;
  bodyLean: number;
  leftHand: 'fist' | 'open' | 'peace' | 'thumb' | 'point' | 'heart';
  rightHand: 'fist' | 'open' | 'peace' | 'thumb' | 'point' | 'heart';
  /** Optional depth toward the camera at the elbow and the hand */
  zElbow?: { left: number; right: number };
  zHand?: { left?: number; right?: number };
}

/**
 * Convert a 3-digit Gilla VR color code (`000` to `999`) to `#rrggbb`.
 * Each digit 0–9 maps linearly to `Math.round(digit * 255 / 9)`.
 */
export function furCodeToHex(code: string): string | null {
  if (!/^[0-9]{3}$/.test(code)) return null;
  const digits = code.split('').map((d) => Number(d));
  const toHex = (d: number) =>
    Math.round((d * 255) / 9)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(digits[0])}${toHex(digits[1])}${toHex(digits[2])}`;
}

/**
 * Convert any `#rrggbb` hex color to the nearest 3-digit Gilla VR fur code (`000`–`999`).
 */
export function hexToNearestFurCode(hex: string): string {
  const cleaned = hex.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return '371';
  const r = parseInt(cleaned.slice(0, 2), 16);
  const g = parseInt(cleaned.slice(2, 4), 16);
  const b = parseInt(cleaned.slice(4, 6), 16);
  const toDigit = (v: number) => Math.max(0, Math.min(9, Math.round((v * 9) / 255)));
  return `${toDigit(r)}${toDigit(g)}${toDigit(b)}`;
}

export const GILLA_POSES: readonly GillaPoseDef[] = [
  {
    id: 'chest-beat',
    category: 'action',
    label: { en: 'Chest Beat', zh: '捶胸咆哮' },
    leftShoulder: 42,
    leftElbow: -118,
    rightShoulder: -42,
    rightElbow: 118,
    headTilt: -4,
    bodyLean: 0,
    leftHand: 'fist',
    rightHand: 'fist',
  },
  {
    id: 'wave',
    category: 'hands',
    label: { en: 'Friendly Wave', zh: '挥手打招呼' },
    leftShoulder: 28,
    leftElbow: 20,
    rightShoulder: -128,
    rightElbow: -28,
    headTilt: 6,
    bodyLean: -3,
    leftHand: 'open',
    rightHand: 'open',
  },
  {
    id: 'flex',
    category: 'action',
    label: { en: 'Double Flex', zh: '双臂秀肌肉' },
    leftShoulder: 88,
    leftElbow: 92,
    rightShoulder: -88,
    rightElbow: -92,
    headTilt: 0,
    bodyLean: 0,
    leftHand: 'fist',
    rightHand: 'fist',
  },
  {
    id: 'peace',
    category: 'hands',
    label: { en: 'Peace Sign', zh: '比耶胜利' },
    leftShoulder: 24,
    leftElbow: 16,
    rightShoulder: -95,
    rightElbow: 52,
    headTilt: 8,
    bodyLean: -4,
    leftHand: 'fist',
    rightHand: 'peace',
  },
  {
    id: 'thumbs-up',
    category: 'hands',
    label: { en: 'Thumbs Up', zh: '竖起大拇指' },
    leftShoulder: 25,
    leftElbow: 15,
    rightShoulder: -72,
    rightElbow: 64,
    headTilt: 5,
    bodyLean: -2,
    leftHand: 'open',
    rightHand: 'thumb',
  },
  {
    id: 'scream-arms',
    category: 'mood',
    label: { en: 'Arms Up Rage', zh: '双臂高举狂欢' },
    leftShoulder: 145,
    leftElbow: -24,
    rightShoulder: -145,
    rightElbow: 24,
    headTilt: -8,
    bodyLean: 0,
    leftHand: 'open',
    rightHand: 'open',
  },
  {
    id: 'shrug',
    category: 'mood',
    label: { en: 'Classic Shrug', zh: '无奈耸肩' },
    leftShoulder: 64,
    leftElbow: -58,
    rightShoulder: -64,
    rightElbow: 58,
    headTilt: 7,
    bodyLean: 2,
    leftHand: 'open',
    rightHand: 'open',
  },
  {
    id: 'point-camera',
    category: 'hands',
    label: { en: 'Point at You', zh: '指向镜头' },
    leftShoulder: 30,
    leftElbow: 18,
    rightShoulder: -70,
    rightElbow: 0,
    headTilt: -3,
    zHand: { right: 170 },
    bodyLean: 4,
    leftHand: 'fist',
    rightHand: 'point',
  },
  {
    id: 'crossed-arms',
    category: 'mood',
    label: { en: 'Boss Crossed', zh: '抱臂大佬' },
    leftShoulder: 22,
    leftElbow: -142,
    rightShoulder: -60,
    rightElbow: 108,
    headTilt: -2,
    bodyLean: -2,
    leftHand: 'fist',
    rightHand: 'fist',
  },
  {
    id: 'thinking',
    category: 'mood',
    label: { en: 'Chin Thinker', zh: '托腮思考' },
    leftShoulder: 28,
    leftElbow: -110,
    rightShoulder: 30,
    rightElbow: -245,
    headTilt: 9,
    bodyLean: 3,
    leftHand: 'fist',
    rightHand: 'point',
  },
  {
    id: 'salute',
    category: 'hands',
    label: { en: 'Lobby Salute', zh: '敬礼致意' },
    leftShoulder: 22,
    leftElbow: 12,
    rightShoulder: -125,
    rightElbow: -83,
    headTilt: 0,
    bodyLean: 0,
    leftHand: 'fist',
    rightHand: 'open',
  },
  {
    id: 'heart-hands',
    category: 'hands',
    label: { en: 'Heart Hands', zh: '双手比心' },
    leftShoulder: 55,
    leftElbow: -118,
    rightShoulder: -55,
    rightElbow: 118,
    headTilt: 5,
    bodyLean: 0,
    leftHand: 'heart',
    rightHand: 'heart',
  },
  {
    id: 'dab',
    category: 'action',
    label: { en: 'Throwback Dab', zh: '经典 Dab' },
    leftShoulder: 95,
    leftElbow: 0,
    rightShoulder: -120,
    rightElbow: -70,
    headTilt: -14,
    zHand: { right: 150 },
    bodyLean: -8,
    leftHand: 'open',
    rightHand: 'open',
  },
  {
    id: 'boxer',
    category: 'action',
    label: { en: 'Boxing Guard', zh: '拳击格斗' },
    leftShoulder: 58,
    leftElbow: -112,
    rightShoulder: -70,
    rightElbow: 105,
    headTilt: -5,
    bodyLean: 5,
    leftHand: 'fist',
    rightHand: 'fist',
  },
  {
    id: 'facepalm',
    category: 'mood',
    label: { en: 'Lobby Facepalm', zh: '捂脸崩溃' },
    leftShoulder: 24,
    leftElbow: 18,
    rightShoulder: -92,
    rightElbow: 124,
    headTilt: 11,
    bodyLean: 4,
    leftHand: 'open',
    rightHand: 'open',
  },
  {
    id: 't-pose',
    category: 'action',
    label: { en: 'Dominance T-Pose', zh: '统治级 T 字' },
    leftShoulder: 90,
    leftElbow: 0,
    rightShoulder: -90,
    rightElbow: 0,
    headTilt: 0,
    bodyLean: 0,
    leftHand: 'open',
    rightHand: 'open',
  },
  {
    id: 'leaning-cool',
    category: 'mood',
    label: { en: 'Chill Lean', zh: '潇洒侧靠' },
    leftShoulder: 46,
    leftElbow: -68,
    rightShoulder: -30,
    rightElbow: 24,
    headTilt: -8,
    bodyLean: -7,
    leftHand: 'open',
    rightHand: 'fist',
  },
  {
    id: 'cheer',
    category: 'action',
    label: { en: 'Victory Fist', zh: '单拳欢呼' },
    leftShoulder: 30,
    leftElbow: -40,
    rightShoulder: -148,
    rightElbow: 18,
    headTilt: 4,
    bodyLean: -3,
    leftHand: 'fist',
    rightHand: 'fist',
  },
] as const;

export const GILLA_FACES: readonly { id: GillaFaceId; label: BilingualLabel }[] = [
  { id: 'calm', label: { en: 'Calm', zh: '冷静原版' } },
  { id: 'talking', label: { en: 'Talking', zh: '开心张嘴' } },
  { id: 'open', label: { en: 'Mouth Open', zh: '呆萌微张' } },
  { id: 'scream', label: { en: 'Scream', zh: '咆哮呐喊' } },
  { id: 'shocked', label: { en: 'Shocked', zh: '震惊圆嘴' } },
  { id: 'big-eyes', label: { en: 'Big Eyes', zh: '无辜大眼' } },
  { id: 'smirk', label: { en: 'Smirk', zh: '坏笑歪嘴' } },
  { id: 'angry', label: { en: 'Fierce', zh: '凶狠皱眉' } },
] as const;

export const GILLA_MOUTH_TRAITS: readonly { id: GillaMouthTrait; label: BilingualLabel }[] = [
  { id: 'none', label: { en: 'Standard', zh: '标准' } },
  { id: 'buck-teeth', label: { en: 'Buck Teeth', zh: '大门牙' } },
  { id: 'puffed-cheeks', label: { en: 'Puffed Cheeks', zh: '鼓腮帮' } },
  { id: 'both', label: { en: 'Teeth + Cheeks', zh: '门牙+鼓腮' } },
] as const;

export const GILLA_EYE_STYLES: readonly { id: GillaEyeStyle; label: BilingualLabel }[] = [
  { id: 'normal', label: { en: 'Normal', zh: '正常眼神' } },
  { id: 'crossed', label: { en: 'Crossed', zh: '搞笑斗鸡眼' } },
  { id: 'starry', label: { en: 'Star Pupils', zh: '星星眼' } },
  { id: 'glow', label: { en: 'Laser Glow', zh: '发光电眼' } },
] as const;

export const GILLA_FUR_PRESETS: readonly {
  code: string;
  hex: string;
  label: BilingualLabel;
  verdict: BilingualLabel;
}[] = [
  {
    code: '371',
    hex: '#55c61c',
    label: { en: 'Classic Gilla Green', zh: '经典大猩猩绿' },
    verdict: { en: 'The original forest ape', zh: '原汁原味森林猿' },
  },
  {
    code: '999',
    hex: '#ffffff',
    label: { en: 'Ghost White', zh: '幽灵纯白' },
    verdict: { en: 'Pops in dark Discord chats', zh: '深色聊天列表最醒目' },
  },
  {
    code: '112',
    hex: '#1c1c39',
    label: { en: 'Void Shadow', zh: '暗影夜黑' },
    verdict: { en: 'Best with Glow ring + outline', zh: '搭配白边描边质感拉满' },
  },
  {
    code: '910',
    hex: '#ff1c00',
    label: { en: 'Alarm Red', zh: '警报炽红' },
    verdict: { en: 'High-energy lobby leader', zh: '高能亮眼红毛' },
  },
  {
    code: '409',
    hex: '#7100ff',
    label: { en: 'Cosmic Purple', zh: '幻影深紫' },
    verdict: { en: 'Pairs with Wizard Hat', zh: '巫师帽绝配配色' },
  },
  {
    code: '489',
    hex: '#71e2ff',
    label: { en: 'Ice Blue', zh: '冰川亮蓝' },
    verdict: { en: 'Crisp & ultra-readable', zh: '清爽高辨识度' },
  },
  {
    code: '951',
    hex: '#ff8e1c',
    label: { en: ' Lava Orange', zh: '熔岩亮橙' },
    verdict: { en: 'Crown scream favorite', zh: '皇冠咆哮热门色' },
  },
  {
    code: '947',
    hex: '#ff71c6',
    label: { en: 'Bubblegum Pink', zh: '泡泡糖粉' },
    verdict: { en: 'Cute contrast look', zh: '反差萌爆款粉' },
  },
  {
    code: '531',
    hex: '#8e551c',
    label: { en: 'Ape Brown', zh: '猿系棕毛' },
    verdict: { en: 'Warm and low-key', zh: '低调耐看的暖棕' },
  },
  {
    code: '982',
    hex: '#ffe239',
    label: { en: 'Banana Gold', zh: '香蕉亮金' },
    verdict: { en: 'Golden trophy vibe', zh: '黄金传说质感' },
  },
  {
    code: '555',
    hex: '#8e8e8e',
    label: { en: 'Silverback Grey', zh: '银背灰毛' },
    verdict: { en: 'Clean monochrome style', zh: '极简银背高级灰' },
  },
  {
    code: '097',
    hex: '#00ffc6',
    label: { en: 'Cyber Mint', zh: '赛博薄荷' },
    verdict: { en: 'Neon TikTok aesthetic', zh: '霓虹赛博科技感' },
  },
] as const;

export const GILLA_HATS: readonly { id: GillaHatId; label: BilingualLabel }[] = [
  { id: 'none', label: { en: 'No Hat', zh: '无帽子' } },
  { id: 'propeller', label: { en: 'Propeller Cap', zh: '竹蜻蜓彩帽' } },
  { id: 'crown', label: { en: 'Royal Crown', zh: '黄金皇冠' } },
  { id: 'wizard', label: { en: 'Wizard Hat', zh: '星月巫师帽' } },
  { id: 'beanie', label: { en: 'Street Beanie', zh: '街头针织帽' } },
  { id: 'top-hat', label: { en: 'Top Hat', zh: '绅士高礼帽' } },
  { id: 'cowboy', label: { en: 'Cowboy Hat', zh: '西部牛仔帽' } },
  { id: 'bucket', label: { en: 'Bucket Hat', zh: '潮流渔夫帽' } },
  { id: 'santa', label: { en: 'Santa Hat', zh: '圣诞绒球帽' } },
  { id: 'antlers', label: { en: 'Reindeer Antlers', zh: '驯鹿角发箍' } },
  { id: 'headphones', label: { en: 'DJ Headphones', zh: 'DJ 头戴耳机' } },
  { id: 'party', label: { en: 'Party Cone', zh: '派对尖顶帽' } },
  { id: 'bunny', label: { en: 'Bunny Ears', zh: '长长兔耳朵' } },
  { id: 'cat-ears', label: { en: 'Cat Ears', zh: '赛博猫耳朵' } },
  { id: 'viking', label: { en: 'Viking Horns', zh: '维京牛角盔' } },
  { id: 'halo', label: { en: 'Floating Halo', zh: '悬浮天使环' } },
] as const;

export const GILLA_EYEWEAR: readonly { id: GillaEyewearId; label: BilingualLabel }[] = [
  { id: 'none', label: { en: 'None', zh: '无眼镜' } },
  { id: 'shades', label: { en: 'Dark Shades', zh: '酷黑墨镜' } },
  { id: 'iced-shades', label: { en: 'Pixel Thug Shades', zh: '像素大佬墨镜' } },
  { id: 'round-glasses', label: { en: 'Round Glasses', zh: '复古圆框镜' } },
  { id: 'star-glasses', label: { en: 'Star Glasses', zh: '派对五角星镜' } },
  { id: 'ski-mask', label: { en: 'Neon Visor', zh: '霓虹战术面罩' } },
  { id: 'vr-headset', label: { en: 'VR Headset', zh: 'VR 头显' } },
] as const;

export const GILLA_NECKWEAR: readonly { id: GillaNeckId; label: BilingualLabel }[] = [
  { id: 'none', label: { en: 'None', zh: '无颈饰' } },
  { id: 'banana-chain', label: { en: 'Banana Gold Chain', zh: '黄金香蕉链' } },
  { id: 'scarf', label: { en: 'Cozy Scarf', zh: '保暖长围巾' } },
  { id: 'bandana', label: { en: 'Bandana', zh: '三角领巾' } },
  { id: 'bow-tie', label: { en: 'Bow Tie', zh: '绅士领结' } },
  { id: 'necktie', label: { en: 'Power Tie', zh: '职场领带' } },
] as const;

export const GILLA_LIPS: readonly { id: GillaLipId; label: BilingualLabel }[] = [
  { id: 'none', label: { en: 'None', zh: '无嘴饰' } },
  { id: 'pacifier', label: { en: 'Pacifier', zh: '宝宝奶嘴' } },
  { id: 'tongue', label: { en: 'Silly Tongue', zh: '吐舌头' } },
  { id: 'toothpick', label: { en: 'Toothpick', zh: '叼牙签' } },
  { id: 'banana', label: { en: 'Mini Banana', zh: '叼香蕉' } },
] as const;

export const GILLA_WINGS: readonly { id: GillaWingId; label: BilingualLabel }[] = [
  { id: 'none', label: { en: 'None', zh: '无背饰' } },
  { id: 'angel', label: { en: 'Angel Wings', zh: '洁白天使翼' } },
  { id: 'bat', label: { en: 'Demon Bat Wings', zh: '暗夜恶魔翼' } },
  { id: 'jetpack', label: { en: 'Rocket Jetpack', zh: '喷气背包' } },
] as const;

export const GILLA_LIGHTING: readonly { id: GillaLightingId; label: BilingualLabel }[] = [
  { id: 'studio', label: { en: 'Studio Crisp', zh: '影棚柔光' } },
  { id: 'day', label: { en: 'Sunny Day', zh: '明媚日光' } },
  { id: 'sunset', label: { en: 'Golden Sunset', zh: '落日余晖' } },
  { id: 'ice', label: { en: 'Arctic Rim', zh: '极地冷光' } },
  { id: 'neon', label: { en: 'Cyber Neon', zh: '赛博双色霓虹' } },
  { id: 'flashlight', label: { en: 'Interactive Flashlight', zh: '鼠标跟随手电筒' } },
] as const;

export const GILLA_PATTERNS: readonly { id: GillaPatternId; label: BilingualLabel }[] = [
  { id: 'rays', label: { en: 'Sunburst Rays', zh: '漫画放射线' } },
  { id: 'glow', label: { en: 'Radial Glow', zh: '中心聚光' } },
  { id: 'solid', label: { en: 'Clean Solid', zh: '纯净纯色' } },
  { id: 'dots', label: { en: 'Pop Polka Dots', zh: '波普圆点' } },
  { id: 'stripes', label: { en: 'Diagonal Stripes', zh: '活力斜纹' } },
  { id: 'checks', label: { en: 'Retro Checker', zh: '复古棋盘格' } },
  { id: 'bunker', label: { en: 'VR Bunker Grid', zh: 'VR 基地网格' } },
  { id: 'forest', label: { en: 'Canopy Leaves', zh: '丛林暗纹' } },
] as const;

export const GILLA_BG_SWATCHES = [
  '#dbf957',
  '#ffc233',
  '#7c4dff',
  '#191820',
  '#00d2ff',
  '#ff4d8d',
  '#22c55e',
  '#ff6b35',
  '#38bdf8',
  '#a79ae9',
  '#f43f5e',
  '#0f172a',
] as const;

export const GILLA_ACCENT_SWATCHES = [
  '#ff4766',
  '#dbf957',
  '#ffc233',
  '#7c4dff',
  '#00d2ff',
  '#22c55e',
  '#ffffff',
  '#18181b',
  '#f97316',
] as const;

export const GILLA_RINGS: readonly { id: GillaRingStyle; label: BilingualLabel }[] = [
  { id: 'none', label: { en: 'No Ring', zh: '无外圈' } },
  { id: 'lime', label: { en: 'Neon Lime', zh: '荧光青柠圈' } },
  { id: 'white', label: { en: 'Crisp White', zh: '纯白贴纸圈' } },
  { id: 'gold', label: { en: 'Champion Gold', zh: '冠军金圈' } },
  { id: 'neon', label: { en: 'Cyber Gradient', zh: '赛博渐变圈' } },
  { id: 'black', label: { en: 'Comic Ink', zh: '漫画黑边圈' } },
] as const;

export const DEFAULT_GILLA_LOOK: GillaLookState = {
  pose: 'chest-beat',
  face: 'talking',
  mouthTrait: 'none',
  eyeStyle: 'normal',
  eyeColor: '#17141c',
  furHex: '#55c61c',
  furCode: '371',
  hat: 'propeller',
  hatColor: '#ff4766',
  eyewear: 'none',
  neck: 'banana-chain',
  neckColor: '#ffc233',
  lip: 'none',
  lipColor: '#ff4766',
  wings: 'none',
  bgHex: '#ffc233',
  pattern: 'rays',
  customBgUrl: null,
  frame: 'square',
  ring: 'lime',
  stickerOutline: true,
  transparentBg: false,
  lighting: 'studio',
  lightX: 0.32,
  lightY: 0.24,
  turn: 8,
  tilt: -4,
  zoom: 1,
  idleAnimate: true,
};

export interface GillaStarterPreset {
  id: string;
  name: BilingualLabel;
  summary: BilingualLabel;
  badge: BilingualLabel;
  state: Partial<GillaLookState>;
}

export const GILLA_STARTER_PRESETS: readonly GillaStarterPreset[] = [
  {
    id: 'propeller-chest-beat',
    name: { en: 'Propeller Chest Beat', zh: '竹蜻蜓捶胸王' },
    summary: { en: 'Code 371 green fur, propeller cap & banana sunburst', zh: '371 经典绿毛 + 竹蜻蜓帽 + 放射背景' },
    badge: { en: 'Viral Classic', zh: '爆款原版' },
    state: {
      pose: 'chest-beat',
      face: 'talking',
      furCode: '371',
      furHex: '#55c61c',
      hat: 'propeller',
      hatColor: '#ff4766',
      eyewear: 'none',
      neck: 'banana-chain',
      bgHex: '#ffc233',
      pattern: 'rays',
      lighting: 'studio',
      stickerOutline: true,
      turn: 8,
    },
  },
  {
    id: 'beanie-flex-boss',
    name: { en: 'Shadow Beanie Flex', zh: '暗夜针织大佬' },
    summary: { en: 'Code 112 void fur, pixel shades & gold chain', zh: '112 暗影黑毛 + 像素墨镜 + 金香蕉链' },
    badge: { en: 'Discord Drip', zh: 'Discord 酷潮' },
    state: {
      pose: 'flex',
      face: 'smirk',
      furCode: '112',
      furHex: '#1c1c39',
      hat: 'beanie',
      hatColor: '#dbf957',
      eyewear: 'iced-shades',
      neck: 'banana-chain',
      bgHex: '#7c4dff',
      pattern: 'glow',
      lighting: 'neon',
      stickerOutline: true,
      turn: -12,
    },
  },
  {
    id: 'wizard-wave',
    name: { en: 'Cosmic Wizard Wave', zh: '星月巫师招手' },
    summary: { en: 'Code 409 purple fur, starry wizard hat & cozy scarf', zh: '409 幻影紫毛 + 巫师高帽 + 亮黄围巾' },
    badge: { en: 'Magic Vibe', zh: '魔法氛围' },
    state: {
      pose: 'wave',
      face: 'big-eyes',
      eyeStyle: 'starry',
      furCode: '409',
      furHex: '#7100ff',
      hat: 'wizard',
      hatColor: '#3b82f6',
      eyewear: 'none',
      neck: 'scarf',
      neckColor: '#ffc233',
      bgHex: '#00d2ff',
      pattern: 'dots',
      lighting: 'ice',
      stickerOutline: true,
      turn: 14,
    },
  },
  {
    id: 'crown-rage-king',
    name: { en: 'Lava Crown Scream', zh: '熔岩皇冠咆哮' },
    summary: { en: 'Code 951 orange fur, royal crown & angel wings', zh: '951 熔岩橙毛 + 黄金皇冠 + 天使之翼' },
    badge: { en: 'TikTok Hype', zh: 'TikTok 炸场' },
    state: {
      pose: 'scream-arms',
      face: 'scream',
      furCode: '951',
      furHex: '#ff8e1c',
      hat: 'crown',
      hatColor: '#ffc233',
      eyewear: 'none',
      wings: 'angel',
      neck: 'none',
      bgHex: '#22c55e',
      pattern: 'rays',
      lighting: 'sunset',
      stickerOutline: true,
      turn: 0,
    },
  },
  {
    id: 'top-hat-gentleman',
    name: { en: 'Silverback Top Hat', zh: '银背绅士点赞' },
    summary: { en: 'Code 555 grey fur, top hat, round glasses & bow tie', zh: '555 银背灰毛 + 高礼帽 + 圆框眼镜' },
    badge: { en: 'Clean Classy', zh: '优雅绅士' },
    state: {
      pose: 'thumbs-up',
      face: 'calm',
      furCode: '555',
      furHex: '#8e8e8e',
      hat: 'top-hat',
      hatColor: '#18181b',
      eyewear: 'round-glasses',
      neck: 'bow-tie',
      neckColor: '#ff4766',
      bgHex: '#ff4d8d',
      pattern: 'stripes',
      lighting: 'day',
      stickerOutline: true,
      turn: -10,
    },
  },
  {
    id: 'ghost-cyber-dj',
    name: { en: 'Ghost DJ Flashlight', zh: '幽灵电音手电筒' },
    summary: { en: 'Code 999 white fur, DJ headphones & interactive spotlight', zh: '999 幽灵白毛 + DJ 耳机 + 聚光手电筒' },
    badge: { en: '3D Spotlight', zh: '交互追光' },
    state: {
      pose: 'peace',
      face: 'talking',
      eyeStyle: 'glow',
      eyeColor: '#dbf957',
      furCode: '999',
      furHex: '#ffffff',
      hat: 'headphones',
      hatColor: '#dbf957',
      eyewear: 'ski-mask',
      neck: 'bandana',
      neckColor: '#7c4dff',
      bgHex: '#191820',
      pattern: 'bunker',
      lighting: 'flashlight',
      stickerOutline: true,
      turn: 10,
    },
  },
] as const;

export function encodeLookToParams(state: GillaLookState): URLSearchParams {
  const params = new URLSearchParams();
  params.set('pose', state.pose);
  params.set('face', state.face);
  params.set('fur', state.furCode || hexToNearestFurCode(state.furHex));
  params.set('furHex', state.furHex.replace('#', ''));
  if (state.hat !== 'none') params.set('hat', state.hat);
  params.set('hatC', state.hatColor.replace('#', ''));
  if (state.eyewear !== 'none') params.set('eye', state.eyewear);
  if (state.neck !== 'none') params.set('neck', state.neck);
  if (state.lip !== 'none') params.set('lip', state.lip);
  if (state.wings !== 'none') params.set('wings', state.wings);
  params.set('bg', state.bgHex.replace('#', ''));
  params.set('pat', state.pattern);
  params.set('light', state.lighting);
  params.set('frame', state.frame);
  params.set('ring', state.ring);
  params.set('out', state.stickerOutline ? '1' : '0');
  if (state.transparentBg) params.set('clear', '1');
  if (state.turn !== 8) params.set('turn', String(Math.round(state.turn)));
  if (state.tilt !== -4) params.set('tilt', String(Math.round(state.tilt)));
  if (Math.abs(state.zoom - 1) > 0.02) params.set('zoom', state.zoom.toFixed(2));
  return params;
}

export function decodeLookFromParams(search: URLSearchParams): Partial<GillaLookState> {
  const next: Partial<GillaLookState> = {};
  const pose = search.get('pose');
  if (pose && GILLA_POSES.some((p) => p.id === pose)) next.pose = pose as GillaPoseId;

  const face = search.get('face');
  if (face && GILLA_FACES.some((f) => f.id === face)) next.face = face as GillaFaceId;

  const fur = search.get('fur');
  if (fur && /^[0-9]{3}$/.test(fur)) {
    next.furCode = fur;
    const mapped = furCodeToHex(fur);
    if (mapped) next.furHex = mapped;
  }
  const furHex = search.get('furHex');
  if (furHex && /^[0-9a-fA-F]{6}$/.test(furHex)) {
    next.furHex = `#${furHex.toLowerCase()}`;
  }

  const hat = search.get('hat');
  if (hat && GILLA_HATS.some((h) => h.id === hat)) next.hat = hat as GillaHatId;
  const hatC = search.get('hatC');
  if (hatC && /^[0-9a-fA-F]{6}$/.test(hatC)) next.hatColor = `#${hatC.toLowerCase()}`;

  const eye = search.get('eye');
  if (eye && GILLA_EYEWEAR.some((e) => e.id === eye)) next.eyewear = eye as GillaEyewearId;

  const neck = search.get('neck');
  if (neck && GILLA_NECKWEAR.some((n) => n.id === neck)) next.neck = neck as GillaNeckId;

  const lip = search.get('lip');
  if (lip && GILLA_LIPS.some((l) => l.id === lip)) next.lip = lip as GillaLipId;

  const wings = search.get('wings');
  if (wings && GILLA_WINGS.some((w) => w.id === wings)) next.wings = wings as GillaWingId;

  const bg = search.get('bg');
  if (bg && /^[0-9a-fA-F]{6}$/.test(bg)) next.bgHex = `#${bg.toLowerCase()}`;

  const pat = search.get('pat');
  if (pat && GILLA_PATTERNS.some((p) => p.id === pat)) next.pattern = pat as GillaPatternId;

  const light = search.get('light');
  if (light && GILLA_LIGHTING.some((l) => l.id === light)) next.lighting = light as GillaLightingId;

  const frame = search.get('frame');
  if (frame === 'circle' || frame === 'square') next.frame = frame;

  const ring = search.get('ring');
  if (ring && GILLA_RINGS.some((r) => r.id === ring)) next.ring = ring as GillaRingStyle;

  const out = search.get('out');
  if (out === '1' || out === '0') next.stickerOutline = out === '1';

  if (search.get('clear') === '1') next.transparentBg = true;

  const turn = Number(search.get('turn'));
  if (!Number.isNaN(turn) && search.has('turn')) next.turn = Math.max(-65, Math.min(65, turn));

  const tilt = Number(search.get('tilt'));
  if (!Number.isNaN(tilt) && search.has('tilt')) next.tilt = Math.max(-30, Math.min(30, tilt));

  const zoom = Number(search.get('zoom'));
  if (!Number.isNaN(zoom) && search.has('zoom') && zoom >= 0.8 && zoom <= 1.65) next.zoom = zoom;

  return next;
}

export function createRandomGillaLook(): GillaLookState {
  const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
  const furPreset = pick(GILLA_FUR_PRESETS);
  const hat = pick(GILLA_HATS.filter((h) => h.id !== 'none'));
  const eyewear = Math.random() > 0.38 ? pick(GILLA_EYEWEAR.filter((e) => e.id !== 'none')) : { id: 'none' as GillaEyewearId };
  const neck = Math.random() > 0.42 ? pick(GILLA_NECKWEAR.filter((n) => n.id !== 'none')) : { id: 'none' as GillaNeckId };
  const lip = Math.random() > 0.65 ? pick(GILLA_LIPS.filter((l) => l.id !== 'none')) : { id: 'none' as GillaLipId };
  const wings = Math.random() > 0.72 ? pick(GILLA_WINGS.filter((w) => w.id !== 'none')) : { id: 'none' as GillaWingId };
  const pose = pick(GILLA_POSES);
  const face = pick(GILLA_FACES);
  const pattern = pick(GILLA_PATTERNS);
  const lighting = pick(GILLA_LIGHTING.filter((l) => l.id !== 'flashlight'));

  return {
    ...DEFAULT_GILLA_LOOK,
    pose: pose.id,
    face: face.id,
    mouthTrait: Math.random() > 0.75 ? pick(GILLA_MOUTH_TRAITS).id : 'none',
    eyeStyle: Math.random() > 0.7 ? pick(GILLA_EYE_STYLES).id : 'normal',
    furCode: furPreset.code,
    furHex: furPreset.hex,
    hat: hat.id,
    hatColor: pick(GILLA_ACCENT_SWATCHES),
    eyewear: eyewear.id,
    neck: neck.id,
    neckColor: pick(GILLA_ACCENT_SWATCHES),
    lip: lip.id,
    lipColor: pick(GILLA_ACCENT_SWATCHES),
    wings: wings.id,
    bgHex: pick(GILLA_BG_SWATCHES),
    pattern: pattern.id,
    lighting: lighting.id,
    stickerOutline: Math.random() > 0.18,
    turn: Math.round((Math.random() - 0.5) * 38),
    tilt: Math.round((Math.random() - 0.5) * 14),
    zoom: 1,
  };
}

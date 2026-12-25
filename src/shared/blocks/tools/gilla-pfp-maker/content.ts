/**
 * Editorial copy for the Gilla PFP Maker page and its studio.
 *
 * One page, one keyword: "gilla pfp maker". Every heading below is a question
 * someone types around that keyword, and the first sentence under each one
 * gives the answer directly so search engines and answer engines can quote it.
 *
 * Counts in the copy are read from the preset tables, never typed by hand.
 */

import {
  GILLA_BG_SWATCHES,
  GILLA_EYEWEAR,
  GILLA_FACES,
  GILLA_FUR_PRESETS,
  GILLA_HATS,
  GILLA_LIGHTING,
  GILLA_LIPS,
  GILLA_MOUTH_TRAITS,
  GILLA_NECKWEAR,
  GILLA_PATTERNS,
  GILLA_POSES,
  GILLA_WINGS,
  type BilingualLabel,
} from './presets';

export type GillaLang = 'en' | 'zh';

export function toGillaLang(locale: string): GillaLang {
  return locale === 'zh' ? 'zh' : 'en';
}

export const GILLA_COUNTS = {
  poses: GILLA_POSES.length,
  faces: GILLA_FACES.length,
  mouthTraits: GILLA_MOUTH_TRAITS.length,
  hats: GILLA_HATS.length - 1,
  eyewear: GILLA_EYEWEAR.length - 1,
  neck: GILLA_NECKWEAR.length - 1,
  lips: GILLA_LIPS.length - 1,
  wings: GILLA_WINGS.length - 1,
  lighting: GILLA_LIGHTING.length,
  patterns: GILLA_PATTERNS.length,
  fur: GILLA_FUR_PRESETS.length,
  backgrounds: GILLA_BG_SWATCHES.length,
} as const;

export const GILLA_KEYWORD = 'gilla pfp maker';
export const GILLA_TOOL_PATH = '/tools/gilla-pfp-maker';

/* ---------- studio chrome ---------- */

interface UiCopy {
  dragHint: string;
  random: string;
  resetLook: string;
  resetCamera: string;
  exportTitle: string;
  exportSize: string;
  download: string;
  downloadFailed: string;
  copyLink: string;
  linkCopied: string;
  makeVideo: string;
  makeVideoNote: string;
  uploadFailed: string;
  tabs: { pose: string; face: string; fur: string; hat: string; extras: string; background: string; view: string };
  poseFilter: { all: string; hands: string; mood: string; action: string };
  turn: string;
  tilt: string;
  zoom: string;
  furCode: string;
  furHex: string;
  hatColor: string;
  eyeColor: string;
  neckColor: string;
  lipColor: string;
  face: string;
  mouthTrait: string;
  eyeStyle: string;
  eyewear: string;
  neck: string;
  lip: string;
  wings: string;
  pattern: string;
  bgColor: string;
  uploadPhoto: string;
  replacePhoto: string;
  removePhoto: string;
  shape: string;
  square: string;
  circle: string;
  ring: string;
  stickerOutline: string;
  transparent: string;
  lighting: string;
  flashlightHint: string;
  smallPreview: string;
  smallPreviewNote: string;
  savedLocally: string;
}

export const GILLA_UI: Record<GillaLang, UiCopy> = {
  en: {
    dragHint: 'Drag to turn · scroll to zoom',
    random: 'Randomize',
    resetLook: 'Reset look',
    resetCamera: 'Reset camera',
    exportTitle: 'Export',
    exportSize: 'Size',
    download: 'Download PNG',
    downloadFailed: 'The image could not be saved. Try a smaller size.',
    copyLink: 'Copy link',
    linkCopied: 'Link copied',
    makeVideo: 'Make meme videos',
    makeVideoNote: 'Step one, save the image. Step two, press the button and use your own picture to make a viral short video.',
    uploadFailed: 'That file could not be read. Use a JPG, PNG or WebP under 8 MB.',
    tabs: { pose: 'Pose', face: 'Face', fur: 'Fur', hat: 'Hat', extras: 'Extras', background: 'Background', view: 'View' },
    poseFilter: { all: 'All', hands: 'Hands', mood: 'Mood', action: 'Action' },
    turn: 'Turn',
    tilt: 'Tilt',
    zoom: 'Zoom',
    furCode: 'Color code',
    furHex: 'Hex',
    hatColor: 'Hat color',
    eyeColor: 'Eye color',
    neckColor: 'Neckwear color',
    lipColor: 'Mouth prop color',
    face: 'Expression',
    mouthTrait: 'Mouth trait',
    eyeStyle: 'Eyes',
    eyewear: 'Eyewear',
    neck: 'Neckwear',
    lip: 'Mouth prop',
    wings: 'Back item',
    pattern: 'Pattern',
    bgColor: 'Background color',
    uploadPhoto: 'Upload photo',
    replacePhoto: 'Replace photo',
    removePhoto: 'Remove photo',
    shape: 'Shape',
    square: 'Square',
    circle: 'Circle',
    ring: 'Ring',
    stickerOutline: 'Sticker outline',
    transparent: 'Transparent background',
    lighting: 'Lighting',
    flashlightHint: 'In flashlight mode the beam follows your pointer.',
    smallPreview: 'Small-size check',
    smallPreviewNote: 'How it reads at 98 px',
    savedLocally: 'Drawn and saved on your device. Nothing is uploaded.',
  },
  zh: {
    dragHint: '拖动旋转 · 滚轮缩放',
    random: '随机换装',
    resetLook: '重置造型',
    resetCamera: '重置视角',
    exportTitle: '导出',
    exportSize: '尺寸',
    download: '下载 PNG',
    downloadFailed: '图片保存失败，请换一个小一点的尺寸。',
    copyLink: '复制链接',
    linkCopied: '链接已复制',
    makeVideo: '去制作梗视频',
    makeVideoNote: '第一步先保存图片，第二步点击按钮，使用自己制作的图片生成爆款短视频。',
    uploadFailed: '文件读取失败，请使用 8 MB 以内的 JPG、PNG 或 WebP。',
    tabs: { pose: '姿势', face: '表情', fur: '毛色', hat: '帽子', extras: '配饰', background: '背景', view: '视角' },
    poseFilter: { all: '全部', hands: '手势', mood: '情绪', action: '动作' },
    turn: '左右转动',
    tilt: '上下俯仰',
    zoom: '缩放',
    furCode: '三位颜色码',
    furHex: '十六进制',
    hatColor: '帽子颜色',
    eyeColor: '瞳色',
    neckColor: '颈饰颜色',
    lipColor: '嘴部道具颜色',
    face: '表情',
    mouthTrait: '嘴部特征',
    eyeStyle: '眼睛样式',
    eyewear: '眼镜',
    neck: '颈饰',
    lip: '嘴部道具',
    wings: '背饰',
    pattern: '图案',
    bgColor: '背景颜色',
    uploadPhoto: '上传照片',
    replacePhoto: '更换照片',
    removePhoto: '移除照片',
    shape: '形状',
    square: '方形',
    circle: '圆形',
    ring: '外圈',
    stickerOutline: '贴纸白边',
    transparent: '透明背景',
    lighting: '灯光',
    flashlightHint: '手电筒模式下，光束会跟随鼠标移动。',
    smallPreview: '小尺寸预览',
    smallPreviewNote: '98 px 下的效果',
    savedLocally: '全部在本地绘制和保存，不上传任何内容。',
  },
};

/* ---------- page ---------- */

export interface GillaFaq {
  q: string;
  /** Direct answer, forty words or fewer. */
  a: string;
  /** Optional follow-up detail. */
  more?: string;
}

export interface GillaPageCopy {
  metaTitle: string;
  metaDescription: string;
  lead: string;
  badges: string[];
  crumbHome: string;
  crumbTools: string;
  starterTitle: string;
  starterNote: string;
  loadPreset: string;
  howTitle: string;
  howIntro: string;
  steps: { h: string; p: string }[];
  featuresTitle: string;
  featuresIntro: string;
  features: { id: string; title: string; p: string }[];
  codeTitle: string;
  codeIntro: string;
  codeAnswer: string;
  codeTable: { code: string; color: string; name: string }[];
  codeNote: string;
  exportTitle: string;
  exportAnswer: string;
  exportTable: { size: string; bestFor: string }[];
  transparentTitle: string;
  transparentAnswer: string;
  smallTitle: string;
  smallAnswer: string;
  videoTitle: string;
  videoIntro: string;
  videoNote: string;
  videoAction: string;
  faqTitle: string;
  faqIntro: string;
  faq: GillaFaq[];
  disclaimer: string;
  blogTitle: string;
  blogNote: string;
  cta: string;
}

/** Only templates that need a single photo, so the Gilla image is enough. */
export const GILLA_VIDEO_CARDS: readonly {
  href: string;
  image: string;
  nameKey: 'pimpwalk' | 'aura' | 'dance';
}[] = [
  { href: '/templates/pimpwalk-entrance-ai-template', image: '/media/templates/pimpwalk-entrance-large.webp', nameKey: 'pimpwalk' },
  { href: '/templates/aura-farming-ai-template', image: '/media/templates/aura-farming-large.webp', nameKey: 'aura' },
  { href: '/templates/love-actually-dance-ai-template', image: '/media/templates/love-actually-dance-large.webp', nameKey: 'dance' },
];

const CODES = GILLA_FUR_PRESETS.slice(0, 8);

export const GILLA_PAGE: Record<GillaLang, GillaPageCopy> = {
  en: {
    metaTitle: 'Gilla PFP Maker – Free Online Gilla PFP Maker | MemeReel',
    metaDescription:
      'Make a free Gilla PFP online. Pick a pose, fur color code, hat and background, then download a PNG in 512 to 2048 px. No sign-up, no watermark.',
    lead: 'Make a free Gilla profile picture in your browser. Choose a pose, a fur color code, a hat and a background, then download a PNG in seconds. No sign-up, no watermark, and nothing gets uploaded.',
    badges: ['Free', 'No sign-up', 'PNG download', 'Runs in your browser'],
    crumbHome: 'Home',
    crumbTools: 'Tools',
    starterTitle: 'Start from a finished look',
    starterNote: 'Each starter look loads straight onto the Gilla PFP Maker stage. Change the fur code, the hat or the lighting from there.',
    loadPreset: 'Load in stage',
    howTitle: 'How to use Gilla PFP Maker',
    howIntro: 'Three steps take you from an empty stage to a finished profile picture. Everything runs in this page.',
    steps: [
      {
        h: 'Start from a look',
        p: 'Open with the classic propeller look, tap Randomize for a surprise, or load one of the starter looks below the tool.',
      },
      {
        h: 'Pose it and dress it',
        p: 'Pick a pose and an expression, type your three-digit fur code, then add a hat, eyewear and a background. Drag the stage to turn the character.',
      },
      {
        h: 'Download the PNG',
        p: 'Choose 512, 800, 1024 or 2048 px, pick a square or circle crop, and press Download PNG. The file saves straight from your browser.',
      },
    ],
    featuresTitle: 'What can I change in Gilla PFP Maker?',
    featuresIntro: 'Every option below is free and works without an account. Counts match the controls in the tool above.',
    features: [
      {
        id: 'poses',
        title: `${GILLA_COUNTS.poses} poses`,
        p: 'Hands, mood and action poses, from chest beat and friendly wave to dab and T-pose. Drag the stage to turn the character, or tilt the camera up and down.',
      },
      {
        id: 'faces',
        title: `${GILLA_COUNTS.faces} expressions and ${GILLA_COUNTS.mouthTraits} mouth traits`,
        p: 'Calm, talking, mouth open, scream, shocked, big eyes, smirk and fierce. Add buck teeth or puffed cheeks, cross the eyes, or switch to star and glow pupils.',
      },
      {
        id: 'fur',
        title: `${GILLA_COUNTS.fur} fur presets and any color code`,
        p: 'Pick a named fur or type a three-digit code from 000 to 999. Each digit sets one color channel in ten steps. You can also enter any hex color.',
      },
      {
        id: 'hats',
        title: `${GILLA_COUNTS.hats} hats`,
        p: 'Propeller cap, crown, wizard hat, top hat, cowboy hat, beanie and more, each in nine quick colors or any hex color you type.',
      },
      {
        id: 'extras',
        title: `${GILLA_COUNTS.eyewear} eyewear, ${GILLA_COUNTS.neck} neckwear, ${GILLA_COUNTS.lips} mouth props and ${GILLA_COUNTS.wings} back items`,
        p: 'Shades, pixel shades, round glasses, star glasses, a visor and a VR headset. Banana chain, scarf, bandana, bow tie and necktie. A pacifier, a tongue, a toothpick or a banana. Angel wings, bat wings or a jetpack.',
      },
      {
        id: 'backgrounds',
        title: `${GILLA_COUNTS.patterns} background patterns`,
        p: `Solid, glow, sunburst rays, dots, stripes, checks, a bunker grid and leaves, over ${GILLA_COUNTS.backgrounds} background colors, any hex color, or your own photo.`,
      },
      {
        id: 'lighting',
        title: `${GILLA_COUNTS.lighting} lighting modes`,
        p: 'Studio, sunny day, sunset, arctic rim, cyber neon, and a flashlight whose beam follows your pointer across the stage.',
      },
    ],
    codeTitle: 'What is a Gilla fur color code?',
    codeIntro: 'The three-digit codes below are the quickest way to match a fur you already know.',
    codeAnswer: 'A Gilla fur color code is a three-digit number from 000 to 999 that sets the color of the fur.',
    codeTable: CODES.map((fur) => ({ code: fur.code, color: fur.hex, name: fur.label.en })),
    codeNote: 'Each digit sets one color channel in ten steps, so 000 is black, 999 is white and 371 is a classic green. Type any code in the Fur tab, or enter a hex color for something outside the code range.',
    exportTitle: 'Which export size should I choose?',
    exportAnswer: 'Use 512 px for chat avatars, 1024 px for social profiles and 2048 px when you want a master copy.',
    exportTable: [
      { size: '512 × 512 px', bestFor: 'Chat avatars and quick shares. Smallest file.' },
      { size: '800 × 800 px', bestFor: 'Mid-size profile pictures.' },
      { size: '1024 × 1024 px', bestFor: 'Social profiles on phones. Stays sharp after upload.' },
      { size: '2048 × 2048 px', bestFor: 'A master file for further editing.' },
    ],
    transparentTitle: 'How do I make a transparent Gilla PFP?',
    transparentAnswer: 'Switch on Transparent background, then press Download PNG. The file keeps its transparency.',
    smallTitle: 'Will my Gilla PFP still look good small?',
    smallAnswer: 'Yes, if you zoom in until the head fills the frame. The round preview shows the result at 98 px.',
    videoTitle: 'Make viral meme videos with your Gilla',
    videoIntro: 'Each effect below needs only one photo. Load your finished Gilla PFP and it becomes the lead of a viral meme scene.',
    videoNote: 'The Gilla PFP Maker is free, and video effects use credits, with the cost shown before you start.',
    videoAction: 'Make this video',
    faqTitle: 'Gilla PFP Maker questions',
    faqIntro: 'Short answers to the things people ask before making a Gilla PFP.',
    faq: [
      {
        q: 'What is a Gilla PFP maker?',
        a: 'A Gilla PFP maker is a browser tool that builds a profile picture of Gilla, the gorilla avatar from Gorilla Tag.',
        more: 'You choose the pose, the fur color, the accessories and the background. The tool draws the picture and saves it as a PNG.',
      },
      {
        q: 'Is this Gilla PFP maker free?',
        a: 'Yes. The Gilla PFP maker is free, with no sign-up, no watermark and no upload.',
        more: 'Every pose, hat, background and export size is included. The optional link to MemeReel video tools is the only part that uses credits.',
      },
      {
        q: 'Do I need to download an app or create an account?',
        a: 'No. Gilla PFP Maker runs in your browser and saves the PNG straight to your device.',
        more: 'It works on desktop and phone browsers. Nothing is installed and no account is created.',
      },
      {
        q: 'Does the Gilla PFP maker upload my photo or my design?',
        a: 'No. The picture is drawn and saved on your device, and a photo you add as a background never leaves it.',
        more: 'The share link stores your choices in the address, so a friend can reopen the same look without any upload.',
      },
      {
        q: 'How do I make a Gilla PFP?',
        a: 'Pick a pose and an expression, set a fur code, add a hat, then press Download PNG.',
        more: 'The step-by-step guide above walks through the whole process, and the starter looks give you a finished design in one click.',
      },
      {
        q: 'Which export size should I choose for a Gilla PFP?',
        a: 'Use 512 px for chat avatars, 1024 px for social profiles and 2048 px for a master copy.',
        more: 'Every size is a square PNG. Larger sizes stay sharp when a platform compresses the upload.',
      },
      {
        q: 'Can I make a transparent Gilla PFP?',
        a: 'Yes. Switch on Transparent background and download the PNG. The sticker outline works with it.',
        more: 'A transparent cutout drops straight into Discord emotes, thumbnails and edits in other apps.',
      },
      {
        q: 'Why does my Gilla PFP look small in chat?',
        a: 'Zoom in until the head fills the frame, and turn on the sticker outline so dark fur stays visible.',
        more: 'Avatars shrink to a tiny circle next to messages. A close crop with one strong color reads better than a full-body pose.',
      },
      {
        q: 'Can I turn my Gilla PFP into a video?',
        a: 'Yes. Press Make it move to carry the finished picture into MemeReel video tools.',
        more: 'The picture opens as the lead in a video effect. Video generation uses credits, and the cost appears before you start.',
      },
      {
        q: 'Is this Gilla PFP Maker affiliated with Gorilla Tag?',
        a: 'No. MemeReel is not affiliated with, endorsed by or sponsored by Another Axiom, the studio behind Gorilla Tag.',
      },
    ],
    disclaimer:
      'Gorilla Tag is a game by Another Axiom. MemeReel is an independent tool and is not affiliated with, endorsed by or sponsored by Another Axiom.',
    blogTitle: 'Read more about making a Gilla PFP',
    blogNote: 'Two short guides cover the full process and the reason these profile pictures spread.',
    cta: 'Make your Gilla PFP',
  },
  zh: {
    metaTitle: 'Gilla PFP Maker – 免费在线大猩猩头像制作 | MemeReel',
    metaDescription:
      '在线免费制作 Gilla 头像。选择姿势、毛色码、帽子和背景，导出 512 到 2048 px 的 PNG。无需注册，无水印。',
    lead: '在浏览器里免费制作一张 Gilla 头像。选好姿势、毛色码、帽子和背景，几秒内下载 PNG。无需注册，没有水印，也不会上传任何内容。',
    badges: ['免费', '无需注册', 'PNG 下载', '浏览器内运行'],
    crumbHome: '首页',
    crumbTools: '工具',
    starterTitle: '从现成造型开始',
    starterNote: '每个造型都能一键载入 Gilla PFP Maker 舞台，再改毛色码、帽子或灯光。',
    loadPreset: '载入舞台',
    howTitle: '如何使用 Gilla PFP Maker',
    howIntro: '三步就能从空白舞台得到一张头像，全部在这个页面里完成。',
    steps: [
      { h: '选一个造型', p: '可以从经典竹蜻蜓造型开始，点“随机换装”碰碰运气，或者载入下方任意一个现成造型。' },
      { h: '摆姿势、配装备', p: '选好姿势和表情，输入三位毛色码，再戴上帽子和眼镜、挑一个背景。拖动舞台即可旋转角色。' },
      { h: '下载 PNG', p: '选择 512、800、1024 或 2048 px，方形或圆形裁切，然后点“下载 PNG”。文件直接从浏览器保存。' },
    ],
    featuresTitle: 'Gilla PFP Maker 可以改什么？',
    featuresIntro: '下面每一项都免费，也不需要账号。数量与上方工具里的选项一一对应。',
    features: [
      { id: 'poses', title: `${GILLA_COUNTS.poses} 种姿势`, p: '手势、情绪和动作三类，从捶胸、挥手到 Dab 和 T 字姿势。拖动舞台旋转角色，也可以上下调整视角。' },
      { id: 'faces', title: `${GILLA_COUNTS.faces} 种表情和 ${GILLA_COUNTS.mouthTraits} 种嘴部特征`, p: '冷静、张嘴、微张、咆哮、震惊、大眼、坏笑和凶狠。可以加大门牙或鼓腮，换成斗鸡眼、星星眼或发光瞳。' },
      { id: 'fur', title: `${GILLA_COUNTS.fur} 种毛色预设和任意颜色码`, p: '直接选一个命名毛色，或输入 000 到 999 的三位颜色码。每一位按十档控制一个颜色通道，也可以填写任意十六进制颜色。' },
      { id: 'hats', title: `${GILLA_COUNTS.hats} 顶帽子`, p: '竹蜻蜓帽、皇冠、巫师帽、高礼帽、牛仔帽、针织帽等，每种有九个快捷颜色，也可以自定义。' },
      { id: 'extras', title: `${GILLA_COUNTS.eyewear} 款眼镜、${GILLA_COUNTS.neck} 款颈饰、${GILLA_COUNTS.lips} 款嘴部道具和 ${GILLA_COUNTS.wings} 款背饰`, p: '墨镜、圆框镜、星星镜和面罩；香蕉链、围巾、领巾、领结和领带；舌头、牙签、奶嘴和香蕉；天使翼、恶魔翼和喷气背包。' },
      { id: 'backgrounds', title: `${GILLA_COUNTS.patterns} 种背景图案`, p: `纯色、聚光、放射线、圆点、斜纹、棋盘格、基地网格和树叶，搭配 ${GILLA_COUNTS.backgrounds} 种背景颜色、任意自定义颜色，或你自己的照片。` },
      { id: 'lighting', title: `${GILLA_COUNTS.lighting} 种灯光`, p: '影棚、日光、落日、极地冷光、赛博霓虹，以及会跟随鼠标移动的手电筒。' },
    ],
    codeTitle: '什么是 Gilla 毛色码？',
    codeIntro: '下面这些三位颜色码，是复现你已经熟悉的毛色最快的方式。',
    codeAnswer: 'Gilla 毛色码是一个 000 到 999 的三位数，用来决定毛发的颜色。',
    codeTable: CODES.map((fur) => ({ code: fur.code, color: fur.hex, name: fur.label.zh })),
    codeNote: '每一位按十档控制一个颜色通道，所以 000 是黑色，999 是白色，371 是经典绿。在“毛色”标签里输入任意颜色码，或填写十六进制颜色。',
    exportTitle: '应该选哪个导出尺寸？',
    exportAnswer: '聊天头像用 512 px，社交平台头像用 1024 px，需要留存母版时用 2048 px。',
    exportTable: [
      { size: '512 × 512 px', bestFor: '聊天头像和快速分享，文件最小。' },
      { size: '800 × 800 px', bestFor: '中等尺寸的头像。' },
      { size: '1024 × 1024 px', bestFor: '手机端社交头像，上传后依然清晰。' },
      { size: '2048 × 2048 px', bestFor: '用于后续编辑的母版文件。' },
    ],
    transparentTitle: '如何制作透明背景的 Gilla 头像？',
    transparentAnswer: '打开“透明背景”，然后点“下载 PNG”，文件会保留透明效果。',
    smallTitle: 'Gilla 头像缩小后还清楚吗？',
    smallAnswer: '只要放大到头部占满画面就会清楚。圆形预览显示的是 98 px 下的效果。',
    videoTitle: '使用Gilla角色制作爆款梗视频',
    videoIntro: '下面每个特效都只需上传一张照片。载入做好的 Gilla 头像，让它成为爆款场景的主角。',
    videoNote: 'Gilla PFP Maker 是免费的。视频特效会消耗积分，生成前会显示所需积分。',
    videoAction: '制作这个视频',
    faqTitle: 'Gilla PFP Maker 常见问题',
    faqIntro: '制作 Gilla 头像之前，大家最常问的几件事。',
    faq: [
      {
        q: '什么是 Gilla PFP maker？',
        a: 'Gilla PFP maker 是一个浏览器工具，用来制作 Gorilla Tag 里大猩猩角色 Gilla 的头像。',
        more: '你选择姿势、毛色、配饰和背景，工具负责绘制并保存为 PNG。',
      },
      {
        q: '这个 Gilla PFP maker 免费吗？',
        a: '免费。这个 Gilla PFP maker 不需要注册，没有水印，也不需要上传。',
        more: '所有姿势、帽子、背景和导出尺寸都包含在内。只有可选的 MemeReel 视频工具会消耗积分。',
      },
      {
        q: '需要下载应用或注册账号吗？',
        a: '不需要。Gilla PFP Maker 直接在浏览器里运行，并把 PNG 保存到你的设备。',
        more: '手机和电脑浏览器都可以使用，不用安装，也不用注册。',
      },
      {
        q: 'Gilla PFP maker 会上传我的照片或设计吗？',
        a: '不会。图片在你的设备上绘制和保存，添加为背景的照片也不会离开设备。',
        more: '分享链接把你的选择记录在网址里，朋友打开就能看到同一个造型，不需要任何上传。',
      },
      {
        q: '怎么制作 Gilla 头像？',
        a: '选好姿势和表情，设置毛色码，戴上帽子，然后点“下载 PNG”。',
        more: '上方的分步指南讲解了完整流程，现成造型则能一键得到一个完成的设计。',
      },
      {
        q: 'Gilla 头像应该选哪个导出尺寸？',
        a: '聊天头像用 512 px，社交头像用 1024 px，需要母版时用 2048 px。',
        more: '所有尺寸都是方形 PNG。尺寸越大，平台压缩上传后越清晰。',
      },
      {
        q: '可以制作透明背景的 Gilla 头像吗？',
        a: '可以。打开“透明背景”并下载 PNG 即可，贴纸白边也可以同时使用。',
        more: '透明素材可以直接用作 Discord 表情、封面贴图，或在其他软件里继续编辑。',
      },
      {
        q: '为什么我的 Gilla 头像在聊天里显得很小？',
        a: '放大到头部占满画面，并打开贴纸白边，深色毛色就能保持清晰。',
        more: '头像在消息旁边只会显示成很小的圆形。近景裁切加一个醒目的颜色，比全身姿势更容易辨认。',
      },
      {
        q: '可以把 Gilla 头像做成视频吗？',
        a: '可以。点“让它动起来”，把做好的图片带进 MemeReel 的视频工具。',
        more: '这张图会成为视频特效里的主角。视频生成会消耗积分，开始前会显示所需积分。',
      },
      {
        q: '这个 Gilla PFP Maker 和 Gorilla Tag 有关联吗？',
        a: '没有。MemeReel 是独立工具，与 Gorilla Tag 的开发工作室 Another Axiom 没有关联，也未获其背书或赞助。',
      },
    ],
    disclaimer: 'Gorilla Tag 是 Another Axiom 出品的游戏。MemeReel 是独立工具，与 Another Axiom 没有关联，也未获其背书或赞助。',
    blogTitle: '延伸阅读：关于 Gilla 头像',
    blogNote: '两篇短指南，一篇讲完整流程，一篇讲这类头像为什么流行。',
    cta: '制作你的 Gilla 头像',
  },
};

/* ---------- blog cards ---------- */

export const GILLA_BLOG_POSTS = [
  {
    slug: 'how-to-make-gilla-pfp',
    title: { en: 'How to Make a Gilla PFP: Free Step-by-Step Guide', zh: '如何制作 Gilla 头像：免费分步指南' },
    href: '/blog/how-to-make-gilla-pfp',
  },
  {
    slug: 'why-gilla-pfp-maker-went-viral',
    title: { en: 'Why Gilla PFP Maker Went Viral', zh: '为什么 Gilla PFP Maker 会爆火' },
    href: '/blog/why-gilla-pfp-maker-went-viral',
  },
] as const;

export function gillaLabel(label: BilingualLabel, lang: GillaLang): string {
  return label[lang];
}

export const GILLA_VIDEO_NAMES: Record<GillaLang, Record<'pimpwalk' | 'aura' | 'dance', string>> = {
  en: { pimpwalk: 'Pimpwalk Entrance', aura: 'Aura Farming', dance: 'Love Actually Dance' },
  zh: { pimpwalk: 'Pimpwalk Entrance 入场', aura: 'Aura Farming 气场蓄力', dance: 'Love Actually Dance 舞步' },
};

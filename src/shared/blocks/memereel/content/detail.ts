import type { TemplateId } from '../catalog';
type TemplateDetail = {
  metaTitle: string;
  headline: string;
  summary: string;
  scene: string;
  guideTitle: string;
  guideBody: string;
};

export async function getTemplateDetail(
  id: TemplateId,
  locale: string
): Promise<TemplateDetail> {
  const details: Record<TemplateId, TemplateDetail> = (await import(`./${locale}.json`)).default;
  return details[id];
}

// Pick alternatives that share a setting, technique, or use for the finished clip.
export const relatedTemplateIds = {
  'never-let-her-pay': [
    'first-time-fancy-cafe',
    'grandpa-handles-dinner',
    'window-peeper',
  ],
  'ba-ba-ba-dance': ['tiktok-dance', 'huss-huss-huss', 'alors-on-danse'],
  'aura-farming': ['vossi-bop-dance', 'gta-6-jet-ski-dog', 'hand-of-god'],
  'gta-6-jet-ski-dog': ['gta-6-style', 'gta-5-goodbye', 'aura-farming'],
  'santa-nice-list': [
    'dance-with-santa',
    'charlie-brown-christmas',
    'flower-bouquet-with-face',
  ],
  'flower-bouquet-with-face': [
    'santa-nice-list',
    'bicep-heart',
    'charlie-brown-christmas',
  ],
  'grandpa-handles-dinner': [
    'never-let-her-pay',
    'first-time-fancy-cafe',
    'nostalgia',
  ],
  'first-time-fancy-cafe': [
    'never-let-her-pay',
    'window-peeper',
    'hit-the-road-dude',
  ],
  'hotel-lobby': ['give-it-all', 'gangstas-paradise', 'tiny-desk-outstanding'],
  '365-elevator-trend': [
    'pimpwalk-entrance',
    'hotel-lobby',
    'first-time-fancy-cafe',
  ],
  'twilight-baseball-scene': ['ozil-goal', 'gangstas-paradise', 'hand-of-god'],
  'sasha-la-catrina': [
    'hand-of-god',
    'charlie-brown-christmas',
    'wassup-in-a-minute',
  ],
  'dance-with-santa': [
    'santa-nice-list',
    'charlie-brown-christmas',
    'huss-huss-huss',
  ],
  'bicep-heart': [
    'flower-bouquet-with-face',
    'vossi-bop-dance',
    'tiktok-dance',
  ],
  'gta-6-style': [
    'gta-6-jet-ski-dog',
    'gta-5-goodbye',
    'twilight-baseball-scene',
  ],
  'hand-of-god': [
    'sasha-la-catrina',
    'charlie-brown-christmas',
    'aura-farming',
  ],
  'tiktok-dance': ['ba-ba-ba-dance', 'vossi-bop-dance', 'bby-wow-dance'],
  'vossi-bop-dance': ['aura-farming', 'tiktok-dance', 'ba-ba-ba-dance'],
  'pimpwalk-entrance': [
    '365-elevator-trend',
    'bby-wow-dance',
    'hit-the-road-dude',
  ],
  'wassup-in-a-minute': [
    'charlie-brown-christmas',
    'sasha-la-catrina',
    'bicep-heart',
  ],
  'alors-on-danse': ['ba-ba-ba-dance', 'hotel-lobby', 'burning-bridges'],
  'bby-wow-dance': ['pedra-do-sal', 'bulin-47', 'pimpwalk-entrance'],
  'bulin-47': ['give-it-all', 'pedra-do-sal', 'bby-wow-dance'],
  'burning-bridges': ['alors-on-danse', 'tiny-desk-outstanding', 'hotel-lobby'],
  'charlie-brown-christmas': [
    'santa-nice-list',
    'dance-with-santa',
    'wassup-in-a-minute',
  ],
  'gangstas-paradise': [
    'hotel-lobby',
    'give-it-all',
    'twilight-baseball-scene',
  ],
  'give-it-all': ['bulin-47', 'hotel-lobby', 'gangstas-paradise'],
  'gta-5-goodbye': ['gta-6-style', 'gta-6-jet-ski-dog', 'nostalgia'],
  'hit-the-road-dude': [
    'window-peeper',
    'pimpwalk-entrance',
    'first-time-fancy-cafe',
  ],
  'huss-huss-huss': ['ba-ba-ba-dance', 'dance-with-santa', 'tiktok-dance'],
  nostalgia: [
    'charlie-brown-christmas',
    'grandpa-handles-dinner',
    'gta-5-goodbye',
  ],
  'ozil-goal': ['twilight-baseball-scene', 'aura-farming', 'gta-6-style'],
  'pedra-do-sal': ['bulin-47', 'bby-wow-dance', 'aura-farming'],
  'tiny-desk-outstanding': ['give-it-all', 'burning-bridges', 'hotel-lobby'],
  'window-peeper': [
    'hit-the-road-dude',
    'first-time-fancy-cafe',
    'never-let-her-pay',
  ],
  'shake-it-off-dance': ['ba-ba-ba-dance', 'huss-huss-huss', 'tiktok-dance'],
  'he-wanna-pay-full-price': [
    'never-let-her-pay',
    'window-peeper',
    'first-time-fancy-cafe',
  ],
  'to-me-my-x-men': [
    'he-wanna-pay-full-price',
    'shake-it-off-dance',
    'tiny-desk-outstanding',
  ],
  'wow-you-can-really-dance': [
    'shake-it-off-dance',
    'ba-ba-ba-dance',
    'bby-wow-dance',
  ],
  'elf-on-the-shelf': [
    'dance-with-santa',
    'santa-nice-list',
    'charlie-brown-christmas',
  ],
  'chicken-banana': [
    'gta-6-jet-ski-dog',
    'dance-with-santa',
    'santa-nice-list',
  ],
  'the-box': ['to-me-my-x-men', 'hotel-lobby', 'he-wanna-pay-full-price'],
  'santa-gift': ['santa-nice-list', 'dance-with-santa', 'elf-on-the-shelf'],
  'gta-6-intro': ['gta-6-jet-ski-dog', 'gta-6-style', 'gta-5-goodbye'],
  'waterfall-bob-haircut': ['sasha-la-catrina', '365-elevator-trend', 'hotel-lobby'],
  'headbop-ai': ['bby-wow-dance', 'chicken-banana', 'gta-6-intro'],
  'olivia-la-flaca-2': ['to-me-my-x-men', 'chicken-banana', 'wow-you-can-really-dance'],
  'love-actually-dance': ['wow-you-can-really-dance', 'shake-it-off-dance', 'headbop-ai'],
  'we-dont-dance': ['the-box', 'gangstas-paradise', 'headbop-ai'],
  'what-makes-you-beautiful': [
    'olivia-la-flaca-2',
    'wow-you-can-really-dance',
    'to-me-my-x-men',
  ],
} satisfies Record<TemplateId, readonly [TemplateId, TemplateId, TemplateId]>;

// References for cultural and creative context. Social posts and view counts
// come from the separate, verified trend records in the catalog.
export const contextSources: Partial<
  Record<TemplateId, { url: string; name: readonly [string, string] }>
> = {
  'aura-farming': {
    url: 'https://www.indonesia.travel/us/en/travel-ideas/culture/mengenal-pacu-jalur-lomba-dayung-khas-riau-yang-sarat-makna',
    name: [
      'Indonesia Travel on Pacu Jalur',
      '印度尼西亚旅游局：Pacu Jalur 赛舟传统',
    ],
  },
  'sasha-la-catrina': {
    url: 'https://ich.unesco.org/en/RL/day-of-the-dead-heritage-00054',
    name: [
      'UNESCO on Mexico’s Day of the Dead',
      '联合国教科文组织：墨西哥亡灵节',
    ],
  },
  'bby-wow-dance': {
    url: 'https://music.apple.com/us/song/6796864754',
    name: [
      'KAROL G, Judeline and rusowsky · BbY WOW',
      'KAROL G、Judeline 和 rusowsky 的《BbY WOW》',
    ],
  },
  'ozil-goal': {
    url: 'https://www.uefa.com/uefachampionsleague/history/video/0233-0e67a792c686-63636171ff4f-1000--watch-classic-ozil-goal-against-ludogorets/',
    name: [
      'UEFA · Özil’s goal against Ludogorets',
      '欧足联：厄齐尔对卢多戈雷茨的进球',
    ],
  },
  'pedra-do-sal': {
    url: 'https://www.ccpar.rio/en/pedra-do-sal/',
    name: [
      'Rio de Janeiro · Pedra do Sal place reference',
      '里约热内卢：Pedra do Sal 地点参考',
    ],
  },
  'tiny-desk-outstanding': {
    url: 'https://www.youtube.com/watch?v=J3jUEB7qmt8',
    name: [
      'NPR Music · original Tiny Desk reference, not licensed site footage',
      'NPR Music 原演出参考，不是本站授权素材',
    ],
  },
  'shake-it-off-dance': {
    url: 'https://www.tiktok.com/@s_ava11/video/7712116193053789446',
    name: [
      'TikTok · @s_ava11, the real metro trio the trend started from',
      'TikTok · @s_ava11，这个趋势起源的真实地铁三人组',
    ],
  },
  'he-wanna-pay-full-price': {
    url: 'https://www.tiktok.com/@nbcsnl/video/7705861863296240927',
    name: [
      'SNL · the Bubu Mobile sketch the chant came from, not licensed site footage',
      'SNL · Bubu Mobile 小品原出处，不是本站授权素材',
    ],
  },
  'to-me-my-x-men': {
    url: 'https://www.tiktok.com/@marvel/video/7711472095905058079',
    name: [
      'Marvel · the call clip from the final Doomsday trailer, not licensed site footage',
      'Marvel · 《毁灭日》终极预告的集结片段，不是本站授权素材',
    ],
  },
  'wow-you-can-really-dance': {
    url: 'https://www.youtube.com/watch?v=nBHkIWAJitg',
    name: [
      'Handsome Dancer · Coincidance, the song the trend sings, not licensed site footage',
      'Handsome Dancer 的《Coincidance》，这个趋势唱的原曲，不是本站授权素材',
    ],
  },
  'elf-on-the-shelf': {
    url: 'https://en.wikipedia.org/wiki/Elf_on_the_Shelf',
    name: [
      'Wikipedia · the Elf on the Shelf Christmas tradition the trend plays with',
      '维基百科：这个趋势玩梗的 Elf on the Shelf 圣诞传统',
    ],
  },
  'chicken-banana': {
    url: 'https://tw.news.yahoo.com/chicken-banana%E6%84%8F%E6%80%9D%E6%98%AF%E4%BB%80%E9%BA%BC%EF%BC%9F%E7%94%B1%E4%BE%86%E7%82%BA%E4%BD%95%EF%BC%9Fchicken-banana%E9%98%BF%E5%AC%B7%E6%98%AF%E8%AA%B0%EF%BC%9F-065336796.html',
    name: [
      'Yahoo News · where the Chicken Banana song and its two-move dance came from, not licensed site footage',
      'Yahoo 新闻：Chicken Banana 歌曲与两个动作的舞蹈起源，不是本站授权素材',
    ],
  },
  'the-box': {
    url: 'https://trending.knowyourmeme.com/memes/im-a-2020-president-candidate',
    name: [
      'Know Your Meme · the 2020 president candidate meme the trend remakes, not licensed site footage',
      'Know Your Meme：这个趋势重做的 2020 总统候选人梗，不是本站授权素材',
    ],
  },
  'santa-gift': {
    url: 'https://www.instagram.com/yapayzekatasarliyor/',
    name: [
      'Instagram · @yapayzekatasarliyor, the reel the trend started from, not licensed site footage',
      'Instagram · @yapayzekatasarliyor，这个趋势起源的那条 Reel，不是本站授权素材',
    ],
  },
  'we-dont-dance': {
    url: 'https://www.youtube.com/watch?v=H-Dd5DBLxyk',
    name: [
      'GRM Daily · M24 x Stickz, We Don’t Dance, the 2019 video the trend remakes, not licensed site footage',
      'GRM Daily · M24 x Stickz《We Don’t Dance》，这个趋势复刻的 2019 年原片，不是本站授权素材',
    ],
  },
  'what-makes-you-beautiful': {
    url: 'https://www.youtube.com/watch?v=329xjDM7YaE',
    name: [
      'The Late Late Show · One Direction Carpool Karaoke, the 2015 car singalong the trend remakes, not licensed site footage',
      '深夜秀 · One Direction 拼车卡拉 OK，这个趋势复刻的 2015 年车内合唱，不是本站授权素材',
    ],
  },
};

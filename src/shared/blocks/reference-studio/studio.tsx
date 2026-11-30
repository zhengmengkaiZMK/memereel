'use client';

import { useLocale } from 'next-intl';

import { useAppContext } from '@/shared/contexts/app';

import { TemplateGenerator } from './generator';
import { type TemplateDef } from './templates';

const template: TemplateDef = {
  id: 'reference-studio',
  family: 'studio_reference',
  name: ['Motion reference', '动作参考'],
  colors: ['#f7d947', '#93275d'],
  prompt: 'Use the uploaded photo for the subject and the selected video for motion and timing. Preserve the subject’s appearance.',
  slots: 1,
};

export function ReferenceStudio() {
  const zh = useLocale() === 'zh';
  const { configs } = useAppContext();
  if (!configs.viral_family_reference_video_studio_reference && !Object.entries(configs).some(([key, value]) => /^viral_family_video_\d+_studio_reference$/.test(key) && value.trim())) {
    return <p className="meme-tool">{zh ? '目前没有可用的参考片段。你仍可以在视频工作室用文字或照片创作。' : 'Reference clips are not available yet. You can still create from text or photos in Video Studio.'}</p>;
  }
  return <TemplateGenerator template={template} open onOpenChange={() => {}} allowPromptEdit embedded />;
}

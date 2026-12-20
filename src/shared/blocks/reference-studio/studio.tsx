'use client';

import { useTranslations } from 'next-intl';

import { useAppContext } from '@/shared/contexts/app';

import { TemplateGenerator } from './generator';
import { type TemplateDef } from './templates';

const template: Omit<TemplateDef, 'name'> = {
  id: 'reference-studio',
  family: 'studio_reference',
  colors: ['#f7d947', '#93275d'],
  prompt: 'Use the uploaded photo for the subject and the selected video for motion and timing. Preserve the subject’s appearance.',
  slots: 1,
};

export function ReferenceStudio() {
  const t = useTranslations('studio');
  const { configs } = useAppContext();
  if (!configs.viral_family_reference_video_studio_reference && !Object.entries(configs).some(([key, value]) => /^viral_family_video_\d+_studio_reference$/.test(key) && value.trim())) {
    return <p className="meme-tool">{t('referenceClipsAreNotAvailableYet')}</p>;
  }
  return <TemplateGenerator template={{ ...template, name: t('motionReference') }} open onOpenChange={() => {}} allowPromptEdit embedded />;
}

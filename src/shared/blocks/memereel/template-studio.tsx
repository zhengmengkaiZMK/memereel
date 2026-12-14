'use client';

import { TemplateGenerator } from '@/shared/blocks/reference-studio/generator';
import type { TemplateDef } from '@/shared/blocks/reference-studio/templates';

export function TemplateStudio({
  template,
}: Readonly<{ template: TemplateDef }>) {
  return (
    <TemplateGenerator
      template={template}
      open
      embedded
      preferReference
      previewStartsUnmuted
      onOpenChange={() => {}}
    />
  );
}

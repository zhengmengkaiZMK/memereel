'use client';

import { Volume2, VolumeX } from 'lucide-react';
import { useTranslations } from 'next-intl';

let audiblePreview: { id: string; mute: () => void } | undefined;

export function claimPreviewSound(id: string, mute: () => void) {
  if (audiblePreview?.id !== id) audiblePreview?.mute();
  audiblePreview = { id, mute };
}

export function releasePreviewSound(id: string) {
  if (audiblePreview?.id === id) audiblePreview = undefined;
}

export function PreviewSoundButton({
  muted,
  onToggle,
}: {
  muted: boolean;
  onToggle: () => void;
}) {
  const t = useTranslations('studio');
  const label = t(muted ? 'unmute' : 'mute');

  return (
    <button
      className="meme-preview-sound"
      type="button"
      aria-label={label}
      aria-pressed={!muted}
      title={label}
      onClick={(event) => {
        event.stopPropagation();
        onToggle();
      }}
    >
      {muted ? (
        <VolumeX size={16} aria-hidden="true" />
      ) : (
        <Volume2 size={16} aria-hidden="true" />
      )}
    </button>
  );
}

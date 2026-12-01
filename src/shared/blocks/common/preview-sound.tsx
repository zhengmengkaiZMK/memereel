'use client';

import { Volume2, VolumeX } from 'lucide-react';
import { useLocale } from 'next-intl';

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
  const zh = useLocale().startsWith('zh');
  const label = muted
    ? zh
      ? '开启视频声音'
      : 'Unmute video'
    : zh
      ? '关闭视频声音'
      : 'Mute video';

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

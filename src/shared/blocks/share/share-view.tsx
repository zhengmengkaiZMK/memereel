'use client';

import { useEffect, useRef, useState } from 'react';

import { BrandMark } from '@/shared/blocks/memereel/brand-mark';
import { VideoShareBar } from '@/shared/blocks/share/share-bar';
import { detectInAppBrowser, shareIntro } from '@/shared/lib/share-browser';

export function ShareVideoPage({
  shareId,
  channel,
  templateName,
  templatePath,
  aspectRatio,
}: {
  shareId: string;
  channel: string;
  templateName: string;
  templatePath: string;
  aspectRatio: string;
}) {
  const [notice, setNotice] = useState('');
  const played = useRef(false);
  const inApp = typeof navigator !== 'undefined' && detectInAppBrowser(navigator.userAgent);
  const portrait = aspectRatio === '9:16' || aspectRatio === '3:4';
  const intro = shareIntro(templateName);
  const makeHref = `${templatePath}?from=share&sid=${encodeURIComponent(shareId)}&s=${encodeURIComponent(channel)}`;
  const media = `/api/share/${shareId}/media`;

  useEffect(() => {
    void fetch('/api/share/event', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'share_page_view', shareId, channel, page: 'share' }),
    });
  }, [shareId, channel]);

  return (
    <main className="meme-share-page">
      <a className="meme-brand meme-share-brand" href="/">
        <BrandMark className="meme-brand-mark" />
        <span>Meme<span className="meme-brand-accent">Reel</span></span>
      </a>
      <div className="meme-share-player" data-aspect={portrait ? '9:16' : 'wide'}>
        <video
          src={media}
          controls
          autoPlay
          loop
          playsInline
          onPlay={() => {
            if (played.current) return;
            played.current = true;
            void fetch('/api/share/event', {
              method: 'POST',
              credentials: 'include',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ event: 'share_video_play', shareId, channel, page: 'share' }),
            });
          }}
        />
      </div>
      <h1>{intro.title}</h1>
      <p className="meme-share-lead">{intro.lead}</p>
      <a
        className="meme-share-cta"
        href={makeHref}
        onClick={() => {
          void fetch('/api/share/event', {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ event: 'share_cta_click', shareId, channel, page: 'share' }),
          });
        }}
      >
        Make my own ✨
      </a>
      <button
        className="meme-share-download"
        type="button"
        onClick={() => {
          void fetch('/api/share/event', {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ event: 'share_download_click', shareId, channel, page: 'share' }),
          });
          if (inApp) {
            setNotice('Open this page in Safari or Chrome, or press and hold the video to save it.');
            return;
          }
          const link = document.createElement('a');
          link.href = `${media}?download=1`;
          link.download = `memereel-${templateName.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.mp4`;
          link.click();
        }}
      >
        Download
      </button>
      {notice && <p className="meme-share-notice">{notice}</p>}
      <VideoShareBar
        page="share"
        preset={{
          shareId,
          enabled: true,
          templateName,
          copy: intro.copy,
          url: typeof window === 'undefined' ? `/v/${shareId}` : `${window.location.origin}/v/${shareId}`,
          makePath: templatePath,
        }}
      />
      <footer>
        <a href="/templates">Browse templates</a>
      </footer>
    </main>
  );
}

'use client';

import { useEffect, useRef, useState } from 'react';

import { VideoShareBar } from '@/shared/blocks/share/share-bar';
import { detectInAppBrowser } from '@/shared/lib/share-browser';

export function ShareVideoPage({
  shareId,
  channel,
  templateName,
  templatePath,
  aspectRatio,
  brand,
}: {
  shareId: string;
  channel: string;
  templateName: string;
  templatePath: string;
  aspectRatio: string;
  brand: string;
}) {
  const [notice, setNotice] = useState('');
  const played = useRef(false);
  const inApp = typeof navigator !== 'undefined' && detectInAppBrowser(navigator.userAgent);
  const portrait = aspectRatio === '9:16' || aspectRatio === '3:4';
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
      <a className="meme-share-brand" href="/">{brand}</a>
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
      <h1>Made with the {templateName} template on {brand}</h1>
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
          copy: `I turned my own photo into a ${templateName} meme video 😂 Now make your own version with your photo 👇`,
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

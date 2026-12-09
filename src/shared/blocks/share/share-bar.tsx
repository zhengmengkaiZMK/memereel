'use client';

import { useEffect, useState } from 'react';

import { detectInAppBrowser } from '@/shared/lib/share-browser';

type ShareInfo = {
  shareId: string;
  enabled: boolean;
  templateName: string;
  copy: string;
  url: string;
  makePath: string;
};

const PRIMARY = [
  { id: 'cp', label: 'Copy', mark: '🔗' },
  { id: 'sms', label: 'Messages', mark: '💬' },
  { id: 'more', label: 'Share', mark: '📤' },
  { id: 'img', label: 'Story pic', mark: '🖼' },
] as const;

const SECONDARY = [
  { id: 'wa', label: 'WhatsApp' },
  { id: 'x', label: 'X' },
  { id: 'fb', label: 'Facebook' },
  { id: 'th', label: 'Threads' },
] as const;

function withChannel(url: string, channel: string) {
  const next = new URL(url);
  next.searchParams.set('s', channel);
  return next.toString();
}

async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    try {
      const area = document.createElement('textarea');
      area.value = value;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.left = '-9999px';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

async function storyFile(templateName: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#101015';
  ctx.fillRect(0, 0, 1080, 1920);
  const video = document.querySelector<HTMLVideoElement>('.meme-share-player video, .gp-video video');
  if (video && video.videoWidth > 0) {
    try {
      const scale = Math.min(920 / video.videoWidth, 1280 / video.videoHeight);
      const width = video.videoWidth * scale;
      const height = video.videoHeight * scale;
      ctx.drawImage(video, (1080 - width) / 2, 180, width, height);
    } catch {
      // A cross-origin frame cannot be copied. The card still carries the name.
    }
  }
  ctx.fillStyle = '#d6ff4a';
  ctx.font = '700 64px sans-serif';
  ctx.fillText(templateName.slice(0, 28), 72, 1620);
  ctx.fillStyle = '#f6f5f2';
  ctx.font = '36px sans-serif';
  ctx.fillText('Made on MemeReel', 72, 1700);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  return blob ? new File([blob], 'memereel-story.png', { type: 'image/png' }) : null;
}

export function VideoShareBar({
  taskId,
  templateFamily,
  page,
  preset,
}: {
  taskId?: string;
  templateFamily?: string;
  page: 'result' | 'share';
  preset?: ShareInfo;
}) {
  const [info, setInfo] = useState<ShareInfo | null>(preset ?? null);
  const [notice, setNotice] = useState('');
  const [manualLink, setManualLink] = useState('');
  const [posterUrl, setPosterUrl] = useState('');
  const inApp = typeof navigator !== 'undefined' && detectInAppBrowser(navigator.userAgent);

  useEffect(() => {
    if (preset || !taskId) return;
    let cancelled = false;
    void (async () => {
      const response = await fetch('/api/share/open', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId, templateFamily }),
      });
      const payload = await response.json();
      if (!cancelled && response.ok && payload.code === 0) setInfo(payload.data);
    })();
    return () => { cancelled = true; };
  }, [preset, taskId, templateFamily]);

  if (!info) return null;

  const report = (channel: string) => {
    void fetch('/api/share/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'share_click', shareId: info.shareId, channel, page }),
    });
  };

  const open = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const onCopy = async (channel: string) => {
    const url = withChannel(info.url, channel);
    report(channel);
    if (inApp) {
      setManualLink(url);
      setNotice('Press and hold the link to copy it.');
      return;
    }
    const ok = await copyText(url);
    setManualLink(ok ? '' : url);
    setNotice(ok ? 'Link copied!' : 'Press and hold the link to copy it.');
  };

  const onMessages = () => {
    const url = withChannel(info.url, 'sms');
    report('sms');
    const link = document.createElement('a');
    link.href = `sms:?&body=${encodeURIComponent(`${info.copy} ${url}`)}`;
    link.click();
  };

  const onShare = async () => {
    const url = withChannel(info.url, 'more');
    report('more');
    if (!navigator.share) {
      await onCopy('more');
      return;
    }
    try {
      await navigator.share({ title: info.templateName, text: info.copy, url });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      await onCopy('more');
    }
  };

  const onStory = async () => {
    const url = withChannel(info.url, 'img');
    report('img');
    const file = await storyFile(info.templateName);
    if (!file) {
      setNotice('Story pic is unavailable in this browser.');
      return;
    }
    const preview = URL.createObjectURL(file);
    if (inApp || !navigator.share) {
      setPosterUrl(preview);
      setManualLink(url);
      setNotice('Press and hold the picture to save it.');
      return;
    }
    try {
      const payload = { title: info.templateName, text: `${info.copy} ${url}`, files: [file] };
      if (navigator.canShare?.(payload)) await navigator.share(payload);
      else await navigator.share({ title: info.templateName, text: info.copy, url });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setPosterUrl(preview);
      setNotice('Press and hold the picture to save it.');
    }
  };

  const onChannel = (channel: string) => {
    const url = withChannel(info.url, channel);
    report(channel);
    const text = encodeURIComponent(`${info.copy} ${url}`);
    if (channel === 'wa') open(`https://wa.me/?text=${text}`);
    if (channel === 'x') open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(info.copy)}&url=${encodeURIComponent(url)}`);
    if (channel === 'fb') open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`);
    if (channel === 'th') open(`https://www.threads.net/intent/post?text=${text}`);
  };

  return (
    <section className="meme-share-bar" aria-label="Share your meme video">
      <h3>Share your meme video</h3>
      <div className="meme-share-primary">
        {PRIMARY.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              if (item.id === 'cp') void onCopy('cp');
              if (item.id === 'sms') onMessages();
              if (item.id === 'more') void onShare();
              if (item.id === 'img') void onStory();
            }}
          >
            <span aria-hidden="true">{item.mark}</span> {item.label}
          </button>
        ))}
      </div>
      <div className="meme-share-secondary">
        {SECONDARY.map((item) => (
          <button key={item.id} type="button" onClick={() => onChannel(item.id)}>{item.label}</button>
        ))}
      </div>
      {notice && <p className="meme-share-notice">{notice}</p>}
      {manualLink && <input className="meme-share-link" readOnly value={manualLink} onFocus={(event) => event.currentTarget.select()} />}
      {posterUrl && <img className="meme-share-poster" src={posterUrl} alt={`${info.templateName} story picture`} />}
      {page === 'result' && (
        <button
          className="meme-share-stop"
          type="button"
          onClick={() => {
            void fetch('/api/share/open', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ taskId, enabled: !info.enabled }),
            }).then(async (response) => {
              const payload = await response.json();
              if (response.ok && payload.code === 0) {
                setInfo(payload.data);
                setNotice(payload.data.enabled ? 'Sharing is on.' : 'Sharing is off. The public page is now unavailable.');
              }
            });
          }}
        >
          {info.enabled ? 'Turn off public link' : 'Turn public link back on'}
        </button>
      )}
    </section>
  );
}

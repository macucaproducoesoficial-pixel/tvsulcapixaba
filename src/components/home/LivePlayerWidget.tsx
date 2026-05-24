'use client';
import Link from 'next/link';
import { useState } from 'react';
import type { LivePlayer } from '@/types';
import { getEmbedUrl } from '@/lib/utils';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';

interface LivePlayerWidgetProps {
  player: LivePlayer | null;
}

export default function LivePlayerWidget({ player }: LivePlayerWidgetProps) {
  const [loaded, setLoaded] = useState(false);

  const defaultUrl  = process.env.NEXT_PUBLIC_DEFAULT_LIVE_URL ?? 'https://player.castr.com/live_809e4d1087af11f092f8f727f1f0bfd4';
  const defaultType = (process.env.NEXT_PUBLIC_DEFAULT_LIVE_TYPE ?? 'castr') as LivePlayer['stream_type'];

  const streamUrl  = player?.stream_url  ?? defaultUrl;
  const streamType = player?.stream_type ?? defaultType;
  const isLive     = player?.is_live     ?? true;
  const title      = player?.title       ?? 'TV Marataízes Ao Vivo';
  const subtitle   = player?.subtitle    ?? 'AO VIVO AGORA • TV MARATAÍZES';

  const embedUrl = getEmbedUrl(streamUrl, streamType);

  return (
    <section className="bg-brand-dark text-white py-6">
      <div className="max-w-screen-xl mx-auto px-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              {isLive ? (
                <span className="live-badge">
                  <span className="live-dot" />
                  AO VIVO
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 bg-gray-600 text-white text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded">
                  OFFLINE
                </span>
              )}
              <h2 className="text-xl font-black">{title}</h2>
            </div>
            <p className="text-brand-orange text-sm font-medium">{subtitle}</p>
          </div>
          <Link
            href={`${BASE}/ao-vivo`}
            className="hidden sm:flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-sm px-4 py-2 rounded-lg transition-colors"
          >
            📺 Tela cheia
          </Link>
        </div>

        {isLive ? (
          <div className="player-wrapper rounded-xl overflow-hidden bg-black">
            {!loaded && (
              <div className="absolute inset-0 flex items-center justify-center bg-black">
                <div className="text-center">
                  <div className="w-12 h-12 border-4 border-brand-orange border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-gray-400 text-sm">Carregando transmissão...</p>
                </div>
              </div>
            )}
            <iframe
              src={embedUrl}
              title={title}
              allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
              allowFullScreen
              className={`transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
              onLoad={() => setLoaded(true)}
            />
          </div>
        ) : (
          <div className="aspect-video rounded-xl bg-gray-800 flex items-center justify-center">
            <div className="text-center max-w-md px-4">
              <div className="text-6xl mb-4">📺</div>
              <h3 className="text-xl font-bold mb-2">Transmissão Offline</h3>
              <p className="text-gray-400 text-sm">
                {player?.fallback_message ?? 'A transmissão está offline no momento. Confira nossa programação.'}
              </p>
              {player?.fallback_youtube_channel && (
                <a
                  href={player.fallback_youtube_channel}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-block bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-red-700 transition-colors"
                >
                  Ver no YouTube
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

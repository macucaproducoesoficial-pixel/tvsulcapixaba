'use client';
import Image from 'next/image';
import type { Banner } from '@/types';
import { createClient } from '@/lib/supabase/client';

interface BannerDisplayProps {
  banners: Banner[];
  className?: string;
}

export default function BannerDisplay({ banners, className = '' }: BannerDisplayProps) {
  if (!banners.length) return null;
  const banner = banners[0]; // exibe o primeiro ativo

  async function trackClick(id: string) {
    const supabase = createClient();
    await supabase.from('banners').update({ clicks: banner.clicks + 1 }).eq('id', id);
  }

  return (
    <div className={`w-full ${className}`}>
      <a
        href={banner.link_url ?? '#'}
        target={banner.link_target ?? '_blank'}
        rel="noopener noreferrer"
        onClick={() => trackClick(banner.id)}
        className="block overflow-hidden rounded-lg hover:opacity-95 transition-opacity"
        title={banner.title}
      >
        <Image
          src={banner.image_url}
          alt={banner.title}
          width={banner.position?.width ?? 728}
          height={banner.position?.height ?? 90}
          className="w-full h-auto object-cover"
        />
      </a>
      <p className="text-right text-[10px] text-gray-400 mt-0.5">Publicidade</p>
    </div>
  );
}

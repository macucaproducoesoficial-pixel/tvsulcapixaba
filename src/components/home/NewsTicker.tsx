'use client';
import Link from 'next/link';
import type { Article } from '@/types';
import { articleUrl } from '@/lib/utils';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';

export default function NewsTicker({ articles }: { articles: Article[] }) {
  if (!articles.length) return null;
  // Duplica para scroll contínuo
  const items = [...articles, ...articles];
  return (
    <div className="bg-portal-ticker-bg text-white py-2 overflow-hidden">
      <div className="max-w-screen-xl mx-auto px-4 flex items-center gap-3">
        <span className="flex-shrink-0 bg-brand-orange text-white text-xs font-black uppercase tracking-wider px-3 py-1 rounded z-10">
          Últimas
        </span>
        <div className="ticker-wrapper flex-1">
          <div className="ticker-track gap-8">
            {items.map((a, i) => (
              <Link
                key={`${a.id}-${i}`}
                href={articleUrl(a.slug)}
                className="text-sm text-gray-200 hover:text-white transition-colors whitespace-nowrap mr-8"
              >
                {a.breaking && (
                  <span className="text-red-400 font-bold mr-1">⚡ URGENTE:</span>
                )}
                {a.title}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

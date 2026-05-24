import Link from 'next/link';
import Image from 'next/image';
import type { Article } from '@/types';
import { formatDate, articleUrl } from '@/lib/utils';

export default function HeroSection({ articles }: { articles: Article[] }) {
  const main    = articles.find(a => a.hero_position === 0) ?? articles[0];
  const secondary = articles.filter(a => a.id !== main?.id).slice(0, 4);

  if (!main) return null;

  return (
    <section className="max-w-screen-xl mx-auto px-4 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Manchete principal */}
        <div className="lg:col-span-2">
          <Link href={articleUrl(main.slug)} className="group block relative overflow-hidden rounded-xl bg-gray-200 aspect-[16/10]">
            {main.cover_url ? (
              <Image
                src={main.cover_url}
                alt={main.cover_alt ?? main.title}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 1024px) 100vw, 66vw"
                priority
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-brand-orange/80 to-brand-red/80" />
            )}
            {/* Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            {/* Conteúdo */}
            <div className="absolute bottom-0 left-0 right-0 p-5">
              {main.category && (
                <span className="category-badge mb-2 inline-block" style={{ backgroundColor: main.category.color }}>
                  {main.category.name}
                </span>
              )}
              {main.breaking && (
                <span className="inline-block bg-red-600 text-white text-xs font-black uppercase px-2 py-0.5 rounded mr-2">
                  ⚡ Urgente
                </span>
              )}
              <h1 className="text-white text-xl sm:text-2xl font-black leading-tight text-balance mb-2 group-hover:text-brand-gold transition-colors">
                {main.title}
              </h1>
              {main.subtitle && (
                <p className="text-gray-200 text-sm line-clamp-2 mb-2">{main.subtitle}</p>
              )}
              <span className="text-gray-400 text-xs">{formatDate(main.published_at ?? main.created_at)}</span>
            </div>
          </Link>
        </div>

        {/* 4 destaques laterais */}
        <div className="flex flex-col gap-3">
          {secondary.map(article => (
            <Link key={article.id} href={articleUrl(article.slug)} className="group flex gap-3 news-card p-3">
              {article.cover_url && (
                <div className="relative w-24 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                  <Image
                    src={article.cover_url}
                    alt={article.cover_alt ?? article.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    sizes="96px"
                  />
                </div>
              )}
              <div className="flex-1 min-w-0">
                {article.category && (
                  <span className="text-xs font-bold uppercase" style={{ color: article.category.color }}>
                    {article.category.name}
                  </span>
                )}
                <h3 className="text-sm font-bold text-gray-900 leading-snug mt-0.5 line-clamp-3 group-hover:text-brand-orange transition-colors">
                  {article.title}
                </h3>
                <span className="text-xs text-gray-400 mt-1 block">
                  {formatDate(article.published_at ?? article.created_at)}
                </span>
              </div>
            </Link>
          ))}

          {secondary.length === 0 && (
            <div className="flex-1 flex items-center justify-center text-gray-400 text-sm rounded-xl border border-dashed border-gray-200">
              Configure destaques no painel admin
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

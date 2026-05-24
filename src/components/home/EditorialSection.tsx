import Link from 'next/link';
import Image from 'next/image';
import type { Article, Category } from '@/types';
import { formatDate, articleUrl, categoryUrl } from '@/lib/utils';

interface EditorialSectionProps {
  category: Category;
  articles: Article[];
}

export default function EditorialSection({ category, articles }: EditorialSectionProps) {
  if (!articles.length) return null;
  const [main, ...rest] = articles;

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="section-title" style={{ borderColor: category.color }}>
          {category.name}
        </h2>
        <Link
          href={categoryUrl(category.slug)}
          className="text-xs font-medium hover:underline"
          style={{ color: category.color }}
        >
          Ver tudo →
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Matéria principal da seção */}
        <Link href={articleUrl(main.slug)} className="group sm:col-span-2 news-card overflow-hidden">
          <div className="relative aspect-video bg-gray-100">
            {main.cover_url ? (
              <Image
                src={main.cover_url}
                alt={main.cover_alt ?? main.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                sizes="(max-width: 640px) 100vw, 50vw"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-200">
                <span className="text-gray-400 text-4xl">📰</span>
              </div>
            )}
          </div>
          <div className="p-4">
            <span className="category-badge mb-2" style={{ backgroundColor: category.color }}>
              {category.name}
            </span>
            <h3 className="font-bold text-gray-900 leading-snug mb-1 line-clamp-2 group-hover:text-brand-orange transition-colors">
              {main.title}
            </h3>
            {main.subtitle && (
              <p className="text-sm text-gray-500 line-clamp-2 mb-2">{main.subtitle}</p>
            )}
            <span className="text-xs text-gray-400">{formatDate(main.published_at ?? main.created_at)}</span>
          </div>
        </Link>

        {/* Matérias secundárias */}
        <div className="sm:col-span-2 flex flex-col gap-3">
          {rest.map(a => (
            <Link key={a.id} href={articleUrl(a.slug)} className="group flex gap-3 news-card p-3">
              {a.cover_url && (
                <div className="relative w-20 h-16 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                  <Image
                    src={a.cover_url}
                    alt={a.cover_alt ?? a.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    sizes="80px"
                  />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold text-gray-800 leading-snug line-clamp-2 group-hover:text-brand-orange transition-colors">
                  {a.title}
                </h4>
                <span className="text-xs text-gray-400 mt-1 block">
                  {formatDate(a.published_at ?? a.created_at)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

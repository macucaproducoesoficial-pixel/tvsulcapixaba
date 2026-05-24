import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { searchArticles } from '@/lib/queries/articles';
import { getActiveCategories, getSiteSettings } from '@/lib/queries/site';
import { formatDate, articleUrl } from '@/lib/utils';

interface Props { searchParams: { q?: string } }

export const metadata: Metadata = { title: 'Busca — TV Sul Capixaba' };

export default async function BuscaPage({ searchParams }: Props) {
  const q = searchParams.q?.trim() ?? '';
  const [categories, settings] = await Promise.all([getActiveCategories(), getSiteSettings()]);
  const articles = q.length >= 2 ? await searchArticles(q) : [];

  return (
    <>
      <Header categories={categories} settings={settings} />
      <main className="max-w-screen-xl mx-auto px-4 py-6">
        <h1 className="text-2xl font-black text-gray-900 mb-6">
          {q ? `Resultados para "${q}"` : 'Buscar notícias'}
        </h1>

        {/* Caixa de busca grande */}
        <form method="GET" className="mb-8">
          <div className="flex gap-3">
            <input name="q" type="search" defaultValue={q} autoFocus
              placeholder="Digite para buscar notícias..."
              className="admin-input flex-1 text-base py-3 rounded-xl" />
            <button type="submit" className="btn-primary px-6 rounded-xl">Buscar</button>
          </div>
        </form>

        {q && (
          <p className="text-sm text-gray-500 mb-4">
            {articles.length} resultado{articles.length !== 1 ? 's' : ''} encontrado{articles.length !== 1 ? 's' : ''}
          </p>
        )}

        {articles.length > 0 ? (
          <div className="space-y-4">
            {articles.map(a => (
              <Link key={a.id} href={articleUrl(a.slug)} className="group flex gap-4 news-card p-4">
                {a.cover_url && (
                  <div className="relative w-32 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                    <Image src={a.cover_url} alt={a.title} fill className="object-cover group-hover:scale-105 transition-transform duration-300" sizes="128px" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  {a.category && <span className="text-xs font-bold" style={{ color: a.category.color }}>{a.category.name}</span>}
                  <h2 className="font-bold text-gray-900 leading-snug mt-0.5 group-hover:text-brand-orange transition-colors line-clamp-2">{a.title}</h2>
                  {a.subtitle && <p className="text-sm text-gray-500 line-clamp-2 mt-1">{a.subtitle}</p>}
                  <span className="text-xs text-gray-400 mt-2 block">{formatDate(a.published_at ?? a.created_at)}</span>
                </div>
              </Link>
            ))}
          </div>
        ) : q.length >= 2 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-4">🔍</p>
            <p className="text-lg font-medium mb-2">Nenhum resultado para "{q}"</p>
            <p className="text-sm">Tente usar palavras-chave diferentes ou mais genéricas.</p>
          </div>
        ) : null}
      </main>
      <Footer categories={categories} settings={settings} />
    </>
  );
}

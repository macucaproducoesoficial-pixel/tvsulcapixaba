import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { getArticlesByCategory } from '@/lib/queries/articles';
import { getCategoryBySlug, getActiveCategories, getSiteSettings } from '@/lib/queries/site';
import { formatDate, articleUrl } from '@/lib/utils';

interface Props { params: { slug: string }; searchParams: { page?: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const cat = await getCategoryBySlug(params.slug);
  if (!cat) return { title: 'Categoria não encontrada' };
  return { title: `${cat.name} — TV Sul Capixaba`, description: cat.description ?? `Notícias de ${cat.name} no portal TV Sul Capixaba` };
}

export const revalidate = 120;

export default async function CategoryPage({ params, searchParams }: Props) {
  const page = parseInt(searchParams.page ?? '1');
  const [cat, categories, settings] = await Promise.all([
    getCategoryBySlug(params.slug),
    getActiveCategories(),
    getSiteSettings(),
  ]);
  if (!cat) notFound();

  const { data: articles, count, total_pages } = await getArticlesByCategory(params.slug, page, 12);

  return (
    <>
      <Header categories={categories} settings={settings} />
      <main className="max-w-screen-xl mx-auto px-4 py-6">
        {/* Header da categoria */}
        <div className="mb-6 pb-4 border-b-4 flex items-center gap-3" style={{ borderColor: cat.color }}>
          <div className="w-4 h-8 rounded" style={{ backgroundColor: cat.color }} />
          <div>
            <h1 className="text-2xl font-black text-gray-900">{cat.name}</h1>
            {cat.description && <p className="text-gray-500 text-sm">{cat.description}</p>}
            <p className="text-xs text-gray-400 mt-0.5">{count} matéria{count !== 1 ? 's' : ''} publicada{count !== 1 ? 's' : ''}</p>
          </div>
        </div>

        {/* Grid de artigos */}
        {articles.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {articles.map(a => (
              <Link key={a.id} href={articleUrl(a.slug)} className="group news-card block">
                <div className="relative aspect-video bg-gray-100">
                  {a.cover_url ? (
                    <Image src={a.cover_url} alt={a.cover_alt ?? a.title} fill className="object-cover group-hover:scale-105 transition-transform duration-300" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-200 text-4xl">📰</div>
                  )}
                </div>
                <div className="p-4">
                  <h2 className="font-bold text-gray-900 leading-snug line-clamp-3 group-hover:text-brand-orange transition-colors mb-2">{a.title}</h2>
                  {a.subtitle && <p className="text-sm text-gray-500 line-clamp-2 mb-2">{a.subtitle}</p>}
                  <span className="text-xs text-gray-400">{formatDate(a.published_at ?? a.created_at)}</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-4">📰</p>
            <p>Nenhuma matéria publicada nesta categoria ainda.</p>
          </div>
        )}

        {/* Paginação */}
        {total_pages > 1 && (
          <div className="flex justify-center gap-3">
            {page > 1 && (
              <Link href={`?page=${page - 1}`} className="btn-secondary">← Anterior</Link>
            )}
            <span className="flex items-center text-sm text-gray-500">Página {page} de {total_pages}</span>
            {page < total_pages && (
              <Link href={`?page=${page + 1}`} className="btn-primary">Próxima →</Link>
            )}
          </div>
        )}
      </main>
      <Footer categories={categories} settings={settings} />
    </>
  );
}

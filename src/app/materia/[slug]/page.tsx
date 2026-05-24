import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { getArticleBySlug, getRelatedArticles } from '@/lib/queries/articles';
import { getActiveCategories, getSiteSettings, getBannersByPosition } from '@/lib/queries/site';
import { formatDate, readingTime, categoryUrl, articleUrl, siteUrl, stripHtml } from '@/lib/utils';
import BannerDisplay from '@/components/ads/BannerDisplay';
import EditorialSection from '@/components/home/EditorialSection';

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await getArticleBySlug(params.slug);
  if (!article) return { title: 'Matéria não encontrada' };
  const seoTitle = article.seo_title ?? article.title;
  const seoDesc  = article.seo_description ?? (article.subtitle ?? stripHtml(article.content ?? '').substring(0, 160));
  const ogImg    = article.og_image_url ?? article.cover_url;
  return {
    title: seoTitle,
    description: seoDesc,
    openGraph: {
      title: seoTitle,
      description: seoDesc,
      type: 'article',
      publishedTime: article.published_at ?? undefined,
      authors: article.author ? [article.author.full_name] : undefined,
      images: ogImg ? [{ url: ogImg, width: 1200, height: 630, alt: seoTitle }] : undefined,
    },
    twitter: { card: 'summary_large_image', title: seoTitle, description: seoDesc, images: ogImg ? [ogImg] : undefined },
    alternates: { canonical: siteUrl(articleUrl(article.slug)) },
  };
}

export const revalidate = 300;

export default async function ArticlePage({ params }: Props) {
  const [article, categories, settings, articleBannerTop, articleBannerBottom] = await Promise.all([
    getArticleBySlug(params.slug),
    getActiveCategories(),
    getSiteSettings(),
    getBannersByPosition('article-top'),
    getBannersByPosition('article-bottom'),
  ]);

  if (!article) notFound();

  const related = article.category_id
    ? await getRelatedArticles(article.category_id, article.id, 4)
    : [];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: article.title,
    description: article.subtitle ?? '',
    image: article.cover_url ? [article.cover_url] : [],
    datePublished: article.published_at,
    dateModified: article.updated_at,
    author: article.author ? [{ '@type': 'Person', name: article.author.full_name }] : [],
    publisher: {
      '@type': 'Organization',
      name: 'TV Sul Capixaba',
      logo: { '@type': 'ImageObject', url: `${siteUrl()}/logo/logoTVSulCapixaba.png` },
    },
    url: siteUrl(articleUrl(article.slug)),
  };

  const rt = readingTime(article.content ?? '');

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header categories={categories} settings={settings} />

      {articleBannerTop.length > 0 && (
        <div className="max-w-screen-xl mx-auto px-4 pt-4">
          <BannerDisplay banners={articleBannerTop} />
        </div>
      )}

      <main className="max-w-screen-xl mx-auto px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Artigo */}
          <article className="flex-1 min-w-0 max-w-3xl">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-xs text-gray-400 mb-4" aria-label="Breadcrumb">
              <Link href="/" className="hover:text-brand-orange">Início</Link>
              <span>/</span>
              {article.category && (
                <>
                  <Link href={categoryUrl(article.category.slug)} className="hover:text-brand-orange">
                    {article.category.name}
                  </Link>
                  <span>/</span>
                </>
              )}
              <span className="truncate text-gray-600">{article.title}</span>
            </nav>

            {/* Categoria */}
            {article.category && (
              <Link href={categoryUrl(article.category.slug)}>
                <span className="category-badge" style={{ backgroundColor: article.category.color }}>
                  {article.category.name}
                </span>
              </Link>
            )}

            {/* Título */}
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-gray-900 leading-tight mt-3 mb-3 text-balance">
              {article.title}
            </h1>

            {/* Subtítulo */}
            {article.subtitle && (
              <p className="text-lg text-gray-600 font-serif leading-relaxed mb-4">
                {article.subtitle}
              </p>
            )}

            {/* Meta */}
            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500 pb-4 mb-6 border-b border-gray-200">
              {article.author && (
                <span className="font-medium text-gray-700">Por {article.author.full_name}</span>
              )}
              <span>•</span>
              <time dateTime={article.published_at ?? ''}>
                {formatDate(article.published_at ?? article.created_at)}
              </time>
              {rt > 0 && (
                <>
                  <span>•</span>
                  <span>{rt} min de leitura</span>
                </>
              )}
            </div>

            {/* Imagem de capa */}
            {article.cover_url && (
              <figure className="mb-6">
                <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-100">
                  <Image
                    src={article.cover_url}
                    alt={article.cover_alt ?? article.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 720px"
                    priority
                  />
                </div>
                {article.cover_alt && (
                  <figcaption className="text-xs text-gray-400 text-center mt-2 italic">
                    {article.cover_alt}
                  </figcaption>
                )}
              </figure>
            )}

            {/* Conteúdo */}
            {article.content && (
              <div
                className="article-content"
                dangerouslySetInnerHTML={{ __html: article.content }}
              />
            )}

            {/* Tags */}
            {article.tags && article.tags.length > 0 && (
              <div className="mt-8 pt-4 border-t border-gray-200">
                <div className="flex flex-wrap gap-2">
                  {article.tags.map(tag => (
                    <span key={tag.id} className="bg-gray-100 text-gray-600 text-xs px-3 py-1 rounded-full">
                      #{tag.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Compartilhar */}
            <div className="mt-6 pt-4 border-t border-gray-200">
              <p className="text-sm font-medium text-gray-600 mb-3">Compartilhar:</p>
              <div className="flex gap-2">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(article.title + ' ' + siteUrl(articleUrl(article.slug)))}`}
                  target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-green-500 text-white text-sm px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
                >
                  WhatsApp
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(siteUrl(articleUrl(article.slug)))}`}
                  target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-blue-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Facebook
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${encodeURIComponent(siteUrl(articleUrl(article.slug)))}`}
                  target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-sky-500 text-white text-sm px-4 py-2 rounded-lg hover:bg-sky-600 transition-colors"
                >
                  Twitter/X
                </a>
              </div>
            </div>
          </article>

          {/* Sidebar */}
          <aside className="w-full lg:w-72 flex-shrink-0 space-y-6">
            <div className="bg-white rounded-xl border border-portal-border p-4">
              <h3 className="section-title text-sm mb-3">Últimas Notícias</h3>
              <p className="text-sm text-gray-400">Carregando...</p>
            </div>
          </aside>
        </div>

        {/* Banner fim de artigo */}
        {articleBannerBottom.length > 0 && (
          <div className="mt-8">
            <BannerDisplay banners={articleBannerBottom} />
          </div>
        )}

        {/* Matérias relacionadas */}
        {related.length > 0 && article.category && (
          <div className="mt-10">
            <EditorialSection
              category={article.category}
              articles={related}
            />
          </div>
        )}
      </main>

      <Footer categories={categories} settings={settings} />
    </>
  );
}

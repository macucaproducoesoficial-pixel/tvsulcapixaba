import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { getObservatoryBySlug, getActiveObservatories, getActiveCategories, getSiteSettings } from '@/lib/queries/site';
import { formatDate } from '@/lib/utils';
import type { ObservatoryItem } from '@/types';

interface Props { params: { slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const obs = await getObservatoryBySlug(params.slug);
  if (!obs) return { title: 'Observatório não encontrado' };
  return {
    title: obs.seo_title ?? `${obs.title} — TV Sul Capixaba`,
    description: obs.seo_description ?? obs.description ?? `Acompanhe o ${obs.title} do portal TV Sul Capixaba`,
  };
}

export const revalidate = 120;

export default async function ObservatorioPage({ params }: Props) {
  const [obsData, allObs, categories, settings] = await Promise.all([
    getObservatoryBySlug(params.slug),
    getActiveObservatories(),
    getActiveCategories(),
    getSiteSettings(),
  ]);
  if (!obsData) notFound();

  const { items = [], ...obs } = obsData;
  const featured = items.filter((i: ObservatoryItem) => i.featured);
  const regular  = items.filter((i: ObservatoryItem) => !i.featured);

  const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

  return (
    <>
      <Header categories={categories} settings={settings} />
      <main className="max-w-screen-xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="rounded-2xl overflow-hidden mb-6 p-6 text-white" style={{ backgroundColor: obs.color }}>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-3xl">
              📊
            </div>
            <div>
              <h1 className="text-2xl font-black">{obs.title}</h1>
              {obs.description && <p className="text-white/80 mt-1 text-sm">{obs.description}</p>}
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Conteúdo */}
          <div className="flex-1 min-w-0">
            {featured.length > 0 && (
              <div className="mb-6">
                <h2 className="section-title" style={{ borderColor: obs.color }}>Destaques</h2>
                <div className="grid gap-4">
                  {featured.map((item: ObservatoryItem) => (
                    <div key={item.id} className="bg-white rounded-xl border-l-4 p-4" style={{ borderLeftColor: obs.color }}>
                      <h3 className="font-bold text-gray-900">{item.title}</h3>
                      {item.content && <p className="text-sm text-gray-600 mt-2 leading-relaxed">{item.content}</p>}
                      {item.source_name && (
                        <div className="mt-3 flex items-center gap-2 text-xs text-gray-400">
                          <span>Fonte:</span>
                          {item.source_url
                            ? <a href={item.source_url} target="_blank" rel="noopener noreferrer" className="text-brand-orange hover:underline">{item.source_name}</a>
                            : <span>{item.source_name}</span>
                          }
                          <span>•</span>
                          <span>{formatDate(item.published_at)}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {regular.length > 0 && (
              <div>
                <h2 className="section-title" style={{ borderColor: obs.color }}>Todos os itens</h2>
                <div className="space-y-3">
                  {regular.map((item: ObservatoryItem) => (
                    <div key={item.id} className="bg-white rounded-xl border border-gray-200 p-4">
                      <h3 className="font-semibold text-gray-900 text-sm">{item.title}</h3>
                      {item.content && <p className="text-sm text-gray-500 mt-1 line-clamp-3">{item.content}</p>}
                      <div className="mt-2 flex items-center gap-3 text-xs text-gray-400">
                        <span>{formatDate(item.published_at)}</span>
                        {item.source_name && item.source_url && (
                          <a href={item.source_url} target="_blank" rel="noopener noreferrer" className="text-brand-orange hover:underline">
                            → {item.source_name}
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {items.length === 0 && (
              <div className="text-center py-16 text-gray-400">
                <p className="text-4xl mb-4">📊</p>
                <p>Nenhum dado publicado ainda neste observatório.</p>
              </div>
            )}
          </div>

          {/* Sidebar: outros observatórios */}
          <aside className="w-full lg:w-64 flex-shrink-0">
            <h3 className="section-title text-sm mb-3">Outros Observatórios</h3>
            <div className="space-y-2">
              {allObs.filter(o => o.slug !== params.slug).map(o => (
                <Link key={o.id} href={`${BASE}/observatorios/${o.slug}`}
                  className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-200 hover:border-brand-orange transition-colors group">
                  <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: o.color }} />
                  <span className="text-sm font-medium text-gray-700 group-hover:text-brand-orange transition-colors">{o.title}</span>
                </Link>
              ))}
            </div>
          </aside>
        </div>
      </main>
      <Footer categories={categories} settings={settings} />
    </>
  );
}

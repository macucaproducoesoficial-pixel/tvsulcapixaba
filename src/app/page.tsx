import type { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import HeroSection from '@/components/home/HeroSection';
import NewsTicker from '@/components/home/NewsTicker';
import LivePlayerWidget from '@/components/home/LivePlayerWidget';
import EditorialSection from '@/components/home/EditorialSection';
import BannerDisplay from '@/components/ads/BannerDisplay';
import { getHeroArticles, getLatestArticles, getLatestByCategory, getBreakingNews } from '@/lib/queries/articles';
import { getSiteSettings, getActiveCategories, getAllActiveBanners, getLivePlayer } from '@/lib/queries/site';

export const revalidate = 60; // ISR: revalida a cada 60s

export const metadata: Metadata = {
  title: 'TV Sul Capixaba — Portal de Notícias do Sul do Espírito Santo',
  description: 'Notícias de Marataízes, Itapemirim, Presidente Kennedy, Piúma, Anchieta, Cachoeiro e toda região sul capixaba.',
  openGraph: {
    title: 'TV Sul Capixaba',
    description: 'Portal de notícias regionais do Sul do Espírito Santo.',
    type: 'website',
  },
};

// Editorias exibidas na home (ordem dos blocos)
const HOME_CATEGORIES = [
  'marataizes',
  'itapemirim',
  'presidente-kennedy',
  'piuma',
  'anchieta',
  'cachoeiro',
  'sul-capixaba',
  'politica',
  'policia',
  'saude',
  'turismo',
  'cultura',
  'economia',
];

export default async function HomePage() {
  // Busca paralela de todos os dados
  const [
    heroArticles,
    latestArticles,
    breakingNews,
    categories,
    settings,
    banners,
    livePlayer,
  ] = await Promise.all([
    getHeroArticles(),
    getLatestArticles(20),
    getBreakingNews(),
    getActiveCategories(),
    getSiteSettings(),
    getAllActiveBanners(),
    getLivePlayer(),
  ]);

  // Monta mapa de artigos por categoria para os blocos editoriais
  const categoryArticlesMap: Record<string, Awaited<ReturnType<typeof getLatestByCategory>>> = {};
  await Promise.all(
    HOME_CATEGORIES.map(async (slug) => {
      categoryArticlesMap[slug] = await getLatestByCategory(slug, 4);
    })
  );

  // Clima: busca rápida via weather API
  let weather = null;
  try {
    const apiKey = process.env.NEXT_PUBLIC_WEATHER_API_KEY;
    const lat    = settings?.weather_lat ?? '-21.0489';
    const lon    = settings?.weather_lon ?? '-40.8217';
    const city   = settings?.weather_city ?? 'Marataizes';
    if (apiKey) {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&lang=pt_br&appid=${apiKey}`,
        { next: { revalidate: 600 } }
      );
      if (res.ok) {
        const d = await res.json();
        weather = { temp: Math.round(d.main.temp), icon: d.weather[0].icon, city };
      }
    }
  } catch { /* clima não crítico */ }

  const tickerArticles = breakingNews.length ? breakingNews : latestArticles.slice(0, 10);

  return (
    <>
      <Header categories={categories} settings={settings} weather={weather} />

      {/* Banner topo */}
      {banners['header-top']?.length > 0 && (
        <div className="max-w-screen-xl mx-auto px-4 pt-3">
          <BannerDisplay banners={banners['header-top']} />
        </div>
      )}

      {/* Ticker de últimas */}
      <NewsTicker articles={tickerArticles} />

      {/* Player AO VIVO */}
      <LivePlayerWidget player={livePlayer} />

      <main className="max-w-screen-xl mx-auto px-4">
        {/* Hero — manchete + 4 destaques */}
        <HeroSection articles={heroArticles} />

        {/* Banner home-mid */}
        {banners['home-mid']?.length > 0 && (
          <div className="mb-8">
            <BannerDisplay banners={banners['home-mid']} />
          </div>
        )}

        {/* Grid com sidebar */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Conteúdo principal */}
          <div className="flex-1 min-w-0">
            {HOME_CATEGORIES.map(slug => {
              const cat = categories.find(c => c.slug === slug);
              const arts = categoryArticlesMap[slug] ?? [];
              if (!cat || !arts.length) return null;
              return <EditorialSection key={slug} category={cat} articles={arts} />;
            })}
          </div>

          {/* Sidebar */}
          <aside className="w-full lg:w-72 flex-shrink-0 space-y-6">
            {/* Banner sidebar */}
            {banners['sidebar-top']?.length > 0 && (
              <BannerDisplay banners={banners['sidebar-top']} />
            )}

            {/* Mais lidas */}
            <div className="bg-white rounded-xl border border-portal-border p-4">
              <h3 className="section-title text-base mb-4">Mais Lidas</h3>
              <div className="space-y-3">
                {latestArticles.slice(0, 5).map((a, i) => (
                  <a key={a.id} href={`/materia/${a.slug}`} className="flex gap-3 group">
                    <span className="text-3xl font-black text-gray-100 leading-none w-8 flex-shrink-0">
                      {i + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-gray-800 leading-snug line-clamp-2 group-hover:text-brand-orange transition-colors">
                        {a.title}
                      </p>
                      {a.category && (
                        <span className="text-xs font-medium mt-0.5 block" style={{ color: a.category.color }}>
                          {a.category.name}
                        </span>
                      )}
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* Banner sidebar mid */}
            {banners['sidebar-mid']?.length > 0 && (
              <BannerDisplay banners={banners['sidebar-mid']} />
            )}

            {/* Observatórios */}
            <div className="bg-white rounded-xl border border-portal-border p-4">
              <h3 className="section-title text-base mb-4">Observatórios</h3>
              <div className="space-y-2">
                {[
                  { label: '🏥 Observatório da Saúde', slug: 'saude', color: '#EF4444' },
                  { label: '🏙 Observatório da Cidade', slug: 'cidade', color: '#3B82F6' },
                  { label: '🚌 Observatório do Transporte', slug: 'transporte', color: '#8B5CF6' },
                ].map(o => (
                  <a
                    key={o.slug}
                    href={`/observatorios/${o.slug}`}
                    className="flex items-center gap-2 p-2.5 rounded-lg hover:bg-gray-50 transition-colors border border-gray-100"
                  >
                    <span className="text-sm font-medium text-gray-800">{o.label}</span>
                  </a>
                ))}
              </div>
            </div>

            {/* Banner sidebar bottom */}
            {banners['sidebar-bottom']?.length > 0 && (
              <BannerDisplay banners={banners['sidebar-bottom']} />
            )}
          </aside>
        </div>
      </main>

      <Footer categories={categories} settings={settings} />
    </>
  );
}

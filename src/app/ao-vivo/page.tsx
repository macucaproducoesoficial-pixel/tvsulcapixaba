import type { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { getActiveCategories, getSiteSettings, getLivePlayer } from '@/lib/queries/site';
import { getEmbedUrl } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'TV Ao Vivo — TV Marataízes',
  description: 'Assista à TV Marataízes ao vivo. Transmissão 24h do Sul do Espírito Santo.',
};

export const revalidate = 60;

export default async function AoVivoPage() {
  const [categories, settings, player] = await Promise.all([
    getActiveCategories(),
    getSiteSettings(),
    getLivePlayer(),
  ]);

  const streamUrl  = player?.stream_url  ?? process.env.NEXT_PUBLIC_DEFAULT_LIVE_URL ?? 'https://player.castr.com/live_809e4d1087af11f092f8f727f1f0bfd4';
  const streamType = player?.stream_type ?? 'castr';
  const isLive     = player?.is_live     ?? true;
  const title      = player?.title       ?? 'TV Marataízes Ao Vivo';
  const subtitle   = player?.subtitle    ?? 'AO VIVO AGORA • TV MARATAÍZES';
  const embedUrl   = getEmbedUrl(streamUrl, streamType);

  const schedule: { day: string; items: { time: string; program: string }[] }[] = [
    { day: 'Seg — Sex', items: [
      { time: '06:00', program: 'Bom Dia Sul Capixaba' },
      { time: '12:00', program: 'Jornal do Meio-Dia' },
      { time: '18:00', program: 'Jornal da Tarde' },
      { time: '20:00', program: 'Programa de Variedades' },
    ]},
    { day: 'Sábado', items: [
      { time: '08:00', program: 'Especial de fim de semana' },
      { time: '14:00', program: 'Esportes ao Vivo' },
    ]},
  ];

  return (
    <>
      <Header categories={categories} settings={settings} />
      <main>
        {/* Player principal */}
        <div className="bg-brand-dark text-white py-6">
          <div className="max-w-screen-xl mx-auto px-4">
            <div className="flex items-center gap-3 mb-4">
              {isLive ? (
                <span className="live-badge"><span className="live-dot" />AO VIVO</span>
              ) : (
                <span className="inline-flex items-center gap-1.5 bg-gray-600 text-white text-xs font-bold uppercase px-2.5 py-1 rounded">OFFLINE</span>
              )}
              <div>
                <h1 className="text-2xl font-black">{title}</h1>
                <p className="text-brand-orange text-sm">{subtitle}</p>
              </div>
            </div>
            {isLive ? (
              <div className="player-wrapper rounded-xl overflow-hidden bg-black max-w-4xl mx-auto">
                <iframe
                  src={embedUrl}
                  title={title}
                  allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="aspect-video max-w-4xl mx-auto rounded-xl bg-gray-800 flex items-center justify-center">
                <div className="text-center max-w-md px-4">
                  <div className="text-7xl mb-4">📺</div>
                  <h2 className="text-2xl font-bold mb-2">Transmissão Offline</h2>
                  <p className="text-gray-400">{player?.fallback_message ?? 'A transmissão está offline no momento.'}</p>
                  {player?.fallback_youtube_channel && (
                    <a href={player.fallback_youtube_channel} target="_blank" rel="noopener noreferrer"
                      className="mt-4 inline-block bg-red-600 text-white px-6 py-2.5 rounded-lg font-bold hover:bg-red-700 transition-colors">
                      Ver no YouTube →
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Programação */}
        <div className="max-w-screen-xl mx-auto px-4 py-8">
          <h2 className="section-title text-xl mb-6">Grade de Programação</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {schedule.map(day => (
              <div key={day.day} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="bg-brand-dark text-white px-4 py-3">
                  <h3 className="font-bold">{day.day}</h3>
                </div>
                <div className="divide-y divide-gray-50">
                  {day.items.map(item => (
                    <div key={item.time} className="flex items-center gap-4 px-4 py-3">
                      <span className="text-brand-orange font-mono font-bold text-sm w-14 flex-shrink-0">{item.time}</span>
                      <span className="text-gray-800 text-sm">{item.program}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-400 text-center mt-6">Programação sujeita a alterações. Acompanhe nossas redes sociais.</p>
        </div>
      </main>
      <Footer categories={categories} settings={settings} />
    </>
  );
}

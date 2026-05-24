'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import { Search, Star, X, ArrowUp, ArrowDown } from 'lucide-react';
import Image from 'next/image';
import type { Article } from '@/types';

type HeroSlot = { position: number; label: string; desc: string };

const HERO_SLOTS: HeroSlot[] = [
  { position: 0, label: 'Manchete Principal', desc: 'Ocupa a posição principal grande à esquerda' },
  { position: 1, label: 'Destaque Lateral 1', desc: 'Primeiro card da coluna lateral direita' },
  { position: 2, label: 'Destaque Lateral 2', desc: 'Segundo card da coluna lateral direita' },
  { position: 3, label: 'Destaque Lateral 3', desc: 'Terceiro card da coluna lateral direita' },
  { position: 4, label: 'Destaque Lateral 4', desc: 'Quarto card da coluna lateral direita' },
];

export default function AdminDestaquesPage() {
  const [heroArticles, setHeroArticles] = useState<(Article | null)[]>(Array(5).fill(null));
  const [searchQ,      setSearchQ]      = useState('');
  const [results,      setResults]      = useState<Article[]>([]);
  const [searching,    setSearching]    = useState(false);
  const [selecting,    setSelecting]    = useState<number | null>(null);
  const [loading,      setLoading]      = useState(true);

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from('articles')
        .select('id, title, slug, cover_url, category:categories(id,name,slug,color), published_at, hero_position')
        .not('hero_position', 'is', null)
        .eq('status', 'published')
        .order('hero_position', { ascending: true })
        .limit(5);
      if (data) {
        const slots: (Article | null)[] = Array(5).fill(null);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ;(data as any[]).forEach((a: any) => {
          if (a.hero_position !== null && a.hero_position >= 0 && a.hero_position <= 4) {
            slots[a.hero_position] = a as unknown as Article;
          }
        });
        setHeroArticles(slots);
      }
      setLoading(false);
    })();
  }, []);

  async function handleSearch(q: string) {
    setSearchQ(q);
    if (q.length < 2) { setResults([]); return; }
    setSearching(true);
    const supabase = createClient();
    const { data } = await supabase
      .from('articles')
      .select('id, title, slug, cover_url, category:categories(id,name,slug,color), published_at, hero_position')
      .eq('status', 'published')
      .ilike('title', `%${q}%`)
      .limit(8);
    setResults((data ?? []) as unknown as Article[]);
    setSearching(false);
  }

  async function setHero(position: number, article: Article) {
    const supabase = createClient();
    // Remove do slot anterior se estava em outro slot
    const prev = heroArticles.find(a => a?.id === article.id);
    if (prev !== undefined) {
      const prevIdx = heroArticles.indexOf(prev);
      if (prevIdx !== -1 && prevIdx !== position) {
        await supabase.from('articles').update({ hero_position: null }).eq('id', article.id);
      }
    }
    // Remove quem já estava nesse slot
    const current = heroArticles[position];
    if (current && current.id !== article.id) {
      await supabase.from('articles').update({ hero_position: null }).eq('id', current.id);
    }
    // Define o novo artigo no slot
    await supabase.from('articles').update({ hero_position: position, featured: true }).eq('id', article.id);
    const updated = [...heroArticles];
    updated[position] = { ...article, hero_position: position };
    setHeroArticles(updated);
    setSelecting(null);
    setResults([]);
    setSearchQ('');
    toast.success(`"${article.title.substring(0, 40)}..." definido no slot ${position + 1}!`);
  }

  async function removeHero(position: number) {
    const article = heroArticles[position];
    if (!article) return;
    const supabase = createClient();
    await supabase.from('articles').update({ hero_position: null, featured: false }).eq('id', article.id);
    const updated = [...heroArticles];
    updated[position] = null;
    setHeroArticles(updated);
    toast.success('Destaque removido.');
  }

  if (loading) return (
    <div className="p-8 flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-brand-orange border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><Star className="text-brand-gold" /> Destaques da Home</h1>
        <p className="text-gray-500 text-sm mt-0.5">Configure a manchete principal e os 4 destaques laterais da home page</p>
      </div>

      {/* Preview do layout */}
      <div className="bg-gray-100 rounded-xl p-4 mb-6 text-xs text-gray-500 font-medium text-center">
        Layout da Home: [Manchete grande] + [4 destaques laterais]
      </div>

      <div className="space-y-4">
        {HERO_SLOTS.map(slot => {
          const article = heroArticles[slot.position];
          const isSelecting = selecting === slot.position;
          return (
            <div key={slot.position} className={`bg-white rounded-xl border-2 p-4 transition-colors ${isSelecting ? 'border-brand-orange' : 'border-gray-200'}`}>
              <div className="flex items-start gap-4">
                {/* Badge de posição */}
                <div className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg ${slot.position === 0 ? 'bg-brand-orange text-white' : 'bg-gray-100 text-gray-500'}`}>
                  {slot.position === 0 ? '★' : slot.position}
                </div>

                {/* Info do slot */}
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{slot.label}</p>
                      <p className="text-xs text-gray-400">{slot.desc}</p>
                    </div>
                    <div className="flex gap-2">
                      {article && (
                        <button onClick={() => removeHero(slot.position)} className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1 px-2 py-1 rounded hover:bg-red-50">
                          <X size={12} /> Remover
                        </button>
                      )}
                      <button onClick={() => { setSelecting(isSelecting ? null : slot.position); setSearchQ(''); setResults([]); }}
                        className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${isSelecting ? 'bg-brand-orange text-white border-brand-orange' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                        {isSelecting ? 'Fechar busca' : article ? 'Trocar' : '+ Selecionar matéria'}
                      </button>
                    </div>
                  </div>

                  {/* Matéria atual */}
                  {article && !isSelecting && (
                    <div className="flex items-center gap-3 bg-gray-50 rounded-lg p-3">
                      {article.cover_url && (
                        <div className="relative w-20 h-14 flex-shrink-0 rounded overflow-hidden bg-gray-200">
                          <Image src={article.cover_url} alt={article.title} fill className="object-cover" sizes="80px" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        {article.category && (
                          <span className="text-xs font-bold" style={{ color: (article.category as { color: string }).color }}>
                            {(article.category as { name: string }).name}
                          </span>
                        )}
                        <p className="text-sm font-semibold text-gray-800 line-clamp-2">{article.title}</p>
                      </div>
                    </div>
                  )}

                  {/* Busca de matérias */}
                  {isSelecting && (
                    <div className="mt-2">
                      <div className="relative mb-2">
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          autoFocus
                          type="text"
                          value={searchQ}
                          onChange={e => handleSearch(e.target.value)}
                          placeholder="Buscar matéria publicada..."
                          className="admin-input pl-8 text-sm"
                        />
                      </div>
                      {searching && <p className="text-xs text-gray-400 py-2">Buscando...</p>}
                      {results.length > 0 && (
                        <div className="border border-gray-200 rounded-lg overflow-hidden max-h-64 overflow-y-auto">
                          {results.map(r => (
                            <button key={r.id} onClick={() => setHero(slot.position, r)}
                              className="w-full flex items-center gap-3 p-3 hover:bg-orange-50 text-left border-b border-gray-50 last:border-0 transition-colors">
                              {r.cover_url && (
                                <div className="relative w-14 h-10 flex-shrink-0 rounded overflow-hidden bg-gray-100">
                                  <Image src={r.cover_url} alt={r.title} fill className="object-cover" sizes="56px" />
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-800 line-clamp-1">{r.title}</p>
                                <div className="flex items-center gap-2 mt-0.5">
                                  {r.category && <span className="text-xs" style={{ color: (r.category as { color: string }).color }}>{(r.category as { name: string }).name}</span>}
                                  {r.hero_position !== null && <span className="text-xs text-yellow-600">⭐ Já no slot {(r.hero_position ?? 0) + 1}</span>}
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                      {searchQ.length >= 2 && results.length === 0 && !searching && (
                        <p className="text-xs text-gray-400 py-2 text-center">Nenhuma matéria encontrada.</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-700">
        <strong>Como funciona:</strong> As matérias selecionadas aqui aparecem automaticamente no bloco hero da home page.
        Selecione matérias já publicadas. A manchete (posição 0) é o destaque principal — use a foto e o título mais impactantes.
      </div>
    </div>
  );
}

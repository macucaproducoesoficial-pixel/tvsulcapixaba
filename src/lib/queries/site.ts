import { createClient } from '@/lib/supabase/server';
import type { SiteSettings, Banner, LivePlayer, Category, Observatory } from '@/types';

// ── Site Settings ────────────────────────────────────────────────
export async function getSiteSettings(): Promise<SiteSettings | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('site_settings')
    .select('*')
    .single();
  return data as SiteSettings | null;
}

// ── Banners por posição ──────────────────────────────────────────
export async function getBannersByPosition(positionKey: string): Promise<Banner[]> {
  const supabase = await createClient();
  const now = new Date().toISOString();
  const { data } = await supabase
    .from('banners')
    .select('*, position:banner_positions(*)')
    .eq('position_key', positionKey)
    .eq('active', true)
    .or(`starts_at.is.null,starts_at.lte.${now}`)
    .or(`ends_at.is.null,ends_at.gte.${now}`)
    .order('display_order', { ascending: true });
  return (data as Banner[]) ?? [];
}

// ── Todos os banners ativos (home usa múltiplas posições) ────────
export async function getAllActiveBanners(): Promise<Record<string, Banner[]>> {
  const supabase = await createClient();
  const now = new Date().toISOString();
  const { data } = await supabase
    .from('banners')
    .select('*, position:banner_positions(*)')
    .eq('active', true)
    .or(`starts_at.is.null,starts_at.lte.${now}`)
    .or(`ends_at.is.null,ends_at.gte.${now}`)
    .order('display_order', { ascending: true });
  const grouped: Record<string, Banner[]> = {};
  for (const b of (data as Banner[]) ?? []) {
    if (!grouped[b.position_key]) grouped[b.position_key] = [];
    grouped[b.position_key].push(b);
  }
  return grouped;
}

// ── Live Player ──────────────────────────────────────────────────
export async function getLivePlayer(): Promise<LivePlayer | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('live_players')
    .select('*')
    .order('updated_at', { ascending: false })
    .single();
  return data as LivePlayer | null;
}

// ── Categories (menu + home) ─────────────────────────────────────
export async function getActiveCategories(): Promise<Category[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('categories')
    .select('*')
    .eq('active', true)
    .order('display_order', { ascending: true });
  return (data as Category[]) ?? [];
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('categories')
    .select('*')
    .eq('slug', slug)
    .eq('active', true)
    .single();
  return data as Category | null;
}

// ── Observatories ────────────────────────────────────────────────
export async function getActiveObservatories(): Promise<Observatory[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('observatories')
    .select('*')
    .eq('active', true)
    .order('display_order', { ascending: true });
  return (data as Observatory[]) ?? [];
}

export async function getObservatoryBySlug(slug: string) {
  const supabase = await createClient();
  const { data: obs } = await supabase
    .from('observatories')
    .select('*')
    .eq('slug', slug)
    .eq('active', true)
    .single();
  if (!obs) return null;
  const { data: items } = await supabase
    .from('observatory_items')
    .select('*')
    .eq('observatory_id', obs.id)
    .order('published_at', { ascending: false })
    .limit(20);
  return { ...obs, items: items ?? [] };
}

// ── Admin stats ──────────────────────────────────────────────────
export async function getAdminStats() {
  const supabase = await createClient();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [total, published, drafts, todayCount, views] = await Promise.all([
    supabase.from('articles').select('id', { count: 'exact', head: true }),
    supabase.from('articles').select('id', { count: 'exact', head: true }).eq('status', 'published'),
    supabase.from('articles').select('id', { count: 'exact', head: true }).eq('status', 'draft'),
    supabase.from('articles').select('id', { count: 'exact', head: true })
      .gte('created_at', today.toISOString()),
    supabase.from('articles').select('views').eq('status', 'published'),
  ]);
  const totalViews = (views.data ?? []).reduce((sum, a) => sum + (a.views ?? 0), 0);
  return {
    total_articles: total.count ?? 0,
    published_articles: published.count ?? 0,
    draft_articles: drafts.count ?? 0,
    articles_today: todayCount.count ?? 0,
    total_views: totalViews,
  };
}

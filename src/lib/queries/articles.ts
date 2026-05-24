import { createClient } from '@/lib/supabase/server';
import type { Article, ArticleWithRelations, PaginatedResponse } from '@/types';

const ARTICLE_SELECT = `
  id, title, slug, subtitle, cover_url, cover_alt,
  status, published_at, featured, hero_position, breaking,
  seo_title, seo_description, og_image_url, views,
  created_at, updated_at,
  category:categories(id, name, slug, color),
  author:profiles!articles_author_id_fkey(id, full_name, avatar_url)
`;

const ARTICLE_FULL_SELECT = `
  id, title, slug, subtitle, cover_url, cover_alt,
  status, published_at, featured, hero_position, breaking,
  seo_title, seo_description, og_image_url, views,
  created_at, updated_at, content,
  category:categories(id, name, slug, color),
  author:profiles!articles_author_id_fkey(id, full_name, avatar_url),
  reviewer:profiles!articles_reviewer_id_fkey(id, full_name),
  tags:article_tags(tag:tags(id, name, slug)),
  media(id, url, type, caption, alt_text, display_order)
`;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toArticles(data: any[] | null): Article[] { return (data ?? []) as unknown as Article[]; }
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toArticle(data: any | null): ArticleWithRelations | null { return data ? data as unknown as ArticleWithRelations : null; }

export async function getHeroArticles(): Promise<Article[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('articles').select(ARTICLE_SELECT)
    .eq('status', 'published').not('hero_position', 'is', null)
    .lte('published_at', new Date().toISOString())
    .order('hero_position', { ascending: true }).limit(5);
  return toArticles(data);
}

export async function getLatestByCategory(categorySlug: string, limit = 4): Promise<Article[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('articles').select(ARTICLE_SELECT)
    .eq('status', 'published').eq('categories.slug', categorySlug)
    .lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false }).limit(limit);
  return toArticles(data);
}

export async function getLatestArticles(limit = 20): Promise<Article[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('articles').select(ARTICLE_SELECT)
    .eq('status', 'published').lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false }).limit(limit);
  return toArticles(data);
}

export async function getBreakingNews(): Promise<Article[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('articles').select('id, title, slug, breaking, published_at, created_at, status, updated_at, views, featured, hero_position, seo_title, seo_description, og_image_url, cover_url, cover_alt, subtitle, category:categories(id,name,slug,color)')
    .eq('status', 'published').eq('breaking', true)
    .lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false }).limit(10);
  return toArticles(data);
}

export async function getArticleBySlug(slug: string): Promise<ArticleWithRelations | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('articles').select(ARTICLE_FULL_SELECT)
    .eq('slug', slug).eq('status', 'published').single();
  if (!data) return null;
  const article = toArticle(data);
  if (article && data.tags) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    article.tags = (data.tags as any[]).map((t: any) => t.tag).filter(Boolean);
  }
  return article;
}

export async function getRelatedArticles(categoryId: string, excludeId: string, limit = 4): Promise<Article[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('articles').select(ARTICLE_SELECT)
    .eq('status', 'published').eq('category_id', categoryId).neq('id', excludeId)
    .lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false }).limit(limit);
  return toArticles(data);
}

export async function getArticlesByCategory(slug: string, page = 1, perPage = 12): Promise<PaginatedResponse<Article>> {
  const supabase = await createClient();
  const from = (page - 1) * perPage;
  const { data, count } = await supabase
    .from('articles').select(ARTICLE_SELECT, { count: 'exact' })
    .eq('status', 'published').eq('categories.slug', slug)
    .lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false }).range(from, from + perPage - 1);
  return { data: toArticles(data), count: count ?? 0, page, per_page: perPage, total_pages: Math.ceil((count ?? 0) / perPage) };
}

export async function searchArticles(query: string, limit = 20): Promise<Article[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('articles').select(ARTICLE_SELECT)
    .eq('status', 'published')
    .textSearch('search_vector', query, { type: 'websearch', config: 'portuguese' })
    .lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false }).limit(limit);
  return toArticles(data);
}

export async function getAllArticleSlugs(): Promise<{ slug: string; updated_at: string }[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('articles').select('slug, updated_at')
    .eq('status', 'published').lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false });
  return data ?? [];
}

export async function getAdminArticles(opts: {
  status?: string; category?: string; search?: string; page?: number; perPage?: number;
}): Promise<PaginatedResponse<Article>> {
  const supabase = await createClient();
  const { status, category, search, page = 1, perPage = 20 } = opts;
  const from = (page - 1) * perPage;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let query: any = supabase
    .from('articles').select(ARTICLE_SELECT, { count: 'exact' })
    .order('created_at', { ascending: false }).range(from, from + perPage - 1);
  if (status)   query = query.eq('status', status);
  if (category) query = query.eq('category_id', category);
  if (search)   query = query.ilike('title', `%${search}%`);
  const { data, count } = await query;
  return { data: toArticles(data), count: count ?? 0, page, per_page: perPage, total_pages: Math.ceil((count ?? 0) / perPage) };
}

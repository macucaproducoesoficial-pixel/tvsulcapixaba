import { MetadataRoute } from 'next';
import { getAllArticleSlugs } from '@/lib/queries/articles';
import { getActiveCategories } from '@/lib/queries/site';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://tvmarataizes.digital/tvsulcapixaba';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [slugs, categories] = await Promise.all([getAllArticleSlugs(), getActiveCategories()]);

  const static_pages: MetadataRoute.Sitemap = [
    { url: BASE_URL,                   lastModified: new Date(), changeFrequency: 'always', priority: 1 },
    { url: `${BASE_URL}/ao-vivo`,      lastModified: new Date(), changeFrequency: 'hourly',  priority: 0.9 },
    { url: `${BASE_URL}/busca`,        lastModified: new Date(), changeFrequency: 'daily',   priority: 0.5 },
    { url: `${BASE_URL}/guia-comercial`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.7 },
  ];

  const cat_pages: MetadataRoute.Sitemap = categories.map(c => ({
    url: `${BASE_URL}/categoria/${c.slug}`,
    lastModified: new Date(),
    changeFrequency: 'hourly',
    priority: 0.8,
  }));

  const article_pages: MetadataRoute.Sitemap = slugs.map(s => ({
    url: `${BASE_URL}/materia/${s.slug}`,
    lastModified: new Date(s.updated_at),
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  return [...static_pages, ...cat_pages, ...article_pages];
}

import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { getActiveCategories } from '@/lib/queries/site';
import ArticleEditor from '@/components/admin/ArticleEditor';

export const metadata: Metadata = { title: 'Nova Matéria' };
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export default async function NewArticlePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`${BASE}/admin/login`);
  const categories = await getActiveCategories();
  return <ArticleEditor categories={categories} />;
}

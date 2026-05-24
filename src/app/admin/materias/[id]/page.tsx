import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import { getActiveCategories } from '@/lib/queries/site';
import ArticleEditor from '@/components/admin/ArticleEditor';
import type { Article } from '@/types';

export const metadata: Metadata = { title: 'Editar Matéria' };
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export default async function EditArticlePage({ params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`${BASE}/admin/login`);

  const [{ data: article }, categories] = await Promise.all([
    supabase.from('articles').select('*').eq('id', params.id).single(),
    getActiveCategories(),
  ]);

  if (!article) notFound();
  return <ArticleEditor article={article as Article} categories={categories} />;
}

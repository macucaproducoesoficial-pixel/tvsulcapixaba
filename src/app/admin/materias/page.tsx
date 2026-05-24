import type { Metadata } from 'next';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { getAdminArticles } from '@/lib/queries/articles';
import { getActiveCategories } from '@/lib/queries/site';
import { formatDateTime, articleUrl } from '@/lib/utils';
import { PlusCircle, Edit, Eye, Trash2, Search } from 'lucide-react';
import ArticleActionsClient from '@/components/admin/ArticleActionsClient';

export const metadata: Metadata = { title: 'Matérias' };
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

interface SearchParams { status?: string; category?: string; search?: string; page?: string }

export default async function AdminArticlesPage({ searchParams }: { searchParams: SearchParams }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`${BASE}/admin/login`);

  const page     = parseInt(searchParams.page ?? '1');
  const [{ data: articles, count, total_pages }, categories] = await Promise.all([
    getAdminArticles({
      status: searchParams.status,
      category: searchParams.category,
      search: searchParams.search,
      page,
      perPage: 20,
    }),
    getActiveCategories(),
  ]);

  const statusOpts = [
    { value: '', label: 'Todos os status' },
    { value: 'published', label: 'Publicadas' },
    { value: 'draft',     label: 'Rascunhos' },
    { value: 'scheduled', label: 'Agendadas' },
    { value: 'review',    label: 'Em revisão' },
    { value: 'archived',  label: 'Arquivadas' },
  ];

  const statusStyle: Record<string, string> = {
    published: 'bg-green-100 text-green-700',
    draft:     'bg-gray-100 text-gray-600',
    scheduled: 'bg-blue-100 text-blue-700',
    review:    'bg-yellow-100 text-yellow-700',
    archived:  'bg-red-100 text-red-700',
  };

  const statusLabel: Record<string, string> = {
    published: 'Publicada',
    draft: 'Rascunho',
    scheduled: 'Agendada',
    review: 'Em revisão',
    archived: 'Arquivada',
  };

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Matérias</h1>
          <p className="text-gray-500 text-sm mt-0.5">{count} matéria{count !== 1 ? 's' : ''} no total</p>
        </div>
        <Link href={`${BASE}/admin/materias/nova`} className="btn-primary">
          <PlusCircle size={18} /> Nova Matéria
        </Link>
      </div>

      {/* Filtros */}
      <form method="GET" className="bg-white rounded-xl border border-gray-200 p-4 mb-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            name="search"
            defaultValue={searchParams.search}
            placeholder="Buscar por título..."
            className="admin-input pl-8 text-sm"
          />
        </div>
        <select name="status" defaultValue={searchParams.status ?? ''} className="admin-input w-auto text-sm">
          {statusOpts.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <select name="category" defaultValue={searchParams.category ?? ''} className="admin-input w-auto text-sm">
          <option value="">Todas as categorias</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <button type="submit" className="btn-primary text-sm px-4 py-2">Filtrar</button>
        <Link href={`${BASE}/admin/materias`} className="btn-secondary text-sm px-4 py-2">Limpar</Link>
      </form>

      {/* Tabela */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Título</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Categoria</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Atualizado</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {articles.map(a => (
                <tr key={a.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <Link href={`${BASE}/admin/materias/${a.id}`} className="font-medium text-gray-900 hover:text-brand-orange line-clamp-2 block max-w-xs">
                      {a.title}
                    </Link>
                    {a.breaking && <span className="text-xs text-red-500 font-medium">⚡ Urgente</span>}
                    {a.featured && <span className="text-xs text-yellow-600 font-medium ml-2">⭐ Destaque</span>}
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    {a.category ? (
                      <span className="text-xs font-medium px-2 py-0.5 rounded text-white" style={{ backgroundColor: a.category.color }}>
                        {a.category.name}
                      </span>
                    ) : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusStyle[a.status] ?? 'bg-gray-100 text-gray-600'}`}>
                      {statusLabel[a.status] ?? a.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400 hidden md:table-cell whitespace-nowrap">
                    {formatDateTime(a.updated_at)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`${BASE}/admin/materias/${a.id}`}
                        className="p-1.5 text-gray-400 hover:text-brand-orange hover:bg-orange-50 rounded" title="Editar">
                        <Edit size={15} />
                      </Link>
                      {a.status === 'published' && (
                        <a href={articleUrl(a.slug)} target="_blank" rel="noopener noreferrer"
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded" title="Ver no portal">
                          <Eye size={15} />
                        </a>
                      )}
                      <ArticleActionsClient articleId={a.id} articleTitle={a.title} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {articles.length === 0 && (
          <div className="py-16 text-center text-gray-400">
            <p className="text-sm mb-4">Nenhuma matéria encontrada.</p>
            <Link href={`${BASE}/admin/materias/nova`} className="btn-primary inline-flex">
              <PlusCircle size={16} /> Criar matéria
            </Link>
          </div>
        )}

        {/* Paginação */}
        {total_pages > 1 && (
          <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between">
            <span className="text-xs text-gray-500">Página {page} de {total_pages}</span>
            <div className="flex gap-2">
              {page > 1 && (
                <Link href={`?page=${page - 1}&status=${searchParams.status ?? ''}&category=${searchParams.category ?? ''}`}
                  className="btn-secondary text-xs px-3 py-1.5">← Anterior</Link>
              )}
              {page < total_pages && (
                <Link href={`?page=${page + 1}&status=${searchParams.status ?? ''}&category=${searchParams.category ?? ''}`}
                  className="btn-primary text-xs px-3 py-1.5">Próxima →</Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

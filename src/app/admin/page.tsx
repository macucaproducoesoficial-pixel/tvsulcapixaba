import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { getAdminStats } from '@/lib/queries/site';
import { getAdminArticles } from '@/lib/queries/articles';
import { formatDateTime, articleUrl, formatViews } from '@/lib/utils';
import Link from 'next/link';
import { FileText, TrendingUp, Eye, PlusCircle, Edit, Calendar } from 'lucide-react';

export const metadata: Metadata = { title: 'Dashboard' };

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export default async function AdminDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`${BASE}/admin/login`);

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  const [stats, { data: recentArticles }] = await Promise.all([
    getAdminStats(),
    getAdminArticles({ page: 1, perPage: 8 }),
  ]);

  const statCards = [
    { label: 'Total de matérias',     value: stats.total_articles,     icon: FileText,    color: 'text-blue-600',   bg: 'bg-blue-50' },
    { label: 'Publicadas',            value: stats.published_articles, icon: TrendingUp,  color: 'text-green-600',  bg: 'bg-green-50' },
    { label: 'Rascunhos',             value: stats.draft_articles,     icon: Edit,        color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { label: 'Publicadas hoje',       value: stats.articles_today,     icon: Calendar,    color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Total de visualizações',value: formatViews(stats.total_views), icon: Eye,  color: 'text-orange-600', bg: 'bg-orange-50' },
  ];

  const statusLabel: Record<string, { label: string; color: string }> = {
    published: { label: 'Publicada', color: 'bg-green-100 text-green-700' },
    draft:     { label: 'Rascunho',  color: 'bg-gray-100 text-gray-600' },
    scheduled: { label: 'Agendada', color: 'bg-blue-100 text-blue-700' },
    review:    { label: 'Em revisão',color: 'bg-yellow-100 text-yellow-700' },
    archived:  { label: 'Arquivada', color: 'bg-red-100 text-red-700' },
  };

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Olá, {profile?.full_name ?? 'Editor'} 👋
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Bem-vindo ao painel da TV Sul Capixaba
          </p>
        </div>
        <Link href={`${BASE}/admin/materias/nova`} className="btn-primary">
          <PlusCircle size={18} />
          Nova Matéria
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {statCards.map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className={`w-10 h-10 rounded-lg ${s.bg} flex items-center justify-center mb-3`}>
              <s.icon size={20} className={s.color} />
            </div>
            <div className="text-2xl font-black text-gray-900">{s.value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Ações rápidas */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {[
          { label: 'Nova Matéria',    href: `${BASE}/admin/materias/nova`,   emoji: '✍️' },
          { label: 'Destaques Home',  href: `${BASE}/admin/destaques`,       emoji: '⭐' },
          { label: 'Player Ao Vivo', href: `${BASE}/admin/ao-vivo`,         emoji: '📺' },
          { label: 'Banners',        href: `${BASE}/admin/banners`,          emoji: '🖼' },
        ].map(a => (
          <Link key={a.href} href={a.href}
            className="flex items-center gap-2 bg-white rounded-xl border border-gray-200 p-4 hover:border-brand-orange hover:shadow-sm transition-all group">
            <span className="text-2xl">{a.emoji}</span>
            <span className="text-sm font-medium text-gray-700 group-hover:text-brand-orange transition-colors">{a.label}</span>
          </Link>
        ))}
      </div>

      {/* Matérias recentes */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-bold text-gray-900">Matérias Recentes</h2>
          <Link href={`${BASE}/admin/materias`} className="text-sm text-brand-orange hover:underline">
            Ver todas →
          </Link>
        </div>
        <div className="divide-y divide-gray-50">
          {recentArticles.map(a => {
            const st = statusLabel[a.status] ?? { label: a.status, color: 'bg-gray-100 text-gray-600' };
            return (
              <div key={a.id} className="flex items-center gap-4 px-6 py-3 hover:bg-gray-50 transition-colors">
                <div className="flex-1 min-w-0">
                  <Link href={`${BASE}/admin/materias/${a.id}`} className="text-sm font-medium text-gray-900 hover:text-brand-orange truncate block">
                    {a.title}
                  </Link>
                  <div className="flex items-center gap-2 mt-0.5">
                    {a.category && (
                      <span className="text-xs" style={{ color: a.category.color }}>{a.category.name}</span>
                    )}
                    <span className="text-xs text-gray-400">
                      {formatDateTime(a.updated_at)}
                    </span>
                  </div>
                </div>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full whitespace-nowrap ${st.color}`}>
                  {st.label}
                </span>
                <div className="flex gap-1">
                  <Link href={`${BASE}/admin/materias/${a.id}`}
                    className="p-1.5 text-gray-400 hover:text-brand-orange hover:bg-orange-50 rounded transition-colors"
                    title="Editar">
                    <Edit size={15} />
                  </Link>
                  <a href={articleUrl(a.slug)} target="_blank" rel="noopener noreferrer"
                    className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                    title="Ver no portal">
                    <Eye size={15} />
                  </a>
                </div>
              </div>
            );
          })}
          {recentArticles.length === 0 && (
            <div className="px-6 py-12 text-center text-gray-400">
              <FileText size={32} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">Nenhuma matéria encontrada.</p>
              <Link href={`${BASE}/admin/materias/nova`} className="btn-primary mt-4 inline-flex">
                <PlusCircle size={16} /> Criar primeira matéria
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

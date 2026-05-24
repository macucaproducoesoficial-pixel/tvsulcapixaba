'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import RichEditor from './RichEditor';
import ImageUploader from './ImageUploader';
import toast from 'react-hot-toast';
import { slugify } from '@/lib/utils';
import { Save, Send, Eye, Clock, Archive, ChevronDown } from 'lucide-react';
import type { Article, Category, ArticleStatus } from '@/types';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

interface ArticleEditorProps {
  article?: Article;
  categories: Category[];
}

export default function ArticleEditor({ article, categories }: ArticleEditorProps) {
  const router  = useRouter();
  const isEdit  = !!article;
  const [saving, setSaving] = useState(false);

  const [title,         setTitle]         = useState(article?.title ?? '');
  const [subtitle,      setSubtitle]      = useState(article?.subtitle ?? '');
  const [slug,          setSlug]          = useState(article?.slug ?? '');
  const [content,       setContent]       = useState(article?.content ?? '');
  const [coverUrl,      setCoverUrl]      = useState(article?.cover_url ?? '');
  const [coverAlt,      setCoverAlt]      = useState(article?.cover_alt ?? '');
  const [categoryId,    setCategoryId]    = useState(article?.category_id ?? '');
  const [status,        setStatus]        = useState<ArticleStatus>(article?.status ?? 'draft');
  const [featured,      setFeatured]      = useState(article?.featured ?? false);
  const [breaking,      setBreaking]      = useState(article?.breaking ?? false);
  const [heroPosition,  setHeroPosition]  = useState(article?.hero_position?.toString() ?? '');
  const [scheduledAt,   setScheduledAt]   = useState(article?.scheduled_at?.slice(0, 16) ?? '');
  const [seoTitle,      setSeoTitle]      = useState(article?.seo_title ?? '');
  const [seoDesc,       setSeoDesc]       = useState(article?.seo_description ?? '');
  const [ogImage,       setOgImage]       = useState(article?.og_image_url ?? '');

  // Auto-slug no título
  useEffect(() => {
    if (!isEdit && title) setSlug(slugify(title));
  }, [title, isEdit]);

  async function handleSave(targetStatus?: ArticleStatus) {
    if (!title.trim()) { toast.error('Título é obrigatório.'); return; }
    if (!slug.trim())  { toast.error('Slug é obrigatório.'); return; }

    setSaving(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const finalStatus = targetStatus ?? status;
    const payload = {
      title: title.trim(),
      slug: slug.trim(),
      subtitle: subtitle.trim() || null,
      content,
      cover_url: coverUrl || null,
      cover_alt: coverAlt || null,
      category_id: categoryId || null,
      status: finalStatus,
      featured,
      breaking,
      hero_position: heroPosition !== '' ? parseInt(heroPosition) : null,
      scheduled_at: scheduledAt ? new Date(scheduledAt).toISOString() : null,
      published_at: finalStatus === 'published' ? (article?.published_at ?? new Date().toISOString()) : null,
      seo_title: seoTitle || null,
      seo_description: seoDesc || null,
      og_image_url: ogImage || null,
      updated_at: new Date().toISOString(),
    };

    if (isEdit && article) {
      const { error } = await supabase.from('articles').update(payload).eq('id', article.id);
      if (error) { toast.error('Erro ao salvar: ' + error.message); setSaving(false); return; }
      toast.success('Matéria atualizada!');
    } else {
      const { error } = await supabase.from('articles').insert({ ...payload, author_id: user?.id });
      if (error) { toast.error('Erro ao criar: ' + error.message); setSaving(false); return; }
      toast.success('Matéria criada!');
      router.push(`${BASE}/admin/materias`);
    }

    setSaving(false);
    router.refresh();
  }

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{isEdit ? 'Editar Matéria' : 'Nova Matéria'}</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Status atual: <span className="font-medium">{status}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => handleSave('draft')} disabled={saving} className="btn-secondary text-sm gap-2">
            <Save size={16} /> Salvar rascunho
          </button>
          <button onClick={() => handleSave('published')} disabled={saving} className="btn-primary text-sm gap-2">
            {saving ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Send size={16} />}
            Publicar
          </button>
        </div>
      </div>

      <div className="flex flex-col xl:flex-row gap-6">
        {/* Conteúdo principal */}
        <div className="flex-1 min-w-0 space-y-5">
          {/* Título */}
          <div>
            <label className="admin-label">Título *</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Título da matéria"
              className="admin-input text-lg font-semibold"
              required
            />
          </div>

          {/* Slug */}
          <div>
            <label className="admin-label">Slug (URL)</label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-400 flex-shrink-0">/materia/</span>
              <input
                type="text"
                value={slug}
                onChange={e => setSlug(slugify(e.target.value))}
                placeholder="url-da-materia"
                className="admin-input flex-1 text-sm font-mono"
              />
            </div>
          </div>

          {/* Subtítulo */}
          <div>
            <label className="admin-label">Subtítulo / Linha fina</label>
            <textarea
              value={subtitle}
              onChange={e => setSubtitle(e.target.value)}
              placeholder="Breve descrição (aparece na listagem e no SEO)"
              rows={2}
              className="admin-input resize-none"
            />
          </div>

          {/* Editor de conteúdo */}
          <div>
            <label className="admin-label">Conteúdo</label>
            <RichEditor content={content} onChange={setContent} />
          </div>

          {/* SEO */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              🔍 SEO & Compartilhamento
            </h3>
            <div>
              <label className="admin-label">Título SEO (deixe vazio para usar o título)</label>
              <input type="text" value={seoTitle} onChange={e => setSeoTitle(e.target.value)}
                placeholder="Título para buscadores..." className="admin-input text-sm" />
              <p className="text-xs text-gray-400 mt-1">{seoTitle.length}/60 caracteres</p>
            </div>
            <div>
              <label className="admin-label">Descrição SEO</label>
              <textarea value={seoDesc} onChange={e => setSeoDesc(e.target.value)}
                placeholder="Descrição para buscadores e redes sociais..." rows={2}
                className="admin-input resize-none text-sm" />
              <p className="text-xs text-gray-400 mt-1">{seoDesc.length}/160 caracteres</p>
            </div>
            <ImageUploader value={ogImage} onChange={setOgImage} bucket="portal-images"
              label="Imagem Open Graph (compartilhamento)" aspectRatio="aspect-[1200/630]" />
          </div>
        </div>

        {/* Sidebar do editor */}
        <div className="w-full xl:w-80 flex-shrink-0 space-y-5">
          {/* Publicação */}
          <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-4">
            <h3 className="font-semibold text-gray-900">Publicação</h3>
            <div>
              <label className="admin-label">Status</label>
              <select value={status} onChange={e => setStatus(e.target.value as ArticleStatus)} className="admin-input">
                <option value="draft">Rascunho</option>
                <option value="review">Em revisão</option>
                <option value="scheduled">Agendada</option>
                <option value="published">Publicada</option>
                <option value="archived">Arquivada</option>
              </select>
            </div>
            {status === 'scheduled' && (
              <div>
                <label className="admin-label">Data/hora de publicação</label>
                <input type="datetime-local" value={scheduledAt}
                  onChange={e => setScheduledAt(e.target.value)} className="admin-input text-sm" />
              </div>
            )}
            <div className="flex gap-3">
              <button onClick={() => handleSave('draft')} disabled={saving}
                className="flex-1 flex items-center justify-center gap-2 btn-secondary text-sm py-2">
                <Save size={14} /> Rascunho
              </button>
              <button onClick={() => handleSave('published')} disabled={saving}
                className="flex-1 flex items-center justify-center gap-2 btn-primary text-sm py-2">
                <Send size={14} /> Publicar
              </button>
            </div>
          </div>

          {/* Imagem de capa */}
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <ImageUploader value={coverUrl} onChange={setCoverUrl} label="Imagem de capa" />
            {coverUrl && (
              <div className="mt-3">
                <label className="admin-label">Texto alternativo (acessibilidade/SEO)</label>
                <input type="text" value={coverAlt} onChange={e => setCoverAlt(e.target.value)}
                  placeholder="Descreva a imagem..." className="admin-input text-sm" />
              </div>
            )}
          </div>

          {/* Categoria */}
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <label className="admin-label">Categoria / Editoria</label>
            <select value={categoryId} onChange={e => setCategoryId(e.target.value)} className="admin-input">
              <option value="">Selecionar categoria...</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          {/* Destaques */}
          <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
            <h3 className="font-semibold text-gray-900">Destaques</h3>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" checked={featured} onChange={e => setFeatured(e.target.checked)}
                className="w-4 h-4 accent-brand-orange" />
              <span className="text-sm text-gray-700">⭐ Matéria em destaque</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" checked={breaking} onChange={e => setBreaking(e.target.checked)}
                className="w-4 h-4 accent-red-500" />
              <span className="text-sm text-gray-700">⚡ Urgente (aparece no ticker)</span>
            </label>
            <div>
              <label className="admin-label">Posição no hero (0=manchete, 1-4=laterais)</label>
              <select value={heroPosition} onChange={e => setHeroPosition(e.target.value)} className="admin-input text-sm">
                <option value="">Não exibir no hero</option>
                <option value="0">0 — Manchete principal</option>
                <option value="1">1 — Destaque lateral 1</option>
                <option value="2">2 — Destaque lateral 2</option>
                <option value="3">3 — Destaque lateral 3</option>
                <option value="4">4 — Destaque lateral 4</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

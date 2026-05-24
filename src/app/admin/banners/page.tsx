'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import ImageUploader from '@/components/admin/ImageUploader';
import toast from 'react-hot-toast';
import { Plus, Trash2, Edit, X, Check, ExternalLink } from 'lucide-react';
import type { Banner, BannerPosition } from '@/types';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

const EMPTY_FORM = {
  title: '',
  image_url: '',
  link_url: '',
  link_target: '_blank',
  position_key: '',
  starts_at: '',
  ends_at: '',
  active: true,
  display_order: 0,
};

export default function AdminBannersPage() {
  const [positions, setPositions] = useState<BannerPosition[]>([]);
  const [banners,   setBanners]   = useState<Banner[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [showForm,  setShowForm]  = useState(false);
  const [editing,   setEditing]   = useState<string | null>(null);
  const [form,      setForm]      = useState(EMPTY_FORM);
  const [saving,    setSaving]    = useState(false);
  const [filterPos, setFilterPos] = useState('');

  async function load() {
    const supabase = createClient();
    const [{ data: pos }, { data: ban }] = await Promise.all([
      supabase.from('banner_positions').select('*').order('label'),
      supabase.from('banners').select('*, position:banner_positions(*)').order('position_key').order('display_order'),
    ]);
    setPositions((pos as BannerPosition[]) ?? []);
    setBanners((ban as Banner[]) ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function openNew() {
    setForm(EMPTY_FORM);
    setEditing(null);
    setShowForm(true);
  }

  function openEdit(b: Banner) {
    setForm({
      title: b.title,
      image_url: b.image_url,
      link_url: b.link_url ?? '',
      link_target: b.link_target,
      position_key: b.position_key,
      starts_at: b.starts_at ? b.starts_at.slice(0, 16) : '',
      ends_at: b.ends_at ? b.ends_at.slice(0, 16) : '',
      active: b.active,
      display_order: b.display_order,
    });
    setEditing(b.id);
    setShowForm(true);
  }

  async function handleSave() {
    if (!form.title.trim())       { toast.error('Título é obrigatório.'); return; }
    if (!form.image_url.trim())   { toast.error('Imagem é obrigatória.'); return; }
    if (!form.position_key)       { toast.error('Selecione uma posição.'); return; }
    setSaving(true);
    const supabase = createClient();
    const payload = {
      title: form.title.trim(),
      image_url: form.image_url,
      link_url: form.link_url || null,
      link_target: form.link_target,
      position_key: form.position_key,
      starts_at: form.starts_at ? new Date(form.starts_at).toISOString() : null,
      ends_at: form.ends_at ? new Date(form.ends_at).toISOString() : null,
      active: form.active,
      display_order: form.display_order,
    };
    if (editing) {
      await supabase.from('banners').update(payload).eq('id', editing);
      toast.success('Banner atualizado!');
    } else {
      await supabase.from('banners').insert(payload);
      toast.success('Banner criado!');
    }
    setSaving(false);
    setShowForm(false);
    load();
  }

  async function handleDelete(id: string, title: string) {
    if (!confirm(`Apagar o banner "${title}"?`)) return;
    const supabase = createClient();
    await supabase.from('banners').delete().eq('id', id);
    toast.success('Banner apagado.');
    load();
  }

  async function toggleActive(b: Banner) {
    const supabase = createClient();
    await supabase.from('banners').update({ active: !b.active }).eq('id', b.id);
    load();
  }

  const filtered = filterPos ? banners.filter(b => b.position_key === filterPos) : banners;

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Banners</h1>
          <p className="text-gray-500 text-sm mt-0.5">Gerencie os banners de publicidade do portal</p>
        </div>
        <button onClick={openNew} className="btn-primary gap-2">
          <Plus size={18} /> Novo Banner
        </button>
      </div>

      {/* Filtro por posição */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4 flex flex-wrap gap-2">
        <button onClick={() => setFilterPos('')}
          className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${!filterPos ? 'bg-brand-orange text-white border-brand-orange' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
          Todas as posições
        </button>
        {positions.map(p => (
          <button key={p.key} onClick={() => setFilterPos(p.key)}
            className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${filterPos === p.key ? 'bg-brand-orange text-white border-brand-orange' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            {p.label}
          </button>
        ))}
      </div>

      {/* Formulário */}
      {showForm && (
        <div className="bg-white rounded-xl border-2 border-brand-orange p-5 mb-6 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900">{editing ? 'Editar Banner' : 'Novo Banner'}</h2>
            <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="admin-label">Título / Identificação *</label>
              <input type="text" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                placeholder="Ex: Banner lateral - Cliente XYZ" className="admin-input" />
            </div>
            <div>
              <label className="admin-label">Posição *</label>
              <select value={form.position_key} onChange={e => setForm(f => ({ ...f, position_key: e.target.value }))} className="admin-input">
                <option value="">Selecionar posição...</option>
                {positions.map(p => (
                  <option key={p.key} value={p.key}>{p.label} {p.width ? `(${p.width}×${p.height}px)` : ''}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="admin-label">Link de destino</label>
              <div className="flex gap-2">
                <input type="url" value={form.link_url} onChange={e => setForm(f => ({ ...f, link_url: e.target.value }))}
                  placeholder="https://..." className="admin-input flex-1 text-sm" />
                <select value={form.link_target} onChange={e => setForm(f => ({ ...f, link_target: e.target.value }))}
                  className="admin-input w-auto text-sm">
                  <option value="_blank">Nova aba</option>
                  <option value="_self">Mesma aba</option>
                </select>
              </div>
            </div>
            <div>
              <label className="admin-label">Ordem de exibição</label>
              <input type="number" value={form.display_order} onChange={e => setForm(f => ({ ...f, display_order: parseInt(e.target.value) || 0 }))}
                min={0} className="admin-input" />
            </div>
            <div>
              <label className="admin-label">Início da veiculação</label>
              <input type="datetime-local" value={form.starts_at} onChange={e => setForm(f => ({ ...f, starts_at: e.target.value }))} className="admin-input text-sm" />
            </div>
            <div>
              <label className="admin-label">Fim da veiculação</label>
              <input type="datetime-local" value={form.ends_at} onChange={e => setForm(f => ({ ...f, ends_at: e.target.value }))} className="admin-input text-sm" />
            </div>
            <div className="sm:col-span-2">
              <ImageUploader value={form.image_url} onChange={url => setForm(f => ({ ...f, image_url: url }))}
                bucket="portal-banners" label="Imagem do banner *" aspectRatio="aspect-[5/1]" />
            </div>
            <div className="sm:col-span-2 flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.active} onChange={e => setForm(f => ({ ...f, active: e.target.checked }))}
                  className="w-4 h-4 accent-brand-orange" />
                <span className="text-sm text-gray-700">Banner ativo</span>
              </label>
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
            <button onClick={() => setShowForm(false)} className="btn-secondary text-sm">Cancelar</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary text-sm gap-2">
              <Check size={16} /> {saving ? 'Salvando...' : 'Salvar banner'}
            </button>
          </div>
        </div>
      )}

      {/* Lista */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-brand-orange border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Banner</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Posição</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Veiculação</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(b => (
                <tr key={b.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {b.image_url && (
                        <img src={b.image_url} alt={b.title} className="w-16 h-8 object-cover rounded border border-gray-100 flex-shrink-0" />
                      )}
                      <div>
                        <p className="font-medium text-gray-900 text-sm">{b.title}</p>
                        {b.link_url && (
                          <a href={b.link_url} target="_blank" rel="noopener noreferrer"
                            className="text-xs text-gray-400 hover:text-brand-orange flex items-center gap-1 mt-0.5">
                            <ExternalLink size={10} /> {b.link_url.substring(0, 40)}...
                          </a>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                      {(b.position as BannerPosition)?.label ?? b.position_key}
                    </span>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-xs text-gray-400">
                    {b.starts_at ? new Date(b.starts_at).toLocaleDateString('pt-BR') : '—'} →{' '}
                    {b.ends_at   ? new Date(b.ends_at).toLocaleDateString('pt-BR')   : 'sem fim'}
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleActive(b)}
                      className={`text-xs font-medium px-2.5 py-1 rounded-full cursor-pointer transition-colors ${b.active ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
                      {b.active ? 'Ativo' : 'Inativo'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => openEdit(b)} className="p-1.5 text-gray-400 hover:text-brand-orange hover:bg-orange-50 rounded" title="Editar">
                        <Edit size={15} />
                      </button>
                      <button onClick={() => handleDelete(b.id, b.title)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded" title="Apagar">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-12 text-center text-gray-400">
              <p className="text-sm">Nenhum banner encontrado.</p>
              <button onClick={openNew} className="btn-primary mt-4 inline-flex text-sm"><Plus size={16} /> Criar banner</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

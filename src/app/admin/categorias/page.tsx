'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import { Plus, Trash2, Edit, X, Check, GripVertical } from 'lucide-react';
import { slugify } from '@/lib/utils';
import type { Category } from '@/types';

const COLORS = ['#F97316','#EF4444','#8B5CF6','#06B6D4','#10B981','#F59E0B','#6366F1','#DC2626','#1D4ED8','#059669','#D97706','#7C3AED','#0369A1','#C2570A'];

const EMPTY = { name: '', slug: '', description: '', color: '#F97316', icon: '', display_order: 0, active: true };

export default function AdminCategoriasPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing,  setEditing]  = useState<string | null>(null);
  const [form,     setForm]     = useState(EMPTY);
  const [saving,   setSaving]   = useState(false);

  async function load() {
    const supabase = createClient();
    const { data } = await supabase.from('categories').select('*').order('display_order');
    setCategories((data as Category[]) ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function openNew() {
    setForm({ ...EMPTY, display_order: categories.length });
    setEditing(null);
    setShowForm(true);
  }

  function openEdit(c: Category) {
    setForm({ name: c.name, slug: c.slug, description: c.description ?? '', color: c.color, icon: c.icon ?? '', display_order: c.display_order, active: c.active });
    setEditing(c.id);
    setShowForm(true);
  }

  async function handleSave() {
    if (!form.name.trim()) { toast.error('Nome obrigatório.'); return; }
    if (!form.slug.trim()) { toast.error('Slug obrigatório.'); return; }
    setSaving(true);
    const supabase = createClient();
    const payload = { name: form.name.trim(), slug: form.slug.trim(), description: form.description || null, color: form.color, icon: form.icon || null, display_order: form.display_order, active: form.active };
    if (editing) {
      const { error } = await supabase.from('categories').update(payload).eq('id', editing);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success('Categoria atualizada!');
    } else {
      const { error } = await supabase.from('categories').insert(payload);
      if (error) { toast.error(error.code === '23505' ? 'Slug já existe.' : error.message); setSaving(false); return; }
      toast.success('Categoria criada!');
    }
    setSaving(false);
    setShowForm(false);
    load();
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Apagar a categoria "${name}"? Matérias associadas perderão a categoria.`)) return;
    const supabase = createClient();
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) { toast.error('Erro ao apagar: ' + error.message); return; }
    toast.success('Categoria apagada.');
    load();
  }

  async function toggleActive(c: Category) {
    const supabase = createClient();
    await supabase.from('categories').update({ active: !c.active }).eq('id', c.id);
    load();
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Categorias</h1>
          <p className="text-gray-500 text-sm mt-0.5">Gerencie as editorias do portal</p>
        </div>
        <button onClick={openNew} className="btn-primary gap-2"><Plus size={18} /> Nova Categoria</button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border-2 border-brand-orange p-5 mb-6 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900">{editing ? 'Editar Categoria' : 'Nova Categoria'}</h2>
            <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="admin-label">Nome *</label>
              <input type="text" value={form.name}
                onChange={e => { setForm(f => ({ ...f, name: e.target.value })); if (!editing) setForm(f => ({ ...f, name: e.target.value, slug: slugify(e.target.value) })); }}
                placeholder="Ex: Marataízes" className="admin-input" />
            </div>
            <div>
              <label className="admin-label">Slug (URL) *</label>
              <input type="text" value={form.slug}
                onChange={e => setForm(f => ({ ...f, slug: slugify(e.target.value) }))}
                placeholder="ex: marataizes" className="admin-input font-mono text-sm" />
            </div>
            <div>
              <label className="admin-label">Descrição</label>
              <input type="text" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="Descrição breve..." className="admin-input" />
            </div>
            <div>
              <label className="admin-label">Ordem de exibição</label>
              <input type="number" value={form.display_order} onChange={e => setForm(f => ({ ...f, display_order: parseInt(e.target.value) || 0 }))}
                min={0} className="admin-input" />
            </div>
            <div className="sm:col-span-2">
              <label className="admin-label">Cor do badge</label>
              <div className="flex flex-wrap gap-2 mt-1">
                {COLORS.map(c => (
                  <button key={c} type="button" onClick={() => setForm(f => ({ ...f, color: c }))}
                    className={`w-8 h-8 rounded-full transition-transform hover:scale-110 ${form.color === c ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : ''}`}
                    style={{ backgroundColor: c }} title={c} />
                ))}
                <input type="color" value={form.color} onChange={e => setForm(f => ({ ...f, color: e.target.value }))}
                  className="w-8 h-8 rounded-full cursor-pointer border-0 p-0 bg-transparent" title="Cor personalizada" />
              </div>
              <div className="mt-2 flex items-center gap-2">
                <span className="category-badge" style={{ backgroundColor: form.color }}>{form.name || 'Preview'}</span>
                <span className="text-xs text-gray-400">Preview do badge</span>
              </div>
            </div>
            <div className="sm:col-span-2 flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.active} onChange={e => setForm(f => ({ ...f, active: e.target.checked }))} className="w-4 h-4 accent-brand-orange" />
                <span className="text-sm text-gray-700">Categoria ativa (aparece no menu e na home)</span>
              </label>
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
            <button onClick={() => setShowForm(false)} className="btn-secondary text-sm">Cancelar</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary text-sm gap-2">
              <Check size={16} /> {saving ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-brand-orange border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Categoria</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Slug</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {categories.map(c => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="w-4 h-4 rounded-full flex-shrink-0" style={{ backgroundColor: c.color }} />
                      <span className="font-medium text-gray-900">{c.name}</span>
                      <span className="category-badge text-xs" style={{ backgroundColor: c.color }}>{c.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <code className="text-xs bg-gray-100 px-2 py-0.5 rounded text-gray-600">{c.slug}</code>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleActive(c)}
                      className={`text-xs font-medium px-2.5 py-1 rounded-full cursor-pointer transition-colors ${c.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {c.active ? 'Ativa' : 'Inativa'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => openEdit(c)} className="p-1.5 text-gray-400 hover:text-brand-orange hover:bg-orange-50 rounded"><Edit size={15} /></button>
                      <button onClick={() => handleDelete(c.id, c.name)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {categories.length === 0 && (
            <div className="py-12 text-center text-gray-400">
              <p className="text-sm mb-4">Nenhuma categoria encontrada.</p>
              <button onClick={openNew} className="btn-primary inline-flex text-sm"><Plus size={16} /> Criar categoria</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

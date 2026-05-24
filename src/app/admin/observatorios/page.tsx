'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import { Plus, Edit, Trash2, X, Check, Eye, PlusCircle } from 'lucide-react';
import { slugify } from '@/lib/utils';
import type { Observatory, ObservatoryItem } from '@/types';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const COLORS = ['#EF4444','#3B82F6','#8B5CF6','#F97316','#10B981','#F59E0B','#EC4899','#06B6D4'];
const EMPTY_OBS = { title: '', slug: '', description: '', color: '#EF4444', icon: 'eye', active: true, display_order: 0 };
const EMPTY_ITEM = { title: '', content: '', source_url: '', source_name: '', featured: false };

export default function AdminObservatoriosPage() {
  const [observatories, setObservatories] = useState<Observatory[]>([]);
  const [selectedObs,   setSelectedObs]   = useState<Observatory | null>(null);
  const [items,         setItems]         = useState<ObservatoryItem[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing,  setEditing]  = useState<string | null>(null);
  const [form,     setForm]     = useState(EMPTY_OBS);
  const [saving,   setSaving]   = useState(false);
  const [showItemForm, setShowItemForm] = useState(false);
  const [editingItem,  setEditingItem]  = useState<string | null>(null);
  const [itemForm,     setItemForm]     = useState(EMPTY_ITEM);
  const [savingItem,   setSavingItem]   = useState(false);

  async function load() {
    const supabase = createClient();
    const { data } = await supabase.from('observatories').select('*').order('display_order');
    setObservatories((data as Observatory[]) ?? []);
    setLoading(false);
  }

  async function loadItems(obsId: string) {
    const supabase = createClient();
    const { data } = await supabase.from('observatory_items').select('*').eq('observatory_id', obsId).order('published_at', { ascending: false });
    setItems((data as ObservatoryItem[]) ?? []);
  }

  useEffect(() => { load(); }, []);

  function openNew() {
    setForm({ ...EMPTY_OBS, display_order: observatories.length });
    setEditing(null);
    setShowForm(true);
  }

  function openEdit(o: Observatory) {
    setForm({ title: o.title, slug: o.slug, description: o.description ?? '', color: o.color, icon: o.icon ?? 'eye', active: o.active, display_order: o.display_order });
    setEditing(o.id);
    setShowForm(true);
  }

  async function handleSave() {
    if (!form.title.trim()) { toast.error('Título obrigatório.'); return; }
    setSaving(true);
    const supabase = createClient();
    const payload = { title: form.title.trim(), slug: form.slug || slugify(form.title), description: form.description || null, color: form.color, icon: form.icon, active: form.active, display_order: form.display_order, updated_at: new Date().toISOString() };
    if (editing) {
      await supabase.from('observatories').update(payload).eq('id', editing);
      toast.success('Observatório atualizado!');
    } else {
      await supabase.from('observatories').insert(payload);
      toast.success('Observatório criado!');
    }
    setSaving(false);
    setShowForm(false);
    load();
  }

  async function handleDeleteObs(id: string, title: string) {
    if (!confirm(`Apagar o observatório "${title}" e todos seus itens?`)) return;
    const supabase = createClient();
    await supabase.from('observatories').delete().eq('id', id);
    toast.success('Observatório apagado.');
    if (selectedObs?.id === id) setSelectedObs(null);
    load();
  }

  async function selectObs(o: Observatory) {
    setSelectedObs(o);
    await loadItems(o.id);
    setShowItemForm(false);
  }

  async function saveItem() {
    if (!selectedObs || !itemForm.title.trim()) { toast.error('Título obrigatório.'); return; }
    setSavingItem(true);
    const supabase = createClient();
    const payload = { observatory_id: selectedObs.id, title: itemForm.title.trim(), content: itemForm.content || null, source_url: itemForm.source_url || null, source_name: itemForm.source_name || null, featured: itemForm.featured, published_at: new Date().toISOString() };
    if (editingItem) {
      await supabase.from('observatory_items').update(payload).eq('id', editingItem);
      toast.success('Item atualizado!');
    } else {
      await supabase.from('observatory_items').insert(payload);
      toast.success('Item adicionado!');
    }
    setSavingItem(false);
    setShowItemForm(false);
    setItemForm(EMPTY_ITEM);
    setEditingItem(null);
    await loadItems(selectedObs.id);
  }

  async function deleteItem(id: string) {
    if (!confirm('Apagar este item?')) return;
    const supabase = createClient();
    await supabase.from('observatory_items').delete().eq('id', id);
    toast.success('Item apagado.');
    if (selectedObs) await loadItems(selectedObs.id);
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Observatórios</h1>
          <p className="text-gray-500 text-sm mt-0.5">Módulos temáticos replicáveis — Saúde, Cidade, Transporte...</p>
        </div>
        <button onClick={openNew} className="btn-primary gap-2"><Plus size={18} /> Novo Observatório</button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Lista de observatórios */}
        <div className="w-full lg:w-72 flex-shrink-0 space-y-3">
          {showForm && (
            <div className="bg-white rounded-xl border-2 border-brand-orange p-4 animate-fade-in">
              <div className="flex items-center justify-between mb-3">
                <p className="font-bold text-sm text-gray-900">{editing ? 'Editar' : 'Novo'} Observatório</p>
                <button onClick={() => setShowForm(false)} className="text-gray-400"><X size={16} /></button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="admin-label">Título</label>
                  <input type="text" value={form.title}
                    onChange={e => { const v = e.target.value; setForm(f => ({ ...f, title: v, slug: slugify(v) })); }}
                    placeholder="Ex: Observatório da Saúde" className="admin-input text-sm" />
                </div>
                <div>
                  <label className="admin-label">Slug</label>
                  <input type="text" value={form.slug} onChange={e => setForm(f => ({ ...f, slug: slugify(e.target.value) }))}
                    className="admin-input text-sm font-mono" />
                </div>
                <div>
                  <label className="admin-label">Descrição</label>
                  <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    rows={2} className="admin-input text-sm resize-none" />
                </div>
                <div>
                  <label className="admin-label">Cor</label>
                  <div className="flex flex-wrap gap-1.5">
                    {COLORS.map(c => (
                      <button key={c} type="button" onClick={() => setForm(f => ({ ...f, color: c }))}
                        className={`w-6 h-6 rounded-full ${form.color === c ? 'ring-2 ring-offset-1 ring-gray-400' : ''}`}
                        style={{ backgroundColor: c }} />
                    ))}
                  </div>
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.active} onChange={e => setForm(f => ({ ...f, active: e.target.checked }))} className="w-4 h-4 accent-brand-orange" />
                  <span className="text-xs text-gray-700">Ativo no portal</span>
                </label>
                <div className="flex gap-2">
                  <button onClick={() => setShowForm(false)} className="btn-secondary text-xs flex-1">Cancelar</button>
                  <button onClick={handleSave} disabled={saving} className="btn-primary text-xs flex-1 gap-1">
                    <Check size={13} /> {saving ? 'Salvando...' : 'Salvar'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {loading ? (
            <div className="flex justify-center py-8"><div className="w-6 h-6 border-4 border-brand-orange border-t-transparent rounded-full animate-spin" /></div>
          ) : observatories.map(o => (
            <div key={o.id}
              onClick={() => selectObs(o)}
              className={`bg-white rounded-xl border-2 p-4 cursor-pointer transition-all hover:shadow-sm ${selectedObs?.id === o.id ? 'border-brand-orange' : 'border-gray-200'}`}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: o.color }} />
                  <p className="font-semibold text-sm text-gray-900 truncate">{o.title}</p>
                </div>
                <div className="flex gap-1 ml-2 flex-shrink-0">
                  <button onClick={e => { e.stopPropagation(); openEdit(o); }} className="p-1 text-gray-400 hover:text-brand-orange"><Edit size={13} /></button>
                  <button onClick={e => { e.stopPropagation(); handleDeleteObs(o.id, o.title); }} className="p-1 text-gray-400 hover:text-red-500"><Trash2 size={13} /></button>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <span className={`text-xs px-1.5 py-0.5 rounded ${o.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{o.active ? 'Ativo' : 'Inativo'}</span>
                <a href={`${BASE}/observatorios/${o.slug}`} target="_blank" rel="noopener noreferrer"
                  onClick={e => e.stopPropagation()} className="text-xs text-brand-orange hover:underline flex items-center gap-0.5">
                  <Eye size={11} /> Ver
                </a>
              </div>
            </div>
          ))}

          {observatories.length === 0 && !showForm && (
            <div className="text-center py-8 text-gray-400 text-sm">
              <p className="mb-3">Nenhum observatório criado.</p>
              <button onClick={openNew} className="btn-primary text-sm inline-flex gap-1"><Plus size={14} /> Criar</button>
            </div>
          )}
        </div>

        {/* Itens do observatório selecionado */}
        <div className="flex-1 min-w-0">
          {selectedObs ? (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-gray-900 flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full" style={{ backgroundColor: selectedObs.color }} />
                  {selectedObs.title}
                </h2>
                <button onClick={() => { setShowItemForm(true); setItemForm(EMPTY_ITEM); setEditingItem(null); }}
                  className="btn-primary text-sm gap-1"><PlusCircle size={15} /> Novo item</button>
              </div>

              {showItemForm && (
                <div className="bg-white rounded-xl border-2 border-brand-orange p-4 mb-4 animate-fade-in">
                  <div className="flex items-center justify-between mb-3">
                    <p className="font-bold text-sm">{editingItem ? 'Editar item' : 'Novo item'}</p>
                    <button onClick={() => setShowItemForm(false)} className="text-gray-400"><X size={16} /></button>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <label className="admin-label">Título *</label>
                      <input type="text" value={itemForm.title} onChange={e => setItemForm(f => ({ ...f, title: e.target.value }))} className="admin-input text-sm" />
                    </div>
                    <div>
                      <label className="admin-label">Conteúdo / Descrição</label>
                      <textarea value={itemForm.content} onChange={e => setItemForm(f => ({ ...f, content: e.target.value }))} rows={3} className="admin-input text-sm resize-none" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="admin-label">Fonte / Nome</label>
                        <input type="text" value={itemForm.source_name} onChange={e => setItemForm(f => ({ ...f, source_name: e.target.value }))} placeholder="Secretaria de Saúde" className="admin-input text-sm" />
                      </div>
                      <div>
                        <label className="admin-label">URL da fonte</label>
                        <input type="url" value={itemForm.source_url} onChange={e => setItemForm(f => ({ ...f, source_url: e.target.value }))} placeholder="https://..." className="admin-input text-sm" />
                      </div>
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={itemForm.featured} onChange={e => setItemForm(f => ({ ...f, featured: e.target.checked }))} className="w-4 h-4 accent-brand-orange" />
                      <span className="text-xs text-gray-700">Item em destaque</span>
                    </label>
                    <div className="flex gap-2">
                      <button onClick={() => setShowItemForm(false)} className="btn-secondary text-xs flex-1">Cancelar</button>
                      <button onClick={saveItem} disabled={savingItem} className="btn-primary text-xs flex-1 gap-1">
                        <Check size={13} /> {savingItem ? 'Salvando...' : 'Salvar item'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {items.map(item => (
                  <div key={item.id} className="bg-white rounded-xl border border-gray-200 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {item.featured && <span className="text-xs bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded">⭐ Destaque</span>}
                          <span className="text-xs text-gray-400">{new Date(item.published_at).toLocaleDateString('pt-BR')}</span>
                        </div>
                        <p className="font-medium text-gray-900 text-sm">{item.title}</p>
                        {item.content && <p className="text-xs text-gray-500 mt-1 line-clamp-2">{item.content}</p>}
                        {item.source_name && (
                          <p className="text-xs text-gray-400 mt-1">
                            Fonte: {item.source_url ? <a href={item.source_url} target="_blank" rel="noopener noreferrer" className="text-brand-orange hover:underline">{item.source_name}</a> : item.source_name}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-1 flex-shrink-0">
                        <button onClick={() => { setItemForm({ title: item.title, content: item.content ?? '', source_url: item.source_url ?? '', source_name: item.source_name ?? '', featured: item.featured }); setEditingItem(item.id); setShowItemForm(true); }}
                          className="p-1.5 text-gray-400 hover:text-brand-orange hover:bg-orange-50 rounded"><Edit size={14} /></button>
                        <button onClick={() => deleteItem(item.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"><Trash2 size={14} /></button>
                      </div>
                    </div>
                  </div>
                ))}
                {items.length === 0 && !showItemForm && (
                  <div className="text-center py-12 text-gray-400 text-sm border-2 border-dashed border-gray-200 rounded-xl">
                    <p className="mb-3">Nenhum item ainda.</p>
                    <button onClick={() => setShowItemForm(true)} className="btn-primary text-sm inline-flex gap-1"><Plus size={14} /> Adicionar item</button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-64 bg-white rounded-xl border-2 border-dashed border-gray-200 text-gray-400">
              <div className="text-center">
                <p className="text-sm mb-2">Selecione um observatório à esquerda</p>
                <p className="text-xs">para gerenciar seus itens</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

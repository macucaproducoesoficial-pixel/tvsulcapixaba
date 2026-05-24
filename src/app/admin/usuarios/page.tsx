'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import { Plus, X, Check, Shield, Edit2 } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';
import type { Profile } from '@/types';

export default function AdminUsuariosPage() {
  const [users,   setUsers]   = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail,  setInviteEmail]  = useState('');
  const [inviteName,   setInviteName]   = useState('');
  const [inviteRole,   setInviteRole]   = useState<'editor' | 'admin'>('editor');
  const [invitePass,   setInvitePass]   = useState('');
  const [sending, setSending] = useState(false);
  const [currentUserId, setCurrentUserId] = useState('');

  async function load() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    setCurrentUserId(user?.id ?? '');
    const { data } = await supabase.from('profiles').select('*').order('created_at');
    setUsers((data as Profile[]) ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleInvite() {
    if (!inviteEmail.trim()) { toast.error('E-mail obrigatório.'); return; }
    if (!inviteName.trim())  { toast.error('Nome obrigatório.'); return; }
    if (invitePass.length < 6) { toast.error('Senha mínima de 6 caracteres.'); return; }
    setSending(true);
    const supabase = createClient();
    // Cria o usuário via Admin API — requer service role no server
    // Em ambiente client, usamos signUp e depois update do perfil
    const { data, error } = await supabase.auth.signUp({
      email: inviteEmail.trim(),
      password: invitePass,
      options: { data: { full_name: inviteName.trim(), role: inviteRole } },
    });
    if (error) { toast.error(error.message); setSending(false); return; }
    // Atualiza o role no perfil
    if (data.user) {
      await supabase.from('profiles').update({ full_name: inviteName.trim(), role: inviteRole }).eq('id', data.user.id);
    }
    toast.success(`Usuário ${inviteEmail} criado com perfil ${inviteRole}!`);
    setShowInvite(false);
    setInviteEmail(''); setInviteName(''); setInvitePass('');
    setSending(false);
    load();
  }

  async function changeRole(userId: string, role: 'admin' | 'editor') {
    if (userId === currentUserId) { toast.error('Não é possível alterar seu próprio role.'); return; }
    const supabase = createClient();
    await supabase.from('profiles').update({ role }).eq('id', userId);
    toast.success('Role atualizado!');
    load();
  }

  async function toggleActive(u: Profile) {
    if (u.id === currentUserId) { toast.error('Não é possível desativar sua própria conta.'); return; }
    const supabase = createClient();
    await supabase.from('profiles').update({ active: !u.active }).eq('id', u.id);
    load();
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><Shield className="text-brand-orange" /> Usuários</h1>
          <p className="text-gray-500 text-sm mt-0.5">Gerencie editores e administradores do CMS</p>
        </div>
        <button onClick={() => setShowInvite(!showInvite)} className="btn-primary gap-2">
          <Plus size={18} /> Adicionar usuário
        </button>
      </div>

      {/* Roles info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
          <p className="font-semibold text-blue-800 text-sm mb-1">✍️ Editor</p>
          <p className="text-xs text-blue-600">Cria, edita e agenda matérias. Faz upload de imagens. Não acessa configurações globais, banners ou usuários.</p>
        </div>
        <div className="bg-orange-50 border border-orange-100 rounded-xl p-4">
          <p className="font-semibold text-orange-800 text-sm mb-1">👑 Admin</p>
          <p className="text-xs text-orange-600">Acesso total: banners, categorias, usuários, configurações, observatórios, player ao vivo e todos os conteúdos.</p>
        </div>
      </div>

      {/* Formulário de convite */}
      {showInvite && (
        <div className="bg-white rounded-xl border-2 border-brand-orange p-5 mb-6 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900">Adicionar usuário</h2>
            <button onClick={() => setShowInvite(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="admin-label">Nome completo *</label>
              <input type="text" value={inviteName} onChange={e => setInviteName(e.target.value)} placeholder="Nome do editor" className="admin-input" />
            </div>
            <div>
              <label className="admin-label">E-mail *</label>
              <input type="email" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} placeholder="editor@email.com" className="admin-input" />
            </div>
            <div>
              <label className="admin-label">Senha inicial *</label>
              <input type="password" value={invitePass} onChange={e => setInvitePass(e.target.value)} placeholder="Mínimo 6 caracteres" className="admin-input" />
            </div>
            <div>
              <label className="admin-label">Perfil de acesso</label>
              <select value={inviteRole} onChange={e => setInviteRole(e.target.value as 'editor' | 'admin')} className="admin-input">
                <option value="editor">Editor</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
            <button onClick={() => setShowInvite(false)} className="btn-secondary text-sm">Cancelar</button>
            <button onClick={handleInvite} disabled={sending} className="btn-primary text-sm gap-2">
              <Check size={16} /> {sending ? 'Criando...' : 'Criar usuário'}
            </button>
          </div>
        </div>
      )}

      {/* Lista de usuários */}
      {loading ? (
        <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-brand-orange border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Usuário</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Perfil</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Criado em</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.map(u => (
                <tr key={u.id} className={`hover:bg-gray-50 ${u.id === currentUserId ? 'bg-blue-50/30' : ''}`}>
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium text-gray-900">{u.full_name} {u.id === currentUserId && <span className="text-xs text-blue-500">(você)</span>}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${u.role === 'admin' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
                      {u.role === 'admin' ? '👑 Admin' : '✍️ Editor'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleActive(u)}
                      className={`text-xs font-medium px-2.5 py-1 rounded-full cursor-pointer ${u.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                      {u.active ? 'Ativo' : 'Inativo'}
                    </button>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-xs text-gray-400">{formatDateTime(u.created_at)}</td>
                  <td className="px-4 py-3">
                    {u.id !== currentUserId && (
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => changeRole(u.id, u.role === 'admin' ? 'editor' : 'admin')}
                          className="p-1.5 text-gray-400 hover:text-brand-orange hover:bg-orange-50 rounded text-xs"
                          title={`Mudar para ${u.role === 'admin' ? 'Editor' : 'Admin'}`}>
                          <Edit2 size={14} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

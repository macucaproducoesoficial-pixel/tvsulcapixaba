'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      toast.error('E-mail ou senha incorretos.');
      setLoading(false);
      return;
    }
    toast.success('Bem-vindo ao painel!');
    router.push(`${BASE}/admin`);
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-brand-dark to-gray-800 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-brand-orange to-brand-red p-6 text-center">
          <div className="flex justify-center mb-3">
            <Image
              src={`${BASE}/logo/logoTVSulCapixaba.png`}
              alt="TV Sul Capixaba"
              width={64} height={64}
              className="rounded-xl shadow-lg"
            />
          </div>
          <h1 className="text-white text-xl font-black">TV SUL CAPIXABA</h1>
          <p className="text-white/80 text-sm mt-1">Painel Administrativo</p>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="p-6 space-y-4">
          <div>
            <label htmlFor="email" className="admin-label">E-mail</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                placeholder="seu@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="admin-input pl-9"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="admin-label">Senha</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                id="password"
                type={showPass ? 'text' : 'password'}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="admin-input pl-9 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full justify-center py-2.5 text-base"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Entrando...
              </span>
            ) : 'Entrar no painel'}
          </button>

          <p className="text-xs text-center text-gray-400 mt-2">
            Acesso restrito a administradores e editores.
            <br />Em caso de problemas, contate o administrador.
          </p>
        </form>
      </div>
    </div>
  );
}

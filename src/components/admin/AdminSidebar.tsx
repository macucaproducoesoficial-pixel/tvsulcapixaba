'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
  LayoutDashboard, FileText, PlusCircle, Tag, Image as ImageIcon,
  Radio, Star, Settings, Users, Eye, LogOut, Menu, X, ShoppingBag
} from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

const NAV = [
  { href: `${BASE}/admin`,                  label: 'Dashboard',       icon: LayoutDashboard },
  { href: `${BASE}/admin/materias`,          label: 'Matérias',        icon: FileText },
  { href: `${BASE}/admin/materias/nova`,     label: 'Nova Matéria',    icon: PlusCircle, accent: true },
  { href: `${BASE}/admin/destaques`,         label: 'Destaques Home',  icon: Star },
  { href: `${BASE}/admin/banners`,           label: 'Banners',         icon: ImageIcon },
  { href: `${BASE}/admin/categorias`,        label: 'Categorias',      icon: Tag },
  { href: `${BASE}/admin/ao-vivo`,           label: 'TV Ao Vivo',      icon: Radio },
  { href: `${BASE}/admin/observatorios`,     label: 'Observatórios',   icon: Eye },
  { href: `${BASE}/admin/guia-comercial`,    label: 'Guia Comercial',  icon: ShoppingBag },
  { href: `${BASE}/admin/usuarios`,          label: 'Usuários',        icon: Users },
  { href: `${BASE}/admin/configuracoes`,     label: 'Configurações',   icon: Settings },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router   = useRouter();
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    toast.success('Saiu com sucesso');
    router.push(`${BASE}/admin/login`);
  }

  const sidebar = (
    <aside className={`
      fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200
      flex flex-col transform transition-transform duration-200
      ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
    `}>
      {/* Logo */}
      <div className="p-4 border-b border-gray-100 flex items-center gap-3">
        <Image
          src={`${BASE}/logo/logoTVSulCapixaba.png`}
          alt="TV Sul Capixaba"
          width={36} height={36}
          className="rounded-lg"
        />
        <div>
          <div className="text-sm font-black text-gray-900 leading-none">TV SUL CAPIXABA</div>
          <div className="text-xs text-brand-orange mt-0.5">Painel Admin</div>
        </div>
        <button onClick={() => setOpen(false)} className="ml-auto lg:hidden text-gray-400 hover:text-gray-600">
          <X size={20} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {NAV.map(({ href, label, icon: Icon, accent }) => {
          const isActive = pathname === href || (href !== `${BASE}/admin` && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={`admin-nav-item ${isActive ? 'active' : ''} ${accent ? 'text-brand-orange font-semibold' : ''}`}
            >
              <Icon size={18} className="flex-shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-gray-100 space-y-1">
        <a href={`${BASE}/`} target="_blank" rel="noopener noreferrer"
           className="admin-nav-item text-xs">
          <Eye size={16} />
          Ver portal
        </a>
        <button onClick={handleLogout} className="admin-nav-item w-full text-red-500 hover:bg-red-50 hover:text-red-700">
          <LogOut size={16} />
          Sair
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-40 bg-white border border-gray-200 rounded-lg p-2 shadow-md"
        aria-label="Abrir menu"
      >
        <Menu size={20} />
      </button>

      {/* Overlay mobile */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {sidebar}
    </>
  );
}

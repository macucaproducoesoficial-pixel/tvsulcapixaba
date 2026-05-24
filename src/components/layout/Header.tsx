'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Search, Menu, X, Radio, MessageCircle, Megaphone, ChevronDown } from 'lucide-react';
import type { Category, SiteSettings } from '@/types';
import { whatsappLink, categoryUrl } from '@/lib/utils';

interface HeaderProps {
  categories: Category[];
  settings: SiteSettings | null;
  weather?: { temp: number; icon: string; city: string } | null;
}

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';

const EDITORIAS_CIDADES = ['marataizes','itapemirim','presidente-kennedy','piuma','anchieta','cachoeiro','sul-capixaba'];
const EDITORIAS_TEMAS   = ['politica','policia','saude','turismo','cultura','economia','tv-videos'];

export default function Header({ categories, settings, weather }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const cidades = categories.filter(c => EDITORIAS_CIDADES.includes(c.slug));
  const temas   = categories.filter(c => EDITORIAS_TEMAS.includes(c.slug));
  const whats   = settings?.whatsapp_number
    ? whatsappLink(settings.whatsapp_number, 'Olá! Quero anunciar na TV Sul Capixaba.')
    : '#';

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (searchQ.trim()) {
      window.location.href = `${BASE}/busca?q=${encodeURIComponent(searchQ.trim())}`;
    }
  }

  return (
    <header className={`sticky top-0 z-50 bg-white border-b border-portal-border transition-shadow ${scrolled ? 'shadow-md' : ''}`}>
      {/* Top bar */}
      <div className="bg-brand-dark text-white text-xs py-1.5 px-4">
        <div className="max-w-screen-xl mx-auto flex items-center justify-between">
          <span className="opacity-70">
            {weather ? (
              <span className="flex items-center gap-1">
                🌤 {weather.city}: {weather.temp}°C
              </span>
            ) : (
              'Marataízes • Sul do ES'
            )}
          </span>
          <div className="flex items-center gap-4">
            {settings?.instagram_url && (
              <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" className="opacity-70 hover:opacity-100">Instagram</a>
            )}
            {settings?.facebook_url && (
              <a href={settings.facebook_url} target="_blank" rel="noopener noreferrer" className="opacity-70 hover:opacity-100">Facebook</a>
            )}
            {settings?.youtube_url && (
              <a href={settings.youtube_url} target="_blank" rel="noopener noreferrer" className="opacity-70 hover:opacity-100">YouTube</a>
            )}
          </div>
        </div>
      </div>

      {/* Main header */}
      <div className="max-w-screen-xl mx-auto px-4 py-3 flex items-center gap-4">
        {/* Logo */}
        <Link href={`${BASE}/`} className="flex-shrink-0 flex items-center gap-2">
          <Image
            src={`${BASE}/logo/logoTVSulCapixaba.png`}
            alt="TV Sul Capixaba"
            width={48}
            height={48}
            className="rounded-lg"
            priority
          />
          <div className="hidden sm:block">
            <div className="text-lg font-black leading-none text-gray-900">TV SUL CAPIXABA</div>
            <div className="text-xs text-brand-orange font-medium">Portal de Notícias</div>
          </div>
        </Link>

        {/* Busca desktop */}
        <div className="flex-1 max-w-lg hidden md:block">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="search"
              placeholder="Buscar notícias..."
              value={searchQ}
              onChange={e => setSearchQ(e.target.value)}
              className="w-full pl-4 pr-10 py-2 text-sm border border-gray-200 rounded-full bg-gray-50
                         focus:outline-none focus:ring-2 focus:ring-brand-orange focus:border-transparent"
            />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-brand-orange">
              <Search size={16} />
            </button>
          </form>
        </div>

        {/* Ações */}
        <div className="ml-auto flex items-center gap-2">
          {/* AO VIVO */}
          <Link
            href={`${BASE}/ao-vivo`}
            className="flex items-center gap-1.5 bg-red-600 text-white text-xs font-bold uppercase px-3 py-2 rounded-lg hover:bg-red-700 transition-colors"
          >
            <span className="w-2 h-2 bg-white rounded-full animate-blink" />
            <Radio size={14} />
            <span className="hidden sm:inline">Ao Vivo</span>
          </Link>

          {/* WhatsApp */}
          {settings?.whatsapp_number && (
            <a
              href={whatsappLink(settings.whatsapp_number)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 bg-green-500 text-white text-xs font-bold px-3 py-2 rounded-lg hover:bg-green-600 transition-colors"
              title="WhatsApp"
            >
              <MessageCircle size={14} />
              <span className="hidden sm:inline">WhatsApp</span>
            </a>
          )}

          {/* Anuncie */}
          <a
            href={whats}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 bg-brand-orange text-white text-xs font-bold px-3 py-2 rounded-lg hover:bg-brand-orange-dark transition-colors"
          >
            <Megaphone size={14} />
            <span className="hidden sm:inline">Anuncie</span>
          </a>

          {/* Busca mobile */}
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            className="md:hidden p-2 text-gray-500 hover:text-gray-900 rounded-lg"
            aria-label="Buscar"
          >
            <Search size={20} />
          </button>

          {/* Menu mobile */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 text-gray-500 hover:text-gray-900 rounded-lg"
            aria-label="Menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Busca mobile expandida */}
      {searchOpen && (
        <div className="md:hidden px-4 pb-3 border-t border-gray-100 pt-2">
          <form onSubmit={handleSearch} className="relative">
            <input
              autoFocus
              type="search"
              placeholder="Buscar notícias..."
              value={searchQ}
              onChange={e => setSearchQ(e.target.value)}
              className="w-full pl-4 pr-10 py-2.5 text-sm border border-gray-200 rounded-full
                         focus:outline-none focus:ring-2 focus:ring-brand-orange"
            />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
              <Search size={16} />
            </button>
          </form>
        </div>
      )}

      {/* Nav desktop */}
      <nav className="hidden md:block border-t border-gray-100 bg-white">
        <div className="max-w-screen-xl mx-auto px-4">
          <ul className="flex items-center gap-0 text-sm font-medium">
            <li className="relative group">
              <button className="flex items-center gap-1 px-3 py-3 text-gray-700 hover:text-brand-orange transition-colors">
                Cidades <ChevronDown size={14} />
              </button>
              <div className="absolute left-0 top-full w-48 bg-white border border-gray-100 shadow-lg rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                {cidades.map(c => (
                  <Link key={c.id} href={categoryUrl(c.slug)} className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-orange-50 hover:text-brand-orange transition-colors">
                    {c.name}
                  </Link>
                ))}
              </div>
            </li>
            {temas.map(c => (
              <li key={c.id}>
                <Link href={categoryUrl(c.slug)} className="block px-3 py-3 text-gray-700 hover:text-brand-orange transition-colors whitespace-nowrap">
                  {c.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href={`${BASE}/ao-vivo`} className="block px-3 py-3 text-red-600 font-bold hover:text-red-700 transition-colors">
                📺 TV Ao Vivo
              </Link>
            </li>
            <li>
              <Link href={`${BASE}/guia-comercial`} className="block px-3 py-3 text-gray-700 hover:text-brand-orange transition-colors">
                Guia Comercial
              </Link>
            </li>
            <li>
              <Link href={`${BASE}/observatorios/saude`} className="block px-3 py-3 text-gray-700 hover:text-brand-orange transition-colors">
                Observatórios
              </Link>
            </li>
          </ul>
        </div>
      </nav>

      {/* Menu mobile */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 shadow-lg animate-fade-in">
          <div className="px-4 py-3 space-y-1">
            {categories.map(c => (
              <Link
                key={c.id}
                href={categoryUrl(c.slug)}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-gray-700 hover:bg-orange-50 hover:text-brand-orange transition-colors"
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: c.color }} />
                {c.name}
              </Link>
            ))}
            <hr className="my-2 border-gray-100" />
            <Link href={`${BASE}/ao-vivo`} onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-red-600 font-bold">
              📺 TV Ao Vivo
            </Link>
            <Link href={`${BASE}/guia-comercial`} onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-gray-700">
              🛍 Guia Comercial
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

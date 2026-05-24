import Link from 'next/link';
import Image from 'next/image';
import type { Category, SiteSettings } from '@/types';
import { categoryUrl } from '@/lib/utils';

interface FooterProps {
  categories: Category[];
  settings: SiteSettings | null;
}

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';

export default function Footer({ categories, settings }: FooterProps) {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-brand-dark text-white mt-12">
      <div className="max-w-screen-xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Marca */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Image
                src={`${BASE}/logo/logoTVSulCapixaba.png`}
                alt="TV Sul Capixaba"
                width={40}
                height={40}
                className="rounded-lg"
              />
              <div>
                <div className="font-black text-sm leading-none">TV SUL CAPIXABA</div>
                <div className="text-xs text-brand-orange">Portal de Notícias</div>
              </div>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed mb-4">
              O portal de notícias regionais do Sul do Espírito Santo. Informação, cultura e comunidade.
            </p>
            <div className="flex gap-3">
              {settings?.instagram_url && (
                <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer"
                   className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center hover:bg-brand-orange transition-colors text-xs font-bold">
                  IN
                </a>
              )}
              {settings?.facebook_url && (
                <a href={settings.facebook_url} target="_blank" rel="noopener noreferrer"
                   className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center hover:bg-brand-orange transition-colors text-xs font-bold">
                  FB
                </a>
              )}
              {settings?.youtube_url && (
                <a href={settings.youtube_url} target="_blank" rel="noopener noreferrer"
                   className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center hover:bg-brand-orange transition-colors text-xs font-bold">
                  YT
                </a>
              )}
            </div>
          </div>

          {/* Editorias */}
          <div>
            <h3 className="text-sm font-bold mb-3 text-brand-orange uppercase tracking-wide">Editorias</h3>
            <ul className="space-y-1.5">
              {categories.slice(0, 7).map(c => (
                <li key={c.id}>
                  <Link href={categoryUrl(c.slug)} className="text-xs text-gray-400 hover:text-white transition-colors">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Mais editorias */}
          <div>
            <h3 className="text-sm font-bold mb-3 text-brand-orange uppercase tracking-wide">Portal</h3>
            <ul className="space-y-1.5">
              {categories.slice(7).map(c => (
                <li key={c.id}>
                  <Link href={categoryUrl(c.slug)} className="text-xs text-gray-400 hover:text-white transition-colors">
                    {c.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href={`${BASE}/ao-vivo`} className="text-xs text-gray-400 hover:text-white transition-colors">
                  📺 TV Ao Vivo
                </Link>
              </li>
              <li>
                <Link href={`${BASE}/guia-comercial`} className="text-xs text-gray-400 hover:text-white transition-colors">
                  Guia Comercial
                </Link>
              </li>
            </ul>
          </div>

          {/* Institucional */}
          <div>
            <h3 className="text-sm font-bold mb-3 text-brand-orange uppercase tracking-wide">Institucional</h3>
            <ul className="space-y-1.5">
              <li><Link href="#" className="text-xs text-gray-400 hover:text-white transition-colors">Sobre nós</Link></li>
              <li><Link href="#" className="text-xs text-gray-400 hover:text-white transition-colors">Contato</Link></li>
              <li>
                {settings?.whatsapp_number && (
                  <a
                    href={`https://wa.me/${settings.whatsapp_number}?text=${encodeURIComponent('Quero anunciar na TV Sul Capixaba!')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-brand-orange hover:text-brand-gold transition-colors font-medium"
                  >
                    📢 Anuncie conosco
                  </a>
                )}
              </li>
              <li><Link href="#" className="text-xs text-gray-400 hover:text-white transition-colors">Política de Privacidade</Link></li>
              <li><Link href="#" className="text-xs text-gray-400 hover:text-white transition-colors">Termos de Uso</Link></li>
            </ul>
            {settings?.address && (
              <p className="text-xs text-gray-500 mt-4 leading-relaxed">{settings.address}</p>
            )}
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-500">
            © {year} TV Sul Capixaba — Todos os direitos reservados
          </p>
          <p className="text-xs text-gray-600">
            Desenvolvido com ❤️ no Sul do Espírito Santo
          </p>
        </div>
      </div>
    </footer>
  );
}

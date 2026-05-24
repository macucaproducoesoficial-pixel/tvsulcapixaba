import { format, formatDistanceToNow, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import slugifyLib from 'slugify';

// ── Slug ─────────────────────────────────────────────────────────
export function slugify(text: string): string {
  return slugifyLib(text, { lower: true, strict: true, locale: 'pt' });
}

// ── Datas ────────────────────────────────────────────────────────
export function formatDate(dateStr: string): string {
  try {
    return format(parseISO(dateStr), "d 'de' MMMM 'de' yyyy", { locale: ptBR });
  } catch {
    return dateStr;
  }
}

export function formatDateShort(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'dd/MM/yyyy', { locale: ptBR });
  } catch {
    return dateStr;
  }
}

export function formatDateTime(dateStr: string): string {
  try {
    return format(parseISO(dateStr), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR });
  } catch {
    return dateStr;
  }
}

export function timeAgo(dateStr: string): string {
  try {
    return formatDistanceToNow(parseISO(dateStr), { locale: ptBR, addSuffix: true });
  } catch {
    return dateStr;
  }
}

// ── WhatsApp ─────────────────────────────────────────────────────
export function whatsappLink(number: string, message?: string): string {
  const clean = number.replace(/\D/g, '');
  const msg = message ? encodeURIComponent(message) : '';
  return `https://wa.me/${clean}${msg ? `?text=${msg}` : ''}`;
}

// ── URLs ─────────────────────────────────────────────────────────
export function articleUrl(slug: string): string {
  const base = process.env.NEXT_PUBLIC_BASE_PATH || '';
  return `${base}/materia/${slug}`;
}

export function categoryUrl(slug: string): string {
  const base = process.env.NEXT_PUBLIC_BASE_PATH || '';
  return `${base}/categoria/${slug}`;
}

export function siteUrl(path = ''): string {
  const base = process.env.NEXT_PUBLIC_SITE_URL || '';
  return `${base}${path}`;
}

// ── Texto ────────────────────────────────────────────────────────
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).replace(/\s+\S*$/, '') + '…';
}

export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').trim();
}

export function readingTime(content: string): number {
  const words = stripHtml(content).split(/\s+/).length;
  return Math.ceil(words / 200); // ~200 palavras/min
}

// ── Numbers ──────────────────────────────────────────────────────
export function formatViews(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}

// ── Player helpers ───────────────────────────────────────────────
export function getEmbedUrl(streamUrl: string, streamType: string): string {
  if (streamType === 'youtube') {
    // Suporta watch?v=ID e youtu.be/ID
    const match = streamUrl.match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    if (match) return `https://www.youtube.com/embed/${match[1]}?autoplay=1&mute=1`;
  }
  // castr, iframe, soultv, hls — retorna a URL direta
  return streamUrl;
}

// ── Image ────────────────────────────────────────────────────────
export function supabaseImageUrl(path: string, bucket = 'portal-images'): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return `${base}/storage/v1/object/public/${bucket}/${path}`;
}

// ── Preço formatado ──────────────────────────────────────────────
export function formatPrice(price: number | null, type: string): string {
  if (type === 'free') return 'Grátis';
  if (type === 'consult') return 'Consultar';
  if (type === 'negotiable') return price ? `A partir de R$ ${price.toFixed(2)}` : 'A negociar';
  if (price) return `R$ ${price.toFixed(2)}`;
  return '';
}

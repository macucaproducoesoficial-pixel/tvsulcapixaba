// ─────────────────────────────────────────────
// TV Sul Capixaba — Database Types
// ─────────────────────────────────────────────

export type UserRole = 'admin' | 'editor';
export type ArticleStatus = 'draft' | 'review' | 'scheduled' | 'published' | 'archived';
export type StreamType = 'castr' | 'youtube' | 'hls' | 'iframe' | 'soultv';
export type BannerTarget = '_blank' | '_self';
export type PriceType = 'fixed' | 'negotiable' | 'free' | 'consult';
export type ClassifiedStatus = 'pending' | 'active' | 'expired' | 'rejected';
export type PartnerPlan = 'free' | 'basic' | 'premium' | 'featured';

// ─── Profile ─────────────────────────────────
export interface Profile {
  id: string;
  full_name: string;
  avatar_url: string | null;
  role: UserRole;
  bio: string | null;
  active: boolean;
  created_at: string;
  updated_at: string;
}

// ─── Category ────────────────────────────────
export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  color: string;
  icon: string | null;
  display_order: number;
  active: boolean;
  created_at: string;
}

// ─── Article ─────────────────────────────────
export interface Article {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  content: string | null;
  cover_url: string | null;
  cover_alt: string | null;
  category_id: string | null;
  author_id: string | null;
  reviewer_id: string | null;
  status: ArticleStatus;
  published_at: string | null;
  scheduled_at: string | null;
  featured: boolean;
  hero_position: number | null;
  breaking: boolean;
  seo_title: string | null;
  seo_description: string | null;
  og_image_url: string | null;
  views: number;
  created_at: string;
  updated_at: string;
  // Joins
  category?: Category | null;
  author?: Profile | null;
}

export interface ArticleWithRelations extends Article {
  category: Category | null;
  author: Profile | null;
  tags?: Tag[];
  media?: Media[];
}

// ─── Tag ─────────────────────────────────────
export interface Tag {
  id: string;
  name: string;
  slug: string;
}

// ─── Media ───────────────────────────────────
export interface Media {
  id: string;
  article_id: string | null;
  url: string;
  storage_path: string | null;
  type: 'image' | 'video' | 'audio';
  mime_type: string | null;
  caption: string | null;
  alt_text: string | null;
  width: number | null;
  height: number | null;
  file_size: number | null;
  display_order: number;
  created_at: string;
}

// ─── Banner ──────────────────────────────────
export interface BannerPosition {
  key: string;
  label: string;
  description: string | null;
  width: number | null;
  height: number | null;
}

export interface Banner {
  id: string;
  title: string;
  image_url: string;
  link_url: string | null;
  link_target: BannerTarget;
  position_key: string;
  starts_at: string | null;
  ends_at: string | null;
  active: boolean;
  display_order: number;
  impressions: number;
  clicks: number;
  created_at: string;
  position?: BannerPosition;
}

// ─── Live Player ─────────────────────────────
export interface ScheduleItem {
  day: string;       // 'seg' | 'ter' | etc.
  time: string;      // 'HH:MM'
  program: string;
  duration?: number; // minutos
}

export interface LivePlayer {
  id: string;
  title: string;
  subtitle: string | null;
  stream_url: string;
  stream_type: StreamType;
  is_live: boolean;
  show_on_home: boolean;
  schedule_json: ScheduleItem[];
  fallback_youtube_channel: string | null;
  fallback_message: string | null;
  updated_at: string;
}

// ─── Site Settings ───────────────────────────
export interface NavLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface SiteSettings {
  id: string;
  whatsapp_number: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
  youtube_url: string | null;
  twitter_url: string | null;
  tiktok_url: string | null;
  nav_links: NavLink[];
  footer_links: NavLink[];
  about_url: string | null;
  contact_url: string | null;
  advertise_url: string | null;
  privacy_url: string | null;
  terms_url: string | null;
  weather_city: string | null;
  weather_lat: string | null;
  weather_lon: string | null;
  og_image_url: string | null;
  updated_at: string;
}

// ─── Observatory ─────────────────────────────
export interface Observatory {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  color: string;
  icon: string | null;
  cover_url: string | null;
  active: boolean;
  display_order: number;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
}

export interface ObservatoryItem {
  id: string;
  observatory_id: string;
  title: string;
  content: string | null;
  cover_url: string | null;
  source_url: string | null;
  source_name: string | null;
  published_at: string;
  featured: boolean;
  display_order: number;
  created_at: string;
}

// ─── Commercial ──────────────────────────────
export interface CommercialCategory {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  display_order: number;
  active: boolean;
}

export interface CommercialPartner {
  id: string;
  name: string;
  slug: string;
  category_id: string | null;
  description: string | null;
  logo_url: string | null;
  cover_url: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  website_url: string | null;
  instagram_url: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  plan: PartnerPlan;
  featured: boolean;
  active: boolean;
  display_order: number;
  plan_starts_at: string | null;
  plan_ends_at: string | null;
  created_at: string;
  updated_at: string;
  category?: CommercialCategory;
}

export interface Classified {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number | null;
  price_type: PriceType;
  contact_name: string;
  contact_phone: string | null;
  contact_email: string | null;
  contact_whatsapp: string | null;
  city: string | null;
  cover_url: string | null;
  status: ClassifiedStatus;
  featured: boolean;
  expires_at: string | null;
  views: number;
  created_at: string;
}

// ─── Weather API ─────────────────────────────
export interface WeatherData {
  city: string;
  temp: number;
  feels_like: number;
  humidity: number;
  description: string;
  icon: string;
  wind_speed: number;
}

// ─── Admin UI helpers ────────────────────────
export interface PaginatedResponse<T> {
  data: T[];
  count: number;
  page: number;
  per_page: number;
  total_pages: number;
}

export interface AdminStats {
  total_articles: number;
  published_articles: number;
  draft_articles: number;
  total_categories: number;
  total_views: number;
  articles_today: number;
}

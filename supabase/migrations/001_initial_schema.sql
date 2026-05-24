-- ================================================================
-- TV SUL CAPIXABA — SCHEMA COMPLETO
-- Execute este arquivo no Supabase SQL Editor
-- https://app.supabase.com → SQL Editor → New query → Cole e Run
-- ================================================================

-- Habilita extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- busca full-text

-- ================================================================
-- 1. PROFILES (usuários do CMS)
-- ================================================================
CREATE TABLE profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name   TEXT NOT NULL,
  avatar_url  TEXT,
  role        TEXT NOT NULL DEFAULT 'editor' CHECK (role IN ('admin', 'editor')),
  bio         TEXT,
  active      BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Cria perfil automaticamente ao registrar usuário
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'role', 'editor')
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ================================================================
-- 2. CATEGORIES (editorias do portal)
-- ================================================================
CREATE TABLE categories (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          TEXT NOT NULL UNIQUE,
  slug          TEXT NOT NULL UNIQUE,
  description   TEXT,
  color         TEXT NOT NULL DEFAULT '#F97316', -- cor para badge
  icon          TEXT,                             -- nome do ícone lucide
  display_order INT NOT NULL DEFAULT 0,
  active        BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ================================================================
-- 3. ARTICLES (matérias)
-- ================================================================
CREATE TABLE articles (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title           TEXT NOT NULL,
  slug            TEXT NOT NULL UNIQUE,
  subtitle        TEXT,
  content         TEXT,                          -- HTML do TipTap
  cover_url       TEXT,
  cover_alt       TEXT,
  category_id     UUID REFERENCES categories(id) ON DELETE SET NULL,
  author_id       UUID REFERENCES profiles(id) ON DELETE SET NULL,
  reviewer_id     UUID REFERENCES profiles(id) ON DELETE SET NULL,

  -- Status e publicação
  status          TEXT NOT NULL DEFAULT 'draft'
                  CHECK (status IN ('draft','review','scheduled','published','archived')),
  published_at    TIMESTAMPTZ,
  scheduled_at    TIMESTAMPTZ,

  -- Destaques
  featured        BOOLEAN NOT NULL DEFAULT false,
  hero_position   INT,                           -- 0 = manchete principal, 1-4 = destaques laterais
  breaking        BOOLEAN NOT NULL DEFAULT false, -- URGENTE no ticker

  -- SEO
  seo_title       TEXT,
  seo_description TEXT,
  og_image_url    TEXT,

  -- Métricas
  views           BIGINT NOT NULL DEFAULT 0,

  -- Busca full-text
  search_vector   TSVECTOR GENERATED ALWAYS AS (
    to_tsvector('portuguese',
      coalesce(title,'') || ' ' ||
      coalesce(subtitle,'') || ' ' ||
      coalesce(content,'')
    )
  ) STORED,

  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices de busca e performance
CREATE INDEX idx_articles_status        ON articles(status);
CREATE INDEX idx_articles_published_at  ON articles(published_at DESC);
CREATE INDEX idx_articles_category      ON articles(category_id);
CREATE INDEX idx_articles_featured      ON articles(featured) WHERE featured = true;
CREATE INDEX idx_articles_hero          ON articles(hero_position) WHERE hero_position IS NOT NULL;
CREATE INDEX idx_articles_search        ON articles USING GIN(search_vector);
CREATE INDEX idx_articles_slug          ON articles(slug);

-- ================================================================
-- 4. TAGS
-- ================================================================
CREATE TABLE tags (
  id   UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE
);

CREATE TABLE article_tags (
  article_id UUID REFERENCES articles(id) ON DELETE CASCADE,
  tag_id     UUID REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (article_id, tag_id)
);

-- ================================================================
-- 5. MEDIA (imagens e vídeos das matérias)
-- ================================================================
CREATE TABLE media (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  article_id    UUID REFERENCES articles(id) ON DELETE CASCADE,
  url           TEXT NOT NULL,
  storage_path  TEXT,               -- caminho no Supabase Storage
  type          TEXT NOT NULL DEFAULT 'image' CHECK (type IN ('image','video','audio')),
  mime_type     TEXT,
  caption       TEXT,
  alt_text      TEXT,
  width         INT,
  height        INT,
  file_size     BIGINT,
  display_order INT NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ================================================================
-- 6. BANNER POSITIONS (posições fixas do layout)
-- ================================================================
CREATE TABLE banner_positions (
  key         TEXT PRIMARY KEY,
  label       TEXT NOT NULL,
  description TEXT,
  width       INT,
  height      INT
);

INSERT INTO banner_positions (key, label, description, width, height) VALUES
  ('header-top',      'Topo do site',          'Banner antes do header, full-width', 1200, 90),
  ('header-bottom',   'Abaixo do header',      'Banner logo abaixo do menu', 1200, 90),
  ('sidebar-top',     'Sidebar topo',          'Banner lateral superior', 300, 250),
  ('sidebar-mid',     'Sidebar meio',          'Banner lateral meio', 300, 250),
  ('sidebar-bottom',  'Sidebar base',          'Banner lateral inferior', 300, 600),
  ('home-mid',        'Home meio',             'Banner no meio da home', 1200, 250),
  ('article-top',     'Matéria topo',          'Banner no início das matérias', 728, 90),
  ('article-bottom',  'Matéria final',         'Banner ao final das matérias', 728, 90),
  ('ticker',          'Ticker patrocinado',    'Texto patrocinado no ticker', NULL, NULL),
  ('live-overlay',    'Overlay ao vivo',       'Banner sobre o player ao vivo', 728, 90),
  ('mobile-bottom',   'Mobile fixo inferior',  'Banner fixo no mobile', 320, 50);

-- ================================================================
-- 7. BANNERS (conteúdo dos banners)
-- ================================================================
CREATE TABLE banners (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title        TEXT NOT NULL,
  image_url    TEXT NOT NULL,
  link_url     TEXT,
  link_target  TEXT NOT NULL DEFAULT '_blank',
  position_key TEXT NOT NULL REFERENCES banner_positions(key) ON DELETE RESTRICT,
  starts_at    TIMESTAMPTZ,
  ends_at      TIMESTAMPTZ,
  active       BOOLEAN NOT NULL DEFAULT true,
  display_order INT NOT NULL DEFAULT 0,
  impressions  BIGINT NOT NULL DEFAULT 0,
  clicks       BIGINT NOT NULL DEFAULT 0,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ================================================================
-- 8. LIVE PLAYERS (configuração do player ao vivo)
-- ================================================================
CREATE TABLE live_players (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title        TEXT NOT NULL DEFAULT 'TV Marataízes Ao Vivo',
  subtitle     TEXT DEFAULT 'AO VIVO AGORA • TV MARATAÍZES',
  stream_url   TEXT NOT NULL DEFAULT 'https://player.castr.com/live_809e4d1087af11f092f8f727f1f0bfd4',
  stream_type  TEXT NOT NULL DEFAULT 'castr'
               CHECK (stream_type IN ('castr','youtube','hls','iframe','soultv')),
  is_live      BOOLEAN NOT NULL DEFAULT true,
  show_on_home BOOLEAN NOT NULL DEFAULT true,
  schedule_json JSONB DEFAULT '[]',   -- grade de programação
  fallback_youtube_channel TEXT,      -- canal YouTube para últimos vídeos
  fallback_message TEXT DEFAULT 'A transmissão está offline no momento. Confira nossa programação.',
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Player padrão
INSERT INTO live_players (id, title, subtitle, stream_url, stream_type, is_live, show_on_home)
VALUES (
  uuid_generate_v4(),
  'TV Marataízes Ao Vivo',
  'AO VIVO AGORA • TV MARATAÍZES',
  'https://player.castr.com/live_809e4d1087af11f092f8f727f1f0bfd4',
  'castr',
  true,
  true
);

-- ================================================================
-- 9. SITE SETTINGS (configurações globais)
-- ================================================================
CREATE TABLE site_settings (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  -- Contato
  whatsapp_number       TEXT DEFAULT '5528999999999',
  phone                 TEXT,
  email                 TEXT,
  address               TEXT,
  -- Redes sociais
  instagram_url         TEXT,
  facebook_url          TEXT,
  youtube_url           TEXT,
  twitter_url           TEXT,
  tiktok_url            TEXT,
  -- Links do menu (JSON array)
  nav_links             JSONB DEFAULT '[]',
  -- Links do footer (JSON array)
  footer_links          JSONB DEFAULT '[]',
  -- Links institucionais
  about_url             TEXT,
  contact_url           TEXT,
  advertise_url         TEXT,
  privacy_url           TEXT,
  terms_url             TEXT,
  -- Clima
  weather_city          TEXT DEFAULT 'Marataizes',
  weather_lat           TEXT DEFAULT '-21.0489',
  weather_lon           TEXT DEFAULT '-40.8217',
  -- SEO global
  og_image_url          TEXT,
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Configuração padrão
INSERT INTO site_settings (whatsapp_number, weather_city, weather_lat, weather_lon)
VALUES ('5528999999999', 'Marataizes', '-21.0489', '-40.8217');

-- ================================================================
-- 10. OBSERVATORIES (módulo replicável)
-- ================================================================
CREATE TABLE observatories (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title       TEXT NOT NULL,
  slug        TEXT NOT NULL UNIQUE,
  description TEXT,
  color       TEXT NOT NULL DEFAULT '#F97316',
  icon        TEXT DEFAULT 'eye',
  cover_url   TEXT,
  active      BOOLEAN NOT NULL DEFAULT true,
  display_order INT NOT NULL DEFAULT 0,
  -- SEO
  seo_title       TEXT,
  seo_description TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE observatory_items (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  observatory_id UUID NOT NULL REFERENCES observatories(id) ON DELETE CASCADE,
  title          TEXT NOT NULL,
  content        TEXT,
  cover_url      TEXT,
  source_url     TEXT,
  source_name    TEXT,
  published_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  featured       BOOLEAN NOT NULL DEFAULT false,
  display_order  INT NOT NULL DEFAULT 0,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Observatórios padrão
INSERT INTO observatories (title, slug, description, color, icon) VALUES
  ('Observatório da Saúde',     'saude',     'Monitoramento de saúde pública do Sul do ES', '#EF4444', 'heart-pulse'),
  ('Observatório da Cidade',    'cidade',    'Obras, infraestrutura e gestão urbana',        '#3B82F6', 'building'),
  ('Observatório do Transporte','transporte','Mobilidade e transporte público regional',     '#8B5CF6', 'bus');

-- ================================================================
-- 11. GUIA COMERCIAL (tabelas comerciais desde o início)
-- ================================================================

-- Categorias do guia
CREATE TABLE commercial_categories (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          TEXT NOT NULL UNIQUE,
  slug          TEXT NOT NULL UNIQUE,
  icon          TEXT,
  display_order INT NOT NULL DEFAULT 0,
  active        BOOLEAN NOT NULL DEFAULT true
);

INSERT INTO commercial_categories (name, slug, icon, display_order) VALUES
  ('Restaurantes & Bares',  'onde-comer',   'utensils',      1),
  ('Serviços',              'servicos',     'briefcase',     2),
  ('Saúde',                 'saude',        'heart',         3),
  ('Educação',              'educacao',     'graduation-cap',4),
  ('Comércio',              'comercio',     'shopping-bag',  5),
  ('Turismo & Lazer',       'turismo',      'map-pin',       6),
  ('Imóveis',               'imoveis',      'home',          7),
  ('Tecnologia',            'tecnologia',   'laptop',        8);

-- Parceiros / anunciantes
CREATE TABLE commercial_partners (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name            TEXT NOT NULL,
  slug            TEXT NOT NULL UNIQUE,
  category_id     UUID REFERENCES commercial_categories(id) ON DELETE SET NULL,
  description     TEXT,
  logo_url        TEXT,
  cover_url       TEXT,
  phone           TEXT,
  whatsapp        TEXT,
  email           TEXT,
  website_url     TEXT,
  instagram_url   TEXT,
  address         TEXT,
  city            TEXT DEFAULT 'Marataízes',
  state           TEXT DEFAULT 'ES',
  -- Plano comercial
  plan            TEXT NOT NULL DEFAULT 'free'
                  CHECK (plan IN ('free','basic','premium','featured')),
  featured        BOOLEAN NOT NULL DEFAULT false,
  active          BOOLEAN NOT NULL DEFAULT true,
  display_order   INT NOT NULL DEFAULT 0,
  -- Validade do plano
  plan_starts_at  TIMESTAMPTZ,
  plan_ends_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Planos de publicidade
CREATE TABLE advertising_plans (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL,
  slug        TEXT NOT NULL UNIQUE,
  description TEXT,
  price       NUMERIC(10,2),
  duration_days INT,
  features    JSONB DEFAULT '[]',
  active      BOOLEAN NOT NULL DEFAULT true,
  display_order INT NOT NULL DEFAULT 0
);

INSERT INTO advertising_plans (name, slug, description, price, duration_days, features) VALUES
  ('Gratuito',   'free',     'Listagem básica no guia',                    0,    NULL, '["Listagem no guia","Nome e categoria"]'),
  ('Básico',     'basic',    'Visibilidade aumentada',                     99,   30,   '["Logo","Telefone","Endereço","Site","Destaque na categoria"]'),
  ('Premium',    'premium',  'Máxima visibilidade',                        199,  30,   '["Tudo do Básico","Banner sidebar","Post patrocinado","WhatsApp destacado","Fotos da galeria"]'),
  ('Destaque',   'featured', 'Parceiro destaque — posição privilegiada',   399,  30,   '["Tudo do Premium","Banner home","Logo no header","Selo Parceiro Oficial","Relatório mensal"]');

-- Classificados
CREATE TABLE classifieds (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title       TEXT NOT NULL,
  description TEXT NOT NULL,
  category    TEXT NOT NULL,
  price       NUMERIC(12,2),
  price_type  TEXT DEFAULT 'fixed' CHECK (price_type IN ('fixed','negotiable','free','consult')),
  contact_name  TEXT NOT NULL,
  contact_phone TEXT,
  contact_email TEXT,
  contact_whatsapp TEXT,
  city        TEXT DEFAULT 'Marataízes',
  cover_url   TEXT,
  status      TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','expired','rejected')),
  featured    BOOLEAN NOT NULL DEFAULT false,
  expires_at  TIMESTAMPTZ,
  views       BIGINT NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ================================================================
-- 12. ROW LEVEL SECURITY (RLS)
-- ================================================================

-- Habilita RLS em todas as tabelas
ALTER TABLE profiles           ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories         ENABLE ROW LEVEL SECURITY;
ALTER TABLE articles           ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags               ENABLE ROW LEVEL SECURITY;
ALTER TABLE article_tags       ENABLE ROW LEVEL SECURITY;
ALTER TABLE media              ENABLE ROW LEVEL SECURITY;
ALTER TABLE banners            ENABLE ROW LEVEL SECURITY;
ALTER TABLE banner_positions   ENABLE ROW LEVEL SECURITY;
ALTER TABLE live_players       ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings      ENABLE ROW LEVEL SECURITY;
ALTER TABLE observatories      ENABLE ROW LEVEL SECURITY;
ALTER TABLE observatory_items  ENABLE ROW LEVEL SECURITY;
ALTER TABLE commercial_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE commercial_partners   ENABLE ROW LEVEL SECURITY;
ALTER TABLE advertising_plans     ENABLE ROW LEVEL SECURITY;
ALTER TABLE classifieds           ENABLE ROW LEVEL SECURITY;

-- Helper: pega role do usuário logado
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT LANGUAGE sql SECURITY DEFINER STABLE AS $$
  SELECT role FROM profiles WHERE id = auth.uid()
$$;

-- ── LEITURA PÚBLICA ───────────────────────────────────────────────

-- Categorias ativas: leitura pública
CREATE POLICY "categorias_leitura_publica" ON categories
  FOR SELECT USING (active = true);

-- Matérias publicadas: leitura pública
CREATE POLICY "materias_leitura_publica" ON articles
  FOR SELECT USING (status = 'published' AND published_at <= NOW());

-- Tags: leitura pública
CREATE POLICY "tags_leitura_publica" ON tags FOR SELECT USING (true);
CREATE POLICY "article_tags_leitura_publica" ON article_tags FOR SELECT USING (true);

-- Media: leitura pública
CREATE POLICY "media_leitura_publica" ON media FOR SELECT USING (true);

-- Banners ativos: leitura pública
CREATE POLICY "banners_leitura_publica" ON banners
  FOR SELECT USING (
    active = true
    AND (starts_at IS NULL OR starts_at <= NOW())
    AND (ends_at IS NULL OR ends_at >= NOW())
  );

-- Banner positions: leitura pública
CREATE POLICY "banner_positions_leitura_publica" ON banner_positions FOR SELECT USING (true);

-- Player ao vivo: leitura pública
CREATE POLICY "live_leitura_publica" ON live_players FOR SELECT USING (true);

-- Configurações do site: leitura pública
CREATE POLICY "settings_leitura_publica" ON site_settings FOR SELECT USING (true);

-- Observatórios ativos: leitura pública
CREATE POLICY "observatorios_leitura_publica" ON observatories
  FOR SELECT USING (active = true);
CREATE POLICY "observatory_items_leitura_publica" ON observatory_items FOR SELECT USING (true);

-- Guia comercial: leitura pública
CREATE POLICY "commercial_categories_pub" ON commercial_categories FOR SELECT USING (active = true);
CREATE POLICY "commercial_partners_pub" ON commercial_partners FOR SELECT USING (active = true);
CREATE POLICY "advertising_plans_pub" ON advertising_plans FOR SELECT USING (active = true);
CREATE POLICY "classifieds_pub" ON classifieds FOR SELECT USING (status = 'active');

-- ── ESCRITA — ADMIN & EDITOR ──────────────────────────────────────

-- Profiles: usuário vê/edita o próprio; admin vê todos
CREATE POLICY "profiles_self" ON profiles
  FOR SELECT USING (id = auth.uid() OR get_user_role() = 'admin');
CREATE POLICY "profiles_self_update" ON profiles
  FOR UPDATE USING (id = auth.uid() OR get_user_role() = 'admin');

-- Categorias: admin gerencia
CREATE POLICY "categorias_admin_all" ON categories
  FOR ALL USING (get_user_role() = 'admin');

-- Matérias: editor e admin
CREATE POLICY "materias_staff_select" ON articles
  FOR SELECT USING (get_user_role() IN ('admin', 'editor'));
CREATE POLICY "materias_editor_insert" ON articles
  FOR INSERT WITH CHECK (get_user_role() IN ('admin', 'editor'));
CREATE POLICY "materias_editor_update" ON articles
  FOR UPDATE USING (
    get_user_role() = 'admin'
    OR (get_user_role() = 'editor' AND author_id = auth.uid())
  );
CREATE POLICY "materias_admin_delete" ON articles
  FOR DELETE USING (get_user_role() = 'admin');

-- Media: editor e admin
CREATE POLICY "media_staff_all" ON media
  FOR ALL USING (get_user_role() IN ('admin', 'editor'));

-- Banners: somente admin
CREATE POLICY "banners_admin_all" ON banners
  FOR ALL USING (get_user_role() = 'admin');
CREATE POLICY "banner_positions_admin_all" ON banner_positions
  FOR ALL USING (get_user_role() = 'admin');

-- Live player: somente admin
CREATE POLICY "live_admin_all" ON live_players
  FOR ALL USING (get_user_role() = 'admin');

-- Settings: somente admin
CREATE POLICY "settings_admin_all" ON site_settings
  FOR ALL USING (get_user_role() = 'admin');

-- Observatórios: somente admin
CREATE POLICY "observatorios_admin_all" ON observatories
  FOR ALL USING (get_user_role() = 'admin');
CREATE POLICY "observatory_items_admin_all" ON observatory_items
  FOR ALL USING (get_user_role() = 'admin');

-- Guia comercial: somente admin
CREATE POLICY "commercial_admin_all" ON commercial_partners
  FOR ALL USING (get_user_role() = 'admin');
CREATE POLICY "commercial_categories_admin" ON commercial_categories
  FOR ALL USING (get_user_role() = 'admin');
CREATE POLICY "classifieds_admin_all" ON classifieds
  FOR ALL USING (get_user_role() = 'admin');
CREATE POLICY "classifieds_insert_pub" ON classifieds
  FOR INSERT WITH CHECK (true); -- qualquer um pode enviar classificado (status pending)
CREATE POLICY "advertising_plans_admin" ON advertising_plans
  FOR ALL USING (get_user_role() = 'admin');

-- ================================================================
-- 13. SEED — categorias editoriais
-- ================================================================
INSERT INTO categories (name, slug, color, display_order) VALUES
  ('Marataízes',          'marataizes',          '#F97316', 1),
  ('Itapemirim',          'itapemirim',           '#EF4444', 2),
  ('Presidente Kennedy',  'presidente-kennedy',   '#8B5CF6', 3),
  ('Piúma',               'piuma',                '#06B6D4', 4),
  ('Anchieta',            'anchieta',             '#10B981', 5),
  ('Cachoeiro',           'cachoeiro',            '#F59E0B', 6),
  ('Sul Capixaba',        'sul-capixaba',         '#6366F1', 7),
  ('Política',            'politica',             '#DC2626', 8),
  ('Polícia',             'policia',              '#1D4ED8', 9),
  ('Saúde',               'saude',                '#059669', 10),
  ('Turismo',             'turismo',              '#D97706', 11),
  ('Cultura',             'cultura',              '#7C3AED', 12),
  ('Economia',            'economia',             '#0369A1', 13),
  ('TV / Vídeos',         'tv-videos',            '#C2570A', 14);

-- ================================================================
-- 14. STORAGE BUCKETS (rode no Supabase Storage)
-- ================================================================
-- Criar manualmente no painel Supabase → Storage → New bucket:
--
-- Bucket: "portal-images"   → Public: SIM
-- Bucket: "portal-banners"  → Public: SIM
-- Bucket: "portal-logos"    → Public: SIM
-- Bucket: "portal-docs"     → Public: NÃO
--
-- Ou use a SQL abaixo (requer permissão de storage admin):
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('portal-images',  'portal-images',  true, 10485760, ARRAY['image/jpeg','image/png','image/webp','image/gif']),
  ('portal-banners', 'portal-banners', true, 5242880,  ARRAY['image/jpeg','image/png','image/webp']),
  ('portal-logos',   'portal-logos',   true, 2097152,  ARRAY['image/jpeg','image/png','image/webp','image/svg+xml'])
ON CONFLICT (id) DO NOTHING;

-- Storage policies
CREATE POLICY "portal_images_public_read" ON storage.objects
  FOR SELECT USING (bucket_id IN ('portal-images','portal-banners','portal-logos'));

CREATE POLICY "portal_images_auth_upload" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id IN ('portal-images','portal-banners','portal-logos')
    AND auth.role() = 'authenticated'
  );

CREATE POLICY "portal_images_auth_delete" ON storage.objects
  FOR DELETE USING (
    bucket_id IN ('portal-images','portal-banners','portal-logos')
    AND auth.role() = 'authenticated'
  );

-- ================================================================
-- FIM DO SCHEMA
-- ================================================================

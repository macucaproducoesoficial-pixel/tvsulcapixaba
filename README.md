# TV Sul Capixaba — Portal de Notícias

Portal de notícias regionais do Sul do Espírito Santo. Construído com Next.js 14, Supabase e Tailwind CSS.

---

## 🚀 Setup completo do zero

### 1. Clonar e instalar dependências

```bash
git clone https://github.com/Raulgrecco/twitch-marataizes.git
cd twitch-marataizes
npm install
```

---

### 2. Criar projeto no Supabase

1. Acesse [app.supabase.com](https://app.supabase.com) e faça login
2. Clique em **New project**
3. Dê o nome: `tv-sul-capixaba`
4. Escolha uma senha forte para o banco
5. Região: **South America (São Paulo)** — menor latência para o ES
6. Clique em **Create new project** e aguarde ~2 minutos

---

### 3. Executar o schema SQL

1. No painel do Supabase, acesse **SQL Editor**
2. Clique em **New query**
3. Abra o arquivo `supabase/migrations/001_initial_schema.sql`
4. Cole o conteúdo completo
5. Clique em **Run** (Ctrl+Enter)
6. Aguarde — a mensagem `Success` confirma que tudo criou corretamente

**O que o schema cria automaticamente:**
- ✅ Todas as tabelas (artigos, categorias, banners, observatórios, comercial...)
- ✅ RLS (Row Level Security) configurado
- ✅ 14 categorias editoriais
- ✅ 3 observatórios padrão (Saúde, Cidade, Transporte)
- ✅ 8 categorias do guia comercial
- ✅ 4 planos de publicidade
- ✅ Player ao vivo configurado (Castr TV Marataízes)
- ✅ Configurações iniciais do site
- ✅ Posições de banners (11 posições)

---

### 4. Criar os buckets de Storage

1. No Supabase, acesse **Storage**
2. Clique em **New bucket** para cada um abaixo:

| Bucket | Public | Tamanho máx |
|--------|--------|-------------|
| `portal-images` | ✅ Sim | 10MB |
| `portal-banners` | ✅ Sim | 5MB |
| `portal-logos` | ✅ Sim | 2MB |

> **Atenção:** Marque **Public bucket: ON** para cada um — sem isso as imagens não carregam no portal.

---

### 5. Criar o primeiro usuário admin

1. No Supabase, acesse **Authentication → Users**
2. Clique em **Invite user** (ou **Add user**)
3. Digite o e-mail do administrador
4. Clique em **Send invite** (ou defina uma senha)
5. O usuário receberá um e-mail para definir a senha

**Depois que o usuário fizer login pela primeira vez:**

6. Acesse **Table Editor → profiles**
7. Encontre o usuário criado
8. Altere a coluna `role` de `editor` para `admin`
9. Clique em **Save**

> A partir daí, o usuário tem acesso total ao painel admin.

---

### 6. Copiar a logo

```bash
# Copie a logo para a pasta public
cp /caminho/para/logoTVSulCapixaba.png public/logo/logoTVSulCapixaba.png
```

Ou no Windows/Mac: copie o arquivo `logoTVSulCapixaba.png` para a pasta `public/logo/`

---

### 7. Configurar variáveis de ambiente

```bash
cp .env.example .env.local
```

Edite o `.env.local` com suas credenciais:

```env
# No Supabase: Settings → API
NEXT_PUBLIC_SUPABASE_URL=https://SEU_PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...  # anon key
SUPABASE_SERVICE_ROLE_KEY=eyJ...      # service_role key (nunca expor no frontend)

# Site
NEXT_PUBLIC_SITE_URL=https://tvmarataizes.digital/tvsulcapixaba
NEXT_PUBLIC_BASE_PATH=/tvsulcapixaba

# Clima (opcional mas recomendado)
# Cadastro gratuito em openweathermap.org/api
NEXT_PUBLIC_WEATHER_API_KEY=sua_chave_aqui

# WhatsApp (sem formatação)
NEXT_PUBLIC_WHATSAPP_NUMBER=5528999999999
```

---

### 8. Rodar em desenvolvimento

```bash
npm run dev
```

Acesse:
- **Portal:** http://localhost:3000/tvsulcapixaba
- **Admin:** http://localhost:3000/tvsulcapixaba/admin/login

---

## 🌐 Deploy na Vercel

1. Acesse [vercel.com](https://vercel.com) e conecte seu GitHub
2. Importe o repositório `twitch-marataizes`
3. Em **Environment Variables**, adicione todas as variáveis do `.env.local`
4. Em **Settings → General**:
   - Framework: `Next.js`
   - Root Directory: `.` (raiz do projeto)
5. Clique em **Deploy**

**Para migrar para tvsulcapixaba.com.br:**
- No Vercel, altere `NEXT_PUBLIC_BASE_PATH` para vazio (ou remova)
- Altere `NEXT_PUBLIC_SITE_URL` para `https://tvsulcapixaba.com.br`
- Configure o DNS do domínio apontando para a Vercel
- **Zero código alterado** ✅

---

## 📁 Estrutura do projeto

```
src/
├── app/
│   ├── page.tsx              # Home do portal
│   ├── materia/[slug]/       # Página de matéria
│   ├── categoria/[slug]/     # Listagem por categoria
│   ├── ao-vivo/             # Player TV ao vivo
│   ├── busca/               # Busca full-text
│   ├── observatorios/[slug]/ # Observatórios modulares
│   ├── admin/               # CMS administrativo
│   │   ├── login/           # Login
│   │   ├── materias/        # CRUD de matérias
│   │   ├── banners/         # Gestão de banners
│   │   ├── categorias/      # Gestão de categorias
│   │   ├── destaques/       # Destaques da home
│   │   ├── ao-vivo/         # Configurar player
│   │   ├── observatorios/   # Gestão de observatórios
│   │   ├── usuarios/        # Gestão de usuários
│   │   └── configuracoes/   # Configurações do site
│   ├── sitemap.ts           # Sitemap dinâmico
│   └── robots.ts            # robots.txt dinâmico
├── components/
│   ├── admin/               # Componentes do CMS
│   ├── home/                # Componentes da home
│   ├── layout/              # Header, Footer
│   └── ads/                 # Banners de publicidade
├── lib/
│   ├── supabase/            # Clientes Supabase
│   ├── queries/             # Queries do banco
│   └── utils.ts             # Utilitários
└── types/index.ts           # Tipos TypeScript
```

---

## 🎯 Funcionalidades da Fase 1

| Feature | Status |
|---------|--------|
| Home page com hero, ticker, player ao vivo | ✅ |
| Página de matéria com SEO completo | ✅ |
| Listagem por categoria | ✅ |
| Busca full-text em português | ✅ |
| TV ao vivo (Castr + suporte YouTube/HLS/iframe) | ✅ |
| Observatórios modulares | ✅ |
| Admin login (Supabase Auth) | ✅ |
| CRUD completo de matérias | ✅ |
| Editor TipTap com upload de imagens | ✅ |
| Destaques da home editáveis | ✅ |
| Banners com posições fixas | ✅ |
| Categorias editáveis | ✅ |
| Player ao vivo configurável via admin | ✅ |
| Configurações de site (WhatsApp, redes) | ✅ |
| Usuários (admin/editor) | ✅ |
| Observatórios via admin | ✅ |
| Sitemap.xml dinâmico | ✅ |
| robots.txt | ✅ |
| OG tags + Schema.org NewsArticle | ✅ |
| ISR (revalidação automática) | ✅ |
| basePath configurável | ✅ |
| CI/CD GitHub Actions | ✅ |

---

## 📺 Player ao vivo padrão

URL Castr: `https://player.castr.com/live_809e4d1087af11f092f8f727f1f0bfd4`

Para trocar sem alterar código: **Admin → TV Ao Vivo → Tipo de player → URL**.

Suporte atual: Castr · YouTube · HLS/M3U8 · iframe genérico · Soul TV

---

## 🔑 Variáveis de ambiente obrigatórias

| Variável | Descrição |
|----------|-----------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave anon do Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave service_role (só no server) |
| `NEXT_PUBLIC_SITE_URL` | URL completa do site |
| `NEXT_PUBLIC_BASE_PATH` | Prefixo de rota (ex: `/tvsulcapixaba`) |

---

Desenvolvido para TV Sul Capixaba — Sul do Espírito Santo 📺

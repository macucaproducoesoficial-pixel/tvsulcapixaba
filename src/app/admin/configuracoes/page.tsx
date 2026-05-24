'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import { Save, Globe, Phone, Share2, MapPin, Eye } from 'lucide-react';

export default function AdminConfiguracoesPage() {
  const [loading, setLoading] = useState(true);
  const [saving,  setSaving]  = useState(false);
  const [id,      setId]      = useState<string | null>(null);

  const [whatsapp,   setWhatsapp]   = useState('');
  const [phone,      setPhone]      = useState('');
  const [email,      setEmail]      = useState('');
  const [address,    setAddress]    = useState('');
  const [instagram,  setInstagram]  = useState('');
  const [facebook,   setFacebook]   = useState('');
  const [youtube,    setYoutube]    = useState('');
  const [twitter,    setTwitter]    = useState('');
  const [tiktok,     setTiktok]     = useState('');
  const [aboutUrl,   setAboutUrl]   = useState('');
  const [contactUrl, setContactUrl] = useState('');
  const [privacyUrl, setPrivacyUrl] = useState('');
  const [weatherCity,setWeatherCity]= useState('Marataizes');
  const [weatherLat, setWeatherLat] = useState('-21.0489');
  const [weatherLon, setWeatherLon] = useState('-40.8217');

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const { data } = await supabase.from('site_settings').select('*').single();
      if (data) {
        setId(data.id);
        setWhatsapp(data.whatsapp_number ?? '');
        setPhone(data.phone ?? '');
        setEmail(data.email ?? '');
        setAddress(data.address ?? '');
        setInstagram(data.instagram_url ?? '');
        setFacebook(data.facebook_url ?? '');
        setYoutube(data.youtube_url ?? '');
        setTwitter(data.twitter_url ?? '');
        setTiktok(data.tiktok_url ?? '');
        setAboutUrl(data.about_url ?? '');
        setContactUrl(data.contact_url ?? '');
        setPrivacyUrl(data.privacy_url ?? '');
        setWeatherCity(data.weather_city ?? 'Marataizes');
        setWeatherLat(data.weather_lat ?? '-21.0489');
        setWeatherLon(data.weather_lon ?? '-40.8217');
      }
      setLoading(false);
    })();
  }, []);

  async function handleSave() {
    setSaving(true);
    const supabase = createClient();
    const payload = {
      whatsapp_number: whatsapp || null,
      phone: phone || null,
      email: email || null,
      address: address || null,
      instagram_url: instagram || null,
      facebook_url: facebook || null,
      youtube_url: youtube || null,
      twitter_url: twitter || null,
      tiktok_url: tiktok || null,
      about_url: aboutUrl || null,
      contact_url: contactUrl || null,
      privacy_url: privacyUrl || null,
      weather_city: weatherCity,
      weather_lat: weatherLat,
      weather_lon: weatherLon,
      updated_at: new Date().toISOString(),
    };
    if (id) {
      await supabase.from('site_settings').update(payload).eq('id', id);
    } else {
      await supabase.from('site_settings').insert(payload);
    }
    toast.success('Configurações salvas!');
    setSaving(false);
  }

  const Section = ({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children: React.ReactNode }) => (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
      <h2 className="font-semibold text-gray-900 flex items-center gap-2">
        <Icon size={18} className="text-brand-orange" /> {title}
      </h2>
      {children}
    </div>
  );

  const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div>
      <label className="admin-label">{label}</label>
      {children}
    </div>
  );

  if (loading) return (
    <div className="p-8 flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-brand-orange border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="p-6 lg:p-8 max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Configurações do Site</h1>
          <p className="text-gray-500 text-sm mt-0.5">Links institucionais, redes sociais e contato</p>
        </div>
        <button onClick={handleSave} disabled={saving} className="btn-primary gap-2">
          <Save size={16} /> {saving ? 'Salvando...' : 'Salvar tudo'}
        </button>
      </div>

      <div className="space-y-5">
        <Section icon={Phone} title="Contato">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="WhatsApp (com DDI, ex: 5528999999999)">
              <input type="tel" value={whatsapp} onChange={e => setWhatsapp(e.target.value)}
                placeholder="5528999999999" className="admin-input" />
            </Field>
            <Field label="Telefone">
              <input type="tel" value={phone} onChange={e => setPhone(e.target.value)}
                placeholder="(28) 9999-9999" className="admin-input" />
            </Field>
            <Field label="E-mail">
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="contato@tvsulcapixaba.com.br" className="admin-input" />
            </Field>
            <Field label="Endereço">
              <input type="text" value={address} onChange={e => setAddress(e.target.value)}
                placeholder="Rua, nº, Cidade - ES" className="admin-input" />
            </Field>
          </div>
        </Section>

        <Section icon={Share2} title="Redes Sociais">
          <div className="space-y-3">
            {[
              { label: 'Instagram', value: instagram, set: setInstagram, ph: 'https://instagram.com/tvsulcapixaba' },
              { label: 'Facebook',  value: facebook,  set: setFacebook,  ph: 'https://facebook.com/tvsulcapixaba' },
              { label: 'YouTube',   value: youtube,   set: setYoutube,   ph: 'https://youtube.com/@tvsulcapixaba' },
              { label: 'Twitter/X', value: twitter,   set: setTwitter,   ph: 'https://twitter.com/tvsulcapixaba' },
              { label: 'TikTok',    value: tiktok,    set: setTiktok,    ph: 'https://tiktok.com/@tvsulcapixaba' },
            ].map(r => (
              <Field key={r.label} label={r.label}>
                <input type="url" value={r.value} onChange={e => r.set(e.target.value)}
                  placeholder={r.ph} className="admin-input text-sm" />
              </Field>
            ))}
          </div>
        </Section>

        <Section icon={Globe} title="Links Institucionais">
          <div className="space-y-3">
            {[
              { label: 'Sobre nós',         value: aboutUrl,   set: setAboutUrl,   ph: '/sobre' },
              { label: 'Contato',           value: contactUrl, set: setContactUrl, ph: '/contato' },
              { label: 'Política de privacidade', value: privacyUrl, set: setPrivacyUrl, ph: '/privacidade' },
            ].map(r => (
              <Field key={r.label} label={r.label}>
                <input type="text" value={r.value} onChange={e => r.set(e.target.value)}
                  placeholder={r.ph} className="admin-input text-sm" />
              </Field>
            ))}
          </div>
        </Section>

        <Section icon={MapPin} title="Clima">
          <p className="text-xs text-gray-500">Configure a cidade para o widget de clima no topo do site. Use coordenadas para máxima precisão.</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label="Cidade">
              <input type="text" value={weatherCity} onChange={e => setWeatherCity(e.target.value)}
                placeholder="Marataizes" className="admin-input" />
            </Field>
            <Field label="Latitude">
              <input type="text" value={weatherLat} onChange={e => setWeatherLat(e.target.value)}
                placeholder="-21.0489" className="admin-input font-mono text-sm" />
            </Field>
            <Field label="Longitude">
              <input type="text" value={weatherLon} onChange={e => setWeatherLon(e.target.value)}
                placeholder="-40.8217" className="admin-input font-mono text-sm" />
            </Field>
          </div>
          <p className="text-xs text-gray-400">
            Requer chave da API OpenWeatherMap (gratuita) em <code className="bg-gray-100 px-1 rounded">NEXT_PUBLIC_WEATHER_API_KEY</code> no .env.local
          </p>
        </Section>

        <div className="flex justify-end">
          <button onClick={handleSave} disabled={saving} className="btn-primary gap-2">
            <Save size={16} /> {saving ? 'Salvando...' : 'Salvar configurações'}
          </button>
        </div>
      </div>
    </div>
  );
}

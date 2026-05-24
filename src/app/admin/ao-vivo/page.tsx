'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import { Save, Radio, ExternalLink } from 'lucide-react';
import type { LivePlayer, StreamType } from '@/types';

export default function AdminLivePlayerPage() {
  const [player, setPlayer]   = useState<LivePlayer | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving,  setSaving]  = useState(false);

  const [title,    setTitle]    = useState('TV Marataízes Ao Vivo');
  const [subtitle, setSubtitle] = useState('AO VIVO AGORA • TV MARATAÍZES');
  const [url,      setUrl]      = useState('https://player.castr.com/live_809e4d1087af11f092f8f727f1f0bfd4');
  const [type,     setType]     = useState<StreamType>('castr');
  const [isLive,   setIsLive]   = useState(true);
  const [showHome, setShowHome] = useState(true);
  const [fallback, setFallback] = useState('');
  const [ytChannel,setYtChannel]= useState('');

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const { data } = await supabase.from('live_players').select('*').order('updated_at', { ascending: false }).limit(1).single();
      if (data) {
        setPlayer(data as LivePlayer);
        setTitle(data.title);
        setSubtitle(data.subtitle ?? '');
        setUrl(data.stream_url);
        setType(data.stream_type as StreamType);
        setIsLive(data.is_live);
        setShowHome(data.show_on_home);
        setFallback(data.fallback_message ?? '');
        setYtChannel(data.fallback_youtube_channel ?? '');
      }
      setLoading(false);
    })();
  }, []);

  async function handleSave() {
    setSaving(true);
    const supabase = createClient();
    const payload = {
      title, subtitle, stream_url: url, stream_type: type,
      is_live: isLive, show_on_home: showHome,
      fallback_message: fallback, fallback_youtube_channel: ytChannel,
      updated_at: new Date().toISOString(),
    };
    if (player) {
      await supabase.from('live_players').update(payload).eq('id', player.id);
    } else {
      await supabase.from('live_players').insert(payload);
    }
    toast.success('Player ao vivo atualizado!');
    setSaving(false);
  }

  const streamTypes: { value: StreamType; label: string; desc: string }[] = [
    { value: 'castr',   label: 'Castr',          desc: 'URL do embed Castr (player.castr.com/...)' },
    { value: 'youtube', label: 'YouTube',         desc: 'URL do YouTube (youtube.com/watch?v=... ou youtu.be/...)' },
    { value: 'hls',     label: 'HLS / M3U8',     desc: 'URL direta de stream HLS (.m3u8)' },
    { value: 'iframe',  label: 'Iframe genérico', desc: 'Qualquer URL incorporável via iframe' },
    { value: 'soultv',  label: 'Soul TV',         desc: 'URL do player Soul TV' },
  ];

  if (loading) return (
    <div className="p-8 flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-brand-orange border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="p-6 lg:p-8 max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Radio className="text-red-500" /> TV Ao Vivo
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">Configure o player de transmissão ao vivo do portal</p>
        </div>
        <button onClick={handleSave} disabled={saving} className="btn-primary gap-2">
          <Save size={16} /> {saving ? 'Salvando...' : 'Salvar'}
        </button>
      </div>

      <div className="space-y-5">
        {/* Status */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Status da transmissão</h2>
          <div className="flex gap-6">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" checked={isLive} onChange={e => setIsLive(e.target.checked)}
                className="w-5 h-5 accent-red-500" />
              <span className="font-medium text-gray-700">
                {isLive ? '🔴 AO VIVO' : '⚫ OFFLINE'}
              </span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" checked={showHome} onChange={e => setShowHome(e.target.checked)}
                className="w-5 h-5 accent-brand-orange" />
              <span className="text-sm text-gray-700">Exibir player na home</span>
            </label>
          </div>
          <p className="text-xs text-gray-400">
            Quando OFFLINE, o portal exibe a mensagem de fallback e o link do YouTube (se configurado).
          </p>
        </div>

        {/* Textos */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Textos</h2>
          <div>
            <label className="admin-label">Título do player</label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="admin-input" />
          </div>
          <div>
            <label className="admin-label">Subtítulo / Tag line</label>
            <input type="text" value={subtitle} onChange={e => setSubtitle(e.target.value)} className="admin-input" />
          </div>
        </div>

        {/* Stream */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Fonte da transmissão</h2>
          <div>
            <label className="admin-label">Tipo de player</label>
            <select value={type} onChange={e => setType(e.target.value as StreamType)} className="admin-input">
              {streamTypes.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            <p className="text-xs text-gray-400 mt-1">
              {streamTypes.find(t => t.value === type)?.desc}
            </p>
          </div>
          <div>
            <label className="admin-label">URL da transmissão</label>
            <div className="flex gap-2">
              <input type="url" value={url} onChange={e => setUrl(e.target.value)}
                placeholder="https://..."
                className="admin-input flex-1 font-mono text-sm" />
              <a href={url} target="_blank" rel="noopener noreferrer"
                className="btn-secondary px-3" title="Testar URL">
                <ExternalLink size={16} />
              </a>
            </div>
          </div>

          {/* Preview */}
          {url && isLive && (
            <div>
              <label className="admin-label">Preview</label>
              <div className="player-wrapper rounded-xl overflow-hidden bg-black">
                <iframe src={url} title="Preview" allow="autoplay; fullscreen" allowFullScreen />
              </div>
            </div>
          )}
        </div>

        {/* Fallback */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Fallback (quando offline)</h2>
          <div>
            <label className="admin-label">Mensagem de offline</label>
            <textarea value={fallback} onChange={e => setFallback(e.target.value)}
              placeholder="A transmissão está offline no momento..."
              rows={2} className="admin-input resize-none" />
          </div>
          <div>
            <label className="admin-label">Canal YouTube (para últimos vídeos)</label>
            <input type="url" value={ytChannel} onChange={e => setYtChannel(e.target.value)}
              placeholder="https://youtube.com/@seucanal" className="admin-input" />
          </div>
        </div>
      </div>
    </div>
  );
}

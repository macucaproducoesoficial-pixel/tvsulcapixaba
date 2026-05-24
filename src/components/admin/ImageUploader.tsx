'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { Upload, X, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';

interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  bucket?: string;
  label?: string;
  aspectRatio?: string;
}

export default function ImageUploader({
  value,
  onChange,
  bucket = 'portal-images',
  label = 'Imagem de capa',
  aspectRatio = 'aspect-video',
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [mode, setMode] = useState<'upload' | 'url'>('upload');
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Valida tipo
    if (!file.type.startsWith('image/')) {
      toast.error('Selecione um arquivo de imagem (JPG, PNG, WebP).');
      return;
    }

    // Valida tamanho (10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Imagem muito grande. Máximo 10MB.');
      return;
    }

    setUploading(true);
    try {
      const supabase = createClient();
      const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
      const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error } = await supabase.storage.from(bucket).upload(path, file, {
        cacheControl: '3600',
        upsert: false,
      });
      if (error) throw error;
      const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(path);
      onChange(publicUrl);
      toast.success('Imagem enviada com sucesso!');
    } catch (err) {
      console.error(err);
      toast.error('Erro ao enviar imagem. Verifique o bucket do Supabase.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  function handleUrlSubmit() {
    if (!urlInput.trim()) return;
    if (!urlInput.startsWith('http')) {
      toast.error('URL inválida. Deve começar com http ou https.');
      return;
    }
    onChange(urlInput.trim());
    setUrlInput('');
    toast.success('URL definida!');
  }

  return (
    <div>
      <label className="admin-label">{label}</label>

      {value ? (
        <div className={`relative ${aspectRatio} rounded-xl overflow-hidden bg-gray-100 mb-2`}>
          <Image src={value} alt="Preview" fill className="object-cover" />
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors shadow"
            title="Remover imagem"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <div className={`${aspectRatio} rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 mb-2 flex flex-col items-center justify-center gap-2 text-gray-400`}>
          <Upload size={28} />
          <span className="text-sm">Nenhuma imagem</span>
        </div>
      )}

      {/* Toggle modo */}
      <div className="flex gap-2 mb-2">
        <button type="button" onClick={() => setMode('upload')}
          className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${mode === 'upload' ? 'bg-brand-orange text-white border-brand-orange' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
          📤 Upload
        </button>
        <button type="button" onClick={() => setMode('url')}
          className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${mode === 'url' ? 'bg-brand-orange text-white border-brand-orange' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
          🔗 URL
        </button>
      </div>

      {mode === 'upload' ? (
        <div>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFile}
            disabled={uploading}
            className="hidden"
            id={`img-upload-${bucket}`}
          />
          <label
            htmlFor={`img-upload-${bucket}`}
            className={`flex items-center gap-2 cursor-pointer btn-secondary text-sm w-full justify-center py-2.5 ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {uploading ? <><Loader2 size={16} className="animate-spin" /> Enviando...</> : <><Upload size={16} /> Escolher imagem</>}
          </label>
          <p className="text-xs text-gray-400 mt-1">JPG, PNG, WebP — máx. 10MB</p>
        </div>
      ) : (
        <div className="flex gap-2">
          <input
            type="url"
            placeholder="https://..."
            value={urlInput}
            onChange={e => setUrlInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleUrlSubmit()}
            className="admin-input text-sm flex-1"
          />
          <button type="button" onClick={handleUrlSubmit} className="btn-primary text-sm px-4">
            OK
          </button>
        </div>
      )}
    </div>
  );
}

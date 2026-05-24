'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';

export default function ArticleActionsClient({ articleId, articleTitle }: { articleId: string; articleTitle: string }) {
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();

  async function handleDelete() {
    if (!confirm(`Apagar a matéria "${articleTitle}"? Esta ação não pode ser desfeita.`)) return;
    setDeleting(true);
    const supabase = createClient();
    const { error } = await supabase.from('articles').delete().eq('id', articleId);
    if (error) {
      toast.error('Erro ao apagar matéria.');
      setDeleting(false);
      return;
    }
    toast.success('Matéria apagada.');
    router.refresh();
  }

  return (
    <button
      onClick={handleDelete}
      disabled={deleting}
      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded disabled:opacity-50"
      title="Apagar"
    >
      <Trash2 size={15} />
    </button>
  );
}

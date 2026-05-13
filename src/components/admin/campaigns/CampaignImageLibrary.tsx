import { useState, useEffect, useCallback, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Upload, Trash2, Copy, ImagePlus, Loader2 } from 'lucide-react';

const BUCKET = 'campaign-images';
const MAX_BYTES = 5 * 1024 * 1024;
const MAX_WIDTH = 1200;

interface FileItem {
  name: string;
  url: string;
  size: number;
  created_at: string;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (markdown: string) => void; // insère un Markdown ![alt](url)
}

async function resizeImage(file: File): Promise<{ blob: Blob; ext: string; mime: string }> {
  const bitmap = await createImageBitmap(file);
  const ratio = bitmap.width > MAX_WIDTH ? MAX_WIDTH / bitmap.width : 1;
  const w = Math.round(bitmap.width * ratio);
  const h = Math.round(bitmap.height * ratio);
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(bitmap, 0, 0, w, h);
  // Try WebP first, fall back to original mime if conversion fails or grows
  const tryConvert = (mime: string) =>
    new Promise<Blob | null>((res) => canvas.toBlob((b) => res(b), mime, 0.85));
  let blob = await tryConvert('image/webp');
  let mime = 'image/webp', ext = 'webp';
  if (!blob || blob.size === 0) {
    const fallbackMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
    blob = await tryConvert(fallbackMime);
    mime = fallbackMime;
    ext = fallbackMime === 'image/png' ? 'png' : 'jpg';
  }
  if (!blob) throw new Error('Conversion image échouée');
  return { blob, ext, mime };
}

export default function CampaignImageLibrary({ open, onOpenChange, onSelect }: Props) {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [tab, setTab] = useState<'list' | 'upload'>('list');
  const inputRef = useRef<HTMLInputElement>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.storage.from(BUCKET).list('', {
      sortBy: { column: 'created_at', order: 'desc' },
      limit: 200,
    });
    if (error) { toast.error('Erreur chargement images'); setLoading(false); return; }
    const items: FileItem[] = (data ?? [])
      .filter((f) => f.name && !f.name.startsWith('.'))
      .map((f) => ({
        name: f.name,
        size: (f.metadata as any)?.size ?? 0,
        created_at: f.created_at ?? '',
        url: supabase.storage.from(BUCKET).getPublicUrl(f.name).data.publicUrl,
      }));
    setFiles(items);
    setLoading(false);
  }, []);

  useEffect(() => { if (open) refresh(); }, [open, refresh]);

  const handleUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) { toast.error('Format invalide'); return; }
    if (file.size > MAX_BYTES) { toast.error('Image > 5 Mo'); return; }
    setUploading(true);
    try {
      const { blob, ext } = await resizeImage(file);
      const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 60);
      const path = `${Date.now()}_${cleanName}.${ext}`;
      const { error } = await supabase.storage.from(BUCKET).upload(path, blob, {
        contentType: blob.type, upsert: false,
      });
      if (error) throw error;
      toast.success('Image uploadée');
      setTab('list');
      await refresh();
    } catch (e: any) {
      toast.error(e.message ?? 'Upload échoué');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (name: string) => {
    if (!confirm(`Supprimer ${name} ?`)) return;
    const { error } = await supabase.storage.from(BUCKET).remove([name]);
    if (error) { toast.error('Suppression échouée'); return; }
    toast.success('Supprimée');
    refresh();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (f) handleUpload(f);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Bibliothèque d'images</DialogTitle>
        </DialogHeader>
        <Tabs value={tab} onValueChange={(v) => setTab(v as any)}>
          <TabsList>
            <TabsTrigger value="list"><ImagePlus className="h-4 w-4 mr-1" /> Mes images</TabsTrigger>
            <TabsTrigger value="upload"><Upload className="h-4 w-4 mr-1" /> Uploader</TabsTrigger>
          </TabsList>
          <TabsContent value="list">
            {loading ? (
              <div className="py-12 text-center text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin inline" /> Chargement…</div>
            ) : files.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground">Aucune image. Upload pour commencer.</div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {files.map((f) => (
                  <div key={f.name} className="border rounded-md overflow-hidden bg-background">
                    <button
                      type="button"
                      onClick={() => { onSelect(`![${f.name}](${f.url})`); onOpenChange(false); }}
                      className="block w-full aspect-video bg-muted/30 hover:opacity-80"
                    >
                      <img src={f.url} alt={f.name} className="w-full h-full object-contain" />
                    </button>
                    <div className="p-2 space-y-1">
                      <div className="text-xs truncate" title={f.name}>{f.name}</div>
                      <div className="text-[10px] text-muted-foreground">{(f.size / 1024).toFixed(0)} Ko</div>
                      <div className="flex gap-1">
                        <Button size="sm" variant="outline" className="h-7 px-2 text-xs flex-1"
                          onClick={() => { navigator.clipboard.writeText(f.url); toast.success('URL copiée'); }}>
                          <Copy className="h-3 w-3 mr-1" /> URL
                        </Button>
                        <Button size="sm" variant="outline" className="h-7 px-2 text-xs"
                          onClick={() => handleDelete(f.name)}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
          <TabsContent value="upload">
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              className="border-2 border-dashed rounded-lg p-12 text-center cursor-pointer hover:bg-muted/30"
              onClick={() => inputRef.current?.click()}
            >
              {uploading ? (
                <div><Loader2 className="h-6 w-6 animate-spin inline" /> Upload en cours…</div>
              ) : (
                <>
                  <Upload className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
                  <p className="text-sm">Glissez une image ici ou cliquez pour choisir</p>
                  <p className="text-xs text-muted-foreground mt-1">JPG / PNG / GIF / WebP — max 5 Mo — redim. auto à 1200px</p>
                </>
              )}
              <Input
                ref={inputRef} type="file" accept="image/jpeg,image/png,image/gif,image/webp"
                className="hidden"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f); e.target.value = ''; }}
              />
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

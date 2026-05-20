import { useEffect, useRef, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Paperclip, Upload, Trash2, FileText, AlertTriangle, Search } from 'lucide-react';
import { toast } from 'sonner';

interface AttachmentRow {
  id: string;
  name: string;
  storage_path: string;
  size_bytes: number;
  mime_type: string;
  created_at: string;
}

const MAX_FILE = 10 * 1024 * 1024; // 10 MB / fichier
const WARN_TOTAL = 3 * 1024 * 1024; // > 3 MB → warn
const HARD_TOTAL = 40 * 1024 * 1024; // Resend ~40 MB

const fmtSize = (b: number) => {
  if (b < 1024) return `${b} o`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} ko`;
  return `${(b / 1024 / 1024).toFixed(2)} Mo`;
};

interface Props {
  templateId: string; // 'new' supported = uploads only, no link until template saved
  disabled?: boolean;
}

export default function AttachmentsManager({ templateId, disabled }: Props) {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const { data: library = [] } = useQuery({
    queryKey: ['email-attachments-library'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_attachments')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as AttachmentRow[];
    },
  });

  const { data: linkedIds = [] } = useQuery({
    queryKey: ['email-template-attachments', templateId],
    enabled: templateId !== 'new',
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_template_attachments')
        .select('attachment_id')
        .eq('template_id', templateId);
      if (error) throw error;
      return data.map((d: any) => d.attachment_id as string);
    },
  });

  const linkedSet = new Set(linkedIds);
  const linked = library.filter((a) => linkedSet.has(a.id));
  const totalBytes = linked.reduce((s, a) => s + a.size_bytes, 0);

  const filteredLibrary = library.filter((a) =>
    a.name.toLowerCase().includes(search.toLowerCase()),
  );

  const uploadFile = async (file: File) => {
    if (file.type !== 'application/pdf') {
      toast.error('Format PDF uniquement');
      return;
    }
    if (file.size > MAX_FILE) {
      toast.error(`Fichier trop volumineux (max ${fmtSize(MAX_FILE)})`);
      return;
    }
    setUploading(true);
    try {
      const path = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_')}`;
      const { error: upErr } = await supabase.storage
        .from('email-attachments')
        .upload(path, file, { contentType: 'application/pdf', upsert: false });
      if (upErr) throw upErr;
      const { data: user } = await supabase.auth.getUser();
      const { error: insErr } = await supabase.from('email_attachments').insert({
        name: file.name,
        storage_path: path,
        size_bytes: file.size,
        mime_type: 'application/pdf',
        uploaded_by: user.user?.id ?? null,
      });
      if (insErr) throw insErr;
      toast.success('PDF ajouté à la bibliothèque');
      qc.invalidateQueries({ queryKey: ['email-attachments-library'] });
    } catch (e: any) {
      toast.error(e.message || 'Upload impossible');
    } finally {
      setUploading(false);
    }
  };

  const toggleLink = useMutation({
    mutationFn: async ({ attachmentId, attach }: { attachmentId: string; attach: boolean }) => {
      if (templateId === 'new') {
        throw new Error('Sauvegardez d\'abord le template avant d\'attacher des PDF');
      }
      if (attach) {
        const { error } = await supabase
          .from('email_template_attachments')
          .insert({ template_id: templateId, attachment_id: attachmentId });
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('email_template_attachments')
          .delete()
          .eq('template_id', templateId)
          .eq('attachment_id', attachmentId);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['email-template-attachments', templateId] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  const deleteLibraryAttachment = useMutation({
    mutationFn: async (a: AttachmentRow) => {
      await supabase.storage.from('email-attachments').remove([a.storage_path]);
      const { error } = await supabase.from('email_attachments').delete().eq('id', a.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success('Supprimé');
      qc.invalidateQueries({ queryKey: ['email-attachments-library'] });
      qc.invalidateQueries({ queryKey: ['email-template-attachments', templateId] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (disabled) return;
    const file = e.dataTransfer.files?.[0];
    if (file) uploadFile(file);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="flex items-center gap-2">
          <Paperclip className="h-4 w-4" /> Pièces jointes PDF
        </Label>
        {linked.length > 0 && (
          <div className="text-xs text-muted-foreground">
            {linked.length} jointe(s) · {fmtSize(totalBytes)}
          </div>
        )}
      </div>

      {totalBytes > HARD_TOTAL && (
        <div className="text-xs text-destructive bg-destructive/10 border border-destructive/30 rounded p-2 flex gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          Total dépasse {fmtSize(HARD_TOTAL)} (limite Resend) — l'envoi échouera.
        </div>
      )}
      {totalBytes > WARN_TOTAL && totalBytes <= HARD_TOTAL && (
        <div className="text-xs text-amber-400 bg-amber-500/10 border border-amber-500/30 rounded p-2 flex gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          Les pièces jointes lourdes peuvent réduire la délivrabilité.
        </div>
      )}

      {/* Drop / upload zone */}
      <div
        onDrop={onDrop}
        onDragOver={(e) => e.preventDefault()}
        className="border-2 border-dashed border-[hsl(220,20%,25%)] rounded-lg p-4 text-center hover:border-primary/50 transition-colors"
      >
        <Upload className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
        <p className="text-sm text-muted-foreground mb-2">
          Glissez un PDF ici ou
        </p>
        <input
          ref={fileInput}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) uploadFile(f);
            if (fileInput.current) fileInput.current.value = '';
          }}
        />
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="border-[hsl(220,20%,25%)]"
          disabled={uploading || disabled}
          onClick={() => fileInput.current?.click()}
        >
          {uploading ? 'Upload…' : 'Parcourir'}
        </Button>
        <p className="text-xs text-muted-foreground/70 mt-2">
          PDF uniquement · max {fmtSize(MAX_FILE)} / fichier
        </p>
      </div>

      {/* Library */}
      <div>
        <div className="relative mb-2">
          <Search className="h-3.5 w-3.5 absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher dans la bibliothèque…"
            className="pl-7 h-8 text-xs bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]"
          />
        </div>
        <div className="max-h-64 overflow-y-auto space-y-1">
          {filteredLibrary.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-4">
              Bibliothèque vide.
            </p>
          ) : (
            filteredLibrary.map((a) => {
              const isLinked = linkedSet.has(a.id);
              return (
                <div
                  key={a.id}
                  className={`flex items-center gap-2 p-2 rounded text-sm ${
                    isLinked ? 'bg-primary/10 border border-primary/30' : 'bg-[hsl(220,20%,16%)]'
                  }`}
                >
                  <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="truncate">{a.name}</div>
                    <div className="text-xs text-muted-foreground">{fmtSize(a.size_bytes)}</div>
                  </div>
                  {isLinked && <Badge variant="secondary" className="text-[10px]">Attaché</Badge>}
                  <Button
                    type="button"
                    size="sm"
                    variant={isLinked ? 'secondary' : 'outline'}
                    className="h-7 text-xs"
                    disabled={disabled || toggleLink.isPending}
                    onClick={() =>
                      toggleLink.mutate({ attachmentId: a.id, attach: !isLinked })
                    }
                  >
                    {isLinked ? 'Retirer' : 'Attacher'}
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                    onClick={() => {
                      if (confirm(`Supprimer "${a.name}" de la bibliothèque ?`)) {
                        deleteLibraryAttachment.mutate(a);
                      }
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {templateId === 'new' && (
        <p className="text-xs text-amber-400">
          Sauvegardez le template avant d'attacher des PDF.
        </p>
      )}
    </div>
  );
}

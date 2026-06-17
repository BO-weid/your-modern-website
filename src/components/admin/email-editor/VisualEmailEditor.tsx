import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { Download, MousePointerClick, Type, Link2, Image as ImageIcon } from 'lucide-react';
import {
  applyModelToHtml,
  buildModelFromHtml,
  sanitizeEmailHtml,
  type EditableModel,
  type EditableNode,
} from './visualEmailModel';

const HIGHLIGHT_STYLE_ID = '__visual_editor_highlight__';
const HIGHLIGHT_CSS = `
  [data-edit] { cursor: pointer; transition: outline-color .15s, background-color .15s; outline: 1px dashed transparent; outline-offset: 2px; }
  [data-edit]:hover { outline-color: #60a5fa; background-color: rgba(96,165,250,0.08); }
  [data-edit].__ve_selected { outline: 2px solid #3b82f6 !important; outline-offset: 2px; background-color: rgba(59,130,246,0.10); }
`;

const DEFAULT_HTML = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Email</title></head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
    <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden">
      <tr><td style="padding:32px">
        <img data-edit="image" data-key="logo" src="https://via.placeholder.com/120x40?text=Logo" alt="Logo" style="display:block;margin-bottom:24px"/>
        <h1 data-edit="text" data-key="titre" style="margin:0 0 16px;font-size:24px;color:#0f172a;">Bonjour {{prenom}} 👋</h1>
        <p data-edit="text" data-key="intro" style="margin:0 0 24px;font-size:16px;color:#334155;line-height:1.6;">
          Bienvenue. Cliquez sur le bouton ci-dessous pour découvrir la suite.
        </p>
        <p style="text-align:center;margin:32px 0">
          <a data-edit="button" data-key="cta" href="https://example.com"
             style="display:inline-block;padding:14px 28px;background:#3b82f6;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600">
            Découvrir
          </a>
        </p>
        <p data-edit="text" data-key="footer" style="margin:24px 0 0;font-size:12px;color:#94a3b8;text-align:center">
          Vous recevez cet email parce que vous êtes inscrit·e.
        </p>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`;

interface Props {
  initialHtml?: string;
  onExport?: (html: string) => void;
}

export default function VisualEmailEditor({ initialHtml, onExport }: Props) {
  const [rawHtml, setRawHtml] = useState<string>(() =>
    sanitizeEmailHtml(initialHtml ?? DEFAULT_HTML),
  );
  const [model, setModel] = useState<EditableModel>(() =>
    buildModelFromHtml(initialHtml ?? DEFAULT_HTML),
  );
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [tab, setTab] = useState<'visual' | 'advanced'>('visual');

  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Write current HTML into the iframe whenever rawHtml changes (full reload)
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    const doc = iframe.contentDocument;
    if (!doc) return;
    doc.open();
    doc.write(rawHtml);
    doc.close();
    injectHighlightAndBindings(iframe);
  }, [rawHtml]);

  const injectHighlightAndBindings = useCallback((iframe: HTMLIFrameElement) => {
    const doc = iframe.contentDocument;
    if (!doc) return;

    // Highlight CSS
    if (!doc.getElementById(HIGHLIGHT_STYLE_ID)) {
      const style = doc.createElement('style');
      style.id = HIGHLIGHT_STYLE_ID;
      style.textContent = HIGHLIGHT_CSS;
      doc.head.appendChild(style);
    }

    // Click bindings — intercept clicks on editable nodes
    const handler = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest('[data-edit][data-key]') as HTMLElement | null;
      if (!target) return;
      e.preventDefault();
      e.stopPropagation();
      const key = target.getAttribute('data-key')!;
      doc.querySelectorAll('.__ve_selected').forEach((el) => el.classList.remove('__ve_selected'));
      target.classList.add('__ve_selected');
      setSelectedKey(key);
    };
    doc.body.addEventListener('click', handler, true);
  }, []);

  // Live-update the iframe DOM when the model changes (no reload).
  const updateNode = useCallback((key: string, patch: Partial<EditableNode>) => {
    setModel((prev) => {
      const current = prev[key];
      if (!current) return prev;
      const next: EditableNode = { ...current, ...patch };
      const doc = iframeRef.current?.contentDocument;
      if (doc) {
        const el = doc.querySelector<HTMLElement>(
          `[data-edit="${current.type}"][data-key="${cssAttr(key)}"]`,
        );
        if (el) {
          if (current.type === 'text' || current.type === 'button') {
            if (patch.text !== undefined) el.textContent = next.text ?? '';
          }
          if (current.type === 'button' && patch.href !== undefined) {
            el.setAttribute('href', next.href ?? '#');
          }
          if (current.type === 'image') {
            if (patch.src !== undefined) el.setAttribute('src', next.src ?? '');
            if (patch.alt !== undefined) el.setAttribute('alt', next.alt ?? '');
          }
        }
      }
      return { ...prev, [key]: next };
    });
  }, []);

  const importHtml = useCallback((html: string) => {
    const clean = sanitizeEmailHtml(html);
    setRawHtml(clean);
    setModel(buildModelFromHtml(clean));
    setSelectedKey(null);
  }, []);

  const exportedHtml = useMemo(() => applyModelToHtml(rawHtml, model), [rawHtml, model]);

  const handleExport = () => {
    onExport?.(exportedHtml);
    // Also offer a download for convenience
    const blob = new Blob([exportedHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'email.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  const selected = selectedKey ? model[selectedKey] : null;
  const editableList = Object.values(model);

  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen p-4 md:p-6">
      <div className="max-w-[1400px] mx-auto space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-xl font-semibold">Éditeur visuel d'email</h1>
            <p className="text-sm text-slate-400">Cliquez sur un élément de l'aperçu pour le modifier. Les variables comme <code className="text-slate-300">{'{{prenom}}'}</code> sont préservées.</p>
          </div>
          <Button onClick={handleExport} className="gap-2">
            <Download className="h-4 w-4" /> Exporter le HTML
          </Button>
        </div>

        <Tabs value={tab} onValueChange={(v) => setTab(v as any)}>
          <TabsList className="bg-slate-900 border border-slate-800">
            <TabsTrigger value="visual">Édition visuelle</TabsTrigger>
            <TabsTrigger value="advanced">HTML avancé</TabsTrigger>
          </TabsList>

          <TabsContent value="visual" className="mt-4">
            <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-4">
              {/* Side panel */}
              <Card className="bg-slate-900 border-slate-800 p-4 space-y-4">
                <SidePanel
                  selected={selected}
                  list={editableList}
                  onSelect={(k) => {
                    setSelectedKey(k);
                    const doc = iframeRef.current?.contentDocument;
                    doc?.querySelectorAll('.__ve_selected').forEach((el) => el.classList.remove('__ve_selected'));
                    const el = doc?.querySelector<HTMLElement>(`[data-key="${cssAttr(k)}"]`);
                    el?.classList.add('__ve_selected');
                    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }}
                  onChange={(patch) => selectedKey && updateNode(selectedKey, patch)}
                />
              </Card>

              {/* Preview */}
              <Card className="bg-slate-900 border-slate-800 p-3">
                <div className="text-xs text-slate-400 mb-2 px-1">Aperçu (iframe sandboxée — 600px de large)</div>
                <div className="bg-slate-800 rounded-md p-3 flex justify-center">
                  <iframe
                    ref={iframeRef}
                    sandbox="allow-same-origin"
                    title="Aperçu du mail"
                    className="bg-white rounded-md w-full max-w-[640px] h-[720px] border-0"
                  />
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="advanced" className="mt-4">
            <Card className="bg-slate-900 border-slate-800 p-4 space-y-3">
              <Label className="text-slate-200">HTML source (collez ou modifiez ici)</Label>
              <Textarea
                value={rawHtml}
                onChange={(e) => setRawHtml(e.target.value)}
                className="font-mono text-xs h-[400px] bg-slate-950 border-slate-800 text-slate-100"
              />
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => importHtml(rawHtml)}>
                  Appliquer & resynchroniser
                </Button>
                <Button variant="ghost" onClick={() => importHtml(DEFAULT_HTML)}>
                  Réinitialiser
                </Button>
              </div>
              <p className="text-xs text-slate-400">
                Astuce : marquez les zones éditables avec <code>data-edit="text|button|image"</code> et <code>data-key="…"</code>.
              </p>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function SidePanel({
  selected,
  list,
  onSelect,
  onChange,
}: {
  selected: EditableNode | null;
  list: EditableNode[];
  onSelect: (k: string) => void;
  onChange: (patch: Partial<EditableNode>) => void;
}) {
  return (
    <>
      <div>
        <div className="text-xs uppercase tracking-wider text-slate-400 mb-2">Éléments éditables</div>
        <div className="space-y-1 max-h-[180px] overflow-y-auto pr-1">
          {list.length === 0 && (
            <div className="text-xs text-slate-500 italic">Aucun élément marqué <code>data-edit</code>.</div>
          )}
          {list.map((n) => (
            <button
              key={n.key}
              onClick={() => onSelect(n.key)}
              className={`w-full text-left text-xs px-2 py-1.5 rounded flex items-center gap-2 border ${
                selected?.key === n.key
                  ? 'bg-blue-500/15 border-blue-500/40 text-blue-200'
                  : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-300'
              }`}
            >
              <TypeIcon type={n.type} />
              <span className="font-mono">{n.key}</span>
              <span className="ml-auto text-[10px] text-slate-500">{n.type}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-slate-800 pt-4">
        {!selected ? (
          <div className="text-xs text-slate-400 flex items-center gap-2">
            <MousePointerClick className="h-4 w-4" />
            Cliquez sur un élément de l'aperçu pour l'éditer.
          </div>
        ) : (
          <div className="space-y-3">
            <div className="text-xs text-slate-400">
              Édition : <span className="font-mono text-slate-200">{selected.key}</span>
              <span className="ml-2 text-[10px] uppercase tracking-wider text-slate-500">{selected.type}</span>
            </div>

            {(selected.type === 'text' || selected.type === 'button') && (
              <div>
                <Label className="text-slate-200 text-xs">
                  {selected.type === 'button' ? 'Texte du bouton' : 'Texte'}
                </Label>
                {selected.type === 'text' ? (
                  <Textarea
                    value={selected.text ?? ''}
                    onChange={(e) => onChange({ text: e.target.value })}
                    className="bg-slate-950 border-slate-800 text-slate-100 min-h-[120px]"
                  />
                ) : (
                  <Input
                    value={selected.text ?? ''}
                    onChange={(e) => onChange({ text: e.target.value })}
                    className="bg-slate-950 border-slate-800 text-slate-100"
                  />
                )}
              </div>
            )}

            {selected.type === 'button' && (
              <div>
                <Label className="text-slate-200 text-xs">Lien (URL)</Label>
                <Input
                  value={selected.href ?? ''}
                  onChange={(e) => onChange({ href: e.target.value })}
                  placeholder="https://…"
                  className="bg-slate-950 border-slate-800 text-slate-100"
                />
              </div>
            )}

            {selected.type === 'image' && (
              <>
                <div>
                  <Label className="text-slate-200 text-xs">URL de l'image</Label>
                  <Input
                    value={selected.src ?? ''}
                    onChange={(e) => onChange({ src: e.target.value })}
                    placeholder="https://…"
                    className="bg-slate-950 border-slate-800 text-slate-100"
                  />
                </div>
                <div>
                  <Label className="text-slate-200 text-xs">Texte alternatif</Label>
                  <Input
                    value={selected.alt ?? ''}
                    onChange={(e) => onChange({ alt: e.target.value })}
                    className="bg-slate-950 border-slate-800 text-slate-100"
                  />
                </div>
              </>
            )}

            <p className="text-[11px] text-slate-500 leading-relaxed">
              💡 Les variables type <code>{'{{prenom}}'}</code> sont conservées telles quelles dans le texte.
            </p>
          </div>
        )}
      </div>
    </>
  );
}

function TypeIcon({ type }: { type: EditableNode['type'] }) {
  if (type === 'text') return <Type className="h-3.5 w-3.5 text-slate-400" />;
  if (type === 'button') return <Link2 className="h-3.5 w-3.5 text-slate-400" />;
  return <ImageIcon className="h-3.5 w-3.5 text-slate-400" />;
}

function cssAttr(s: string) {
  return s.replace(/"/g, '\\"');
}

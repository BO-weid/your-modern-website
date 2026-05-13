import { useState, useRef, useCallback } from 'react';
import MDEditor, { commands, type ICommand } from '@uiw/react-md-editor';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Image as ImageIcon, MousePointerClick } from 'lucide-react';
import CampaignImageLibrary from './CampaignImageLibrary';

interface Props {
  value: string;
  onChange: (v: string) => void;
  height?: number;
}

export default function MarkdownCampaignEditor({ value, onChange, height = 420 }: Props) {
  const [imageOpen, setImageOpen] = useState(false);
  const [ctaOpen, setCtaOpen] = useState(false);
  const [ctaText, setCtaText] = useState('');
  const [ctaUrl, setCtaUrl] = useState('https://weid.education/');
  // Garde l'API du textarea pour insérer à la position du curseur
  const apiRef = useRef<{ replaceSelection: (text: string) => void } | null>(null);

  const insertAtCursor = useCallback((text: string) => {
    // Tente l'API MDEditor (textarea natif)
    const ta = document.querySelector<HTMLTextAreaElement>('.w-md-editor-text-input');
    if (ta) {
      const start = ta.selectionStart, end = ta.selectionEnd;
      const newVal = value.slice(0, start) + text + value.slice(end);
      onChange(newVal);
      requestAnimationFrame(() => {
        ta.focus();
        ta.setSelectionRange(start + text.length, start + text.length);
      });
    } else {
      onChange(value + text);
    }
  }, [value, onChange]);

  const imageCommand: ICommand = {
    name: 'image-library',
    keyCommand: 'image-library',
    buttonProps: { 'aria-label': 'Insérer une image', title: 'Bibliothèque d\'images' },
    icon: <ImageIcon size={14} />,
    execute: () => setImageOpen(true),
  };

  const ctaCommand: ICommand = {
    name: 'cta-button',
    keyCommand: 'cta-button',
    buttonProps: { 'aria-label': 'Bouton CTA', title: 'Insérer un bouton CTA' },
    icon: <MousePointerClick size={14} />,
    execute: () => { setCtaText(''); setCtaOpen(true); },
  };

  return (
    <div data-color-mode="light">
      <MDEditor
        value={value}
        onChange={(v) => onChange(v ?? '')}
        height={height}
        preview="edit"
        commands={[
          commands.bold, commands.italic, commands.divider,
          commands.title1, commands.title2, commands.title3, commands.divider,
          commands.unorderedListCommand, commands.orderedListCommand, commands.divider,
          commands.link, imageCommand, ctaCommand, commands.divider,
          commands.hr, commands.quote, commands.code,
        ]}
        extraCommands={[]}
        textareaProps={{
          placeholder: 'Bonjour {{prenom}},\n\n# Mon titre\n\nMon paragraphe en **gras**.\n\n[BOUTON: Action](https://weid.education/...)',
        }}
      />

      <CampaignImageLibrary
        open={imageOpen}
        onOpenChange={setImageOpen}
        onSelect={(md) => insertAtCursor(`\n\n${md}\n\n`)}
      />

      <Dialog open={ctaOpen} onOpenChange={setCtaOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Insérer un bouton CTA</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Texte du bouton</Label>
              <Input value={ctaText} onChange={(e) => setCtaText(e.target.value)} placeholder="Je m'inscris" />
            </div>
            <div>
              <Label>URL de destination</Label>
              <Input value={ctaUrl} onChange={(e) => setCtaUrl(e.target.value)} placeholder="https://..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCtaOpen(false)}>Annuler</Button>
            <Button onClick={() => {
              if (!ctaText.trim() || !ctaUrl.trim()) return;
              insertAtCursor(`\n\n[BOUTON: ${ctaText.trim()}](${ctaUrl.trim()})\n\n`);
              setCtaOpen(false);
            }}>Insérer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

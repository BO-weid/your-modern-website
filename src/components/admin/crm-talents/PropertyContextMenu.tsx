import { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Pencil, EyeOff, Eye, Palette, Plus, Trash2, RotateCcw, MoreHorizontal } from 'lucide-react';
import type { SelectOption } from './usePropertyConfig';

const COLOR_PALETTE: { name: string; cls: string }[] = [
  { name: 'Gris', cls: 'bg-gray-200 text-gray-800 border-gray-300' },
  { name: 'Beige', cls: 'bg-amber-50 text-amber-900 border-amber-200' },
  { name: 'Rouge', cls: 'bg-red-100 text-red-800 border-red-200' },
  { name: 'Orange', cls: 'bg-orange-100 text-orange-800 border-orange-200' },
  { name: 'Jaune', cls: 'bg-amber-100 text-amber-900 border-amber-200' },
  { name: 'Vert', cls: 'bg-green-100 text-green-800 border-green-200' },
  { name: 'Bleu', cls: 'bg-blue-100 text-blue-800 border-blue-200' },
  { name: 'Violet', cls: 'bg-purple-100 text-purple-800 border-purple-200' },
  { name: 'Rose', cls: 'bg-pink-100 text-pink-800 border-pink-200' },
];

interface PropertyContextMenuProps {
  fieldKey: string;
  label: string;
  hidden: boolean;
  options?: SelectOption[];
  onRename: (label: string) => void;
  onHide: () => void;
  onShow: () => void;
  onSetOptions?: (options: SelectOption[]) => void;
  onReset: () => void;
}

export function PropertyContextMenu({
  label, hidden, options, onRename, onHide, onShow, onSetOptions, onReset,
}: PropertyContextMenuProps) {
  const [open, setOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [draftLabel, setDraftLabel] = useState(label);
  const [draftOptions, setDraftOptions] = useState<SelectOption[]>(options || []);

  const startRename = () => { setDraftLabel(label); setRenameOpen(true); setOpen(false); };
  const startOptions = () => { setDraftOptions(options || []); setOptionsOpen(true); setOpen(false); };

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded hover:bg-[#F1F1F0] text-[#9CA3AF]"
            aria-label="Options de la propriété"
          >
            <MoreHorizontal className="h-3.5 w-3.5" />
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-56 p-1 bg-white border border-[#EAEAEA] rounded-lg shadow-[0_8px_24px_rgba(15,15,15,0.12)]"
        >
          <MenuItem icon={Pencil} onClick={startRename}>Renommer</MenuItem>
          {hidden ? (
            <MenuItem icon={Eye} onClick={() => { onShow(); setOpen(false); }}>Afficher</MenuItem>
          ) : (
            <MenuItem icon={EyeOff} onClick={() => { onHide(); setOpen(false); }}>Masquer</MenuItem>
          )}
          {onSetOptions && (
            <MenuItem icon={Palette} onClick={startOptions}>Modifier les options</MenuItem>
          )}
          <div className="my-1 h-px bg-[#EAEAEA]" />
          <MenuItem icon={RotateCcw} onClick={() => { onReset(); setOpen(false); }}>
            Réinitialiser
          </MenuItem>
        </PopoverContent>
      </Popover>

      {/* Rename dialog */}
      <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
        <DialogContent className="bg-white max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-[#1A1A1A]">Renommer la propriété</DialogTitle>
          </DialogHeader>
          <Input
            value={draftLabel}
            onChange={e => setDraftLabel(e.target.value)}
            autoFocus
            className="bg-white border-[#EAEAEA]"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRenameOpen(false)} className="bg-white border border-[#EAEAEA] text-[#1A1A1A] hover:bg-[#F7F7F7] rounded-md">Annuler</Button>
            <Button
              className="bg-[#1A1A1A] hover:bg-black text-white"
              onClick={() => { onRename(draftLabel); setRenameOpen(false); }}
            >
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Options editor dialog */}
      {onSetOptions && (
        <Dialog open={optionsOpen} onOpenChange={setOptionsOpen}>
          <DialogContent className="bg-white max-w-md">
            <DialogHeader>
              <DialogTitle className="text-[#1A1A1A]">Modifier les options — {label}</DialogTitle>
            </DialogHeader>
            <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
              {draftOptions.map((opt, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Input
                    value={opt.value}
                    onChange={e => {
                      const next = [...draftOptions];
                      next[i] = { ...next[i], value: e.target.value };
                      setDraftOptions(next);
                    }}
                    className="h-8 text-[13px] bg-white border-[#EAEAEA] flex-1 text-[#1A1A1A] placeholder:text-[#B0B0B0]"
                  />
                  <Popover>
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        className={`h-7 w-12 rounded border ${opt.cls}`}
                        aria-label="Couleur"
                      />
                    </PopoverTrigger>
                    <PopoverContent className="w-44 p-1.5 bg-white border-[#EAEAEA] shadow-md">
                      <div className="grid grid-cols-3 gap-1">
                        {COLOR_PALETTE.map(c => (
                          <button
                            key={c.name}
                            type="button"
                            title={c.name}
                            onClick={() => {
                              const next = [...draftOptions];
                              next[i] = { ...next[i], cls: c.cls };
                              setDraftOptions(next);
                            }}
                            className={`h-7 rounded border text-[10px] ${c.cls}`}
                          >
                            {c.name}
                          </button>
                        ))}
                      </div>
                    </PopoverContent>
                  </Popover>
                  <button
                    type="button"
                    onClick={() => setDraftOptions(draftOptions.filter((_, k) => k !== i))}
                    className="p-1 text-[#9CA3AF] hover:text-red-600"
                    aria-label="Supprimer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                className="w-full mt-2 border-dashed border-[#EAEAEA] text-[#6B6B6B]"
                onClick={() =>
                  setDraftOptions([...draftOptions, { value: 'Nouvelle option', cls: COLOR_PALETTE[0].cls }])
                }
              >
                <Plus className="h-3.5 w-3.5 mr-1" /> Ajouter une option
              </Button>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOptionsOpen(false)} className="bg-white border border-[#EAEAEA] text-[#1A1A1A] hover:bg-[#F7F7F7] rounded-md">Annuler</Button>
              <Button
                className="bg-[#1A1A1A] hover:bg-black text-white"
                onClick={() => {
                  onSetOptions(draftOptions.filter(o => o.value.trim() !== ''));
                  setOptionsOpen(false);
                }}
              >
                Enregistrer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}

function MenuItem({
  icon: Icon, children, onClick,
}: { icon: React.ComponentType<{ className?: string }>; children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center gap-2 px-2 py-1.5 text-[13px] text-[#1A1A1A] rounded hover:bg-[#F1F1F0] text-left"
    >
      <Icon className="h-3.5 w-3.5 text-[#9CA3AF]" />
      <span>{children}</span>
    </button>
  );
}

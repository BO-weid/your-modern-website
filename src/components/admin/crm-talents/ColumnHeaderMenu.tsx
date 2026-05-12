import { useState, useRef, useEffect, useMemo } from 'react';
import {
  ArrowUp, ArrowDown, ArrowUpDown, Search, X, Pencil, Filter, ListFilter, Pin, EyeOff,
  WrapText, ArrowLeftToLine, ArrowRightToLine, Sigma, Trash2, RotateCcw, Check,
} from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { COLUMN_SELECT_OPTIONS, type ColumnKind, type ColumnOption } from './tableColumnConfig';
import type { ColumnPrefs, FooterCalc } from './useTablePreferences';

type Props = {
  colKey: string;
  label: string;
  kind: ColumnKind;
  Icon: React.ComponentType<{ className?: string }>;
  iconChar?: string;
  prefs: ColumnPrefs;
  sortDirection: 'asc' | 'desc' | null;
  selected: string[];
  distinctValues: string[];
  isCustom?: boolean;
  onSort: (dir: 'asc' | 'desc' | null) => void;
  onChangeSelected: (vals: string[]) => void;
  onRename: (label: string) => void;
  onToggleFreeze: () => void;
  onHide: () => void;
  onToggleWrap: () => void;
  onInsertLeft: () => void;
  onInsertRight: () => void;
  onSetFooterCalc: (calc: FooterCalc) => void;
  onDelete: () => void;
  // date range
  dateRange?: { from: string; to: string };
  onChangeDateRange?: (range: { from: string; to: string }) => void;
};

export default function ColumnHeaderMenu(props: Props) {
  const {
    colKey, label, kind, Icon, iconChar, prefs, sortDirection, selected, distinctValues,
    isCustom, onSort, onChangeSelected, onRename, onToggleFreeze, onHide, onToggleWrap,
    onInsertLeft, onInsertRight, onSetFooterCalc, onDelete, dateRange, onChangeDateRange,
  } = props;

  const [open, setOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState(label);
  const [search, setSearch] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const renameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setRenameValue(label); }, [label]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false); setRenaming(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  useEffect(() => {
    if (renaming) renameInputRef.current?.focus();
  }, [renaming]);

  const selectOptions: ColumnOption[] | null = COLUMN_SELECT_OPTIONS[colKey] || null;

  const items = useMemo(() => {
    if (selectOptions) {
      return selectOptions.map(o => ({ value: o.value, label: o.label || o.value, cls: o.cls }));
    }
    return distinctValues.map(v => ({ value: v, label: v, cls: '' }));
  }, [selectOptions, distinctValues]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(i => i.label.toLowerCase().includes(q));
  }, [items, search]);

  const SortIcon = sortDirection === 'asc' ? ArrowUp
    : sortDirection === 'desc' ? ArrowDown
    : ArrowUpDown;

  const submitRename = () => {
    const v = renameValue.trim();
    if (v && v !== label) onRename(v);
    setRenaming(false);
  };

  const footerCalc: FooterCalc = prefs.footerCalc || 'none';

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-1 w-full text-left hover:text-[#1A1A1A] min-w-0"
      >
        {prefs.frozen && <Pin className="h-2.5 w-2.5 text-[#1F4E7A] shrink-0 fill-[#1F4E7A]" />}
        {iconChar ? (
          <span className="text-[#9CA3AF] text-[11px] shrink-0 leading-none w-3.5 inline-flex justify-center">{iconChar}</span>
        ) : (
          <Icon className="h-3 w-3 text-[#9CA3AF] shrink-0" />
        )}
        <span className="truncate">{label}</span>
        <SortIcon className={`h-3 w-3 ml-0.5 shrink-0 ${sortDirection ? 'text-[#1A1A1A]' : 'opacity-30'}`} />
        {selected.length > 0 && (
          <span className="ml-auto inline-flex items-center gap-0.5 text-[10px] bg-[#EFF4FB] text-[#1F4E7A] px-1 rounded shrink-0" title={`${selected.length} filtre${selected.length > 1 ? 's' : ''} actif${selected.length > 1 ? 's' : ''}`}>
            <ListFilter className="h-2.5 w-2.5" />
            {selected.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1 z-50 bg-white border border-[#EAEAEA] rounded-lg shadow-[0_4px_20px_rgba(0,0,0,0.12)] w-[260px] normal-case font-normal tracking-normal">
          {/* Rename */}
          <div className="p-1">
            {renaming ? (
              <div className="flex items-center gap-1 px-1">
                <input
                  ref={renameInputRef}
                  value={renameValue}
                  onChange={e => setRenameValue(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') submitRename();
                    if (e.key === 'Escape') { setRenaming(false); setRenameValue(label); }
                  }}
                  className="flex-1 h-7 px-2 text-[12px] border border-[#9CA3AF] rounded-sm focus:outline-none text-[#1A1A1A]"
                />
                <button onClick={submitRename} className="h-7 w-7 inline-flex items-center justify-center hover:bg-[#F5F5F3] rounded-sm">
                  <Check className="h-3.5 w-3.5 text-[#2F6B2F]" />
                </button>
              </div>
            ) : (
              <MenuItem icon={Pencil} onClick={() => setRenaming(true)}>Renommer</MenuItem>
            )}
          </div>

          <Sep />

          {/* Sort */}
          <div className="p-1">
            <MenuItem icon={ArrowUp} active={sortDirection === 'asc'} onClick={() => { onSort('asc'); setOpen(false); }}>Tri croissant</MenuItem>
            <MenuItem icon={ArrowDown} active={sortDirection === 'desc'} onClick={() => { onSort('desc'); setOpen(false); }}>Tri décroissant</MenuItem>
            {sortDirection && (
              <MenuItem icon={RotateCcw} onClick={() => { onSort(null); setOpen(false); }}>Réinitialiser le tri</MenuItem>
            )}
          </div>

          {/* Filter (select-style) */}
          {kind !== 'date' && items.length > 0 && (
            <>
              <Sep />
              <div className="p-1">
                <div className="flex items-center gap-1.5 px-2 pt-1 pb-1 text-[11px] text-[#6B6B6B] uppercase tracking-wide">
                  <Filter className="h-3 w-3" /> Filtrer
                  {selected.length > 0 && (
                    <button
                      onClick={() => onChangeSelected([])}
                      className="ml-auto inline-flex items-center gap-0.5 text-[10px] normal-case tracking-normal text-[#1F4E7A] hover:underline"
                    >
                      <X className="h-2.5 w-2.5" /> Effacer
                    </button>
                  )}
                </div>
                <div className="px-2 pb-1.5">
                  <div className="relative">
                    <Search className="absolute left-1.5 top-1/2 -translate-y-1/2 h-3 w-3 text-[#9CA3AF]" />
                    <input
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                      placeholder="Rechercher..."
                      className="w-full h-7 pl-6 pr-2 text-[12px] border border-[#EAEAEA] rounded-sm focus:outline-none focus:border-[#9CA3AF] text-[#1A1A1A]"
                    />
                  </div>
                </div>
                <div className="max-h-56 overflow-y-auto px-1 pb-1">
                  {filteredItems.length === 0 ? (
                    <div className="px-2 py-1.5 text-[11px] text-[#9CA3AF] italic">Aucune option</div>
                  ) : filteredItems.map(item => {
                    const checked = selected.includes(item.value);
                    return (
                      <label
                        key={item.value}
                        className="flex items-center gap-2 px-2 py-1 text-[12px] rounded-sm hover:bg-[#F5F5F3] cursor-pointer"
                      >
                        <Checkbox
                          checked={checked}
                          onCheckedChange={(c) => {
                            const next = c
                              ? [...selected, item.value]
                              : selected.filter(v => v !== item.value);
                            onChangeSelected(next);
                          }}
                          className="h-3.5 w-3.5 border-[#D4D4D4]"
                        />
                        {item.cls ? (
                          <span className={`inline-flex items-center text-[11px] px-1.5 py-0.5 rounded font-medium ${item.cls}`}>
                            {item.label}
                          </span>
                        ) : (
                          <span className="truncate text-[#1A1A1A]">{item.label}</span>
                        )}
                      </label>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          <Sep />
          <div className="p-1">
            <MenuItem icon={Pin} active={!!prefs.frozen} onClick={() => { onToggleFreeze(); }}>
              {prefs.frozen ? 'Défiger la colonne' : 'Figer à gauche'}
            </MenuItem>
            <MenuItem icon={EyeOff} onClick={() => { onHide(); setOpen(false); }}>Masquer la colonne</MenuItem>
            <MenuItem icon={WrapText} active={!!prefs.wrap} onClick={() => { onToggleWrap(); }}>
              {prefs.wrap ? 'Désactiver le retour à la ligne' : 'Renvoyer à la ligne'}
            </MenuItem>
          </div>

          <Sep />

          {/* Insert */}
          <div className="p-1">
            <MenuItem icon={ArrowLeftToLine} onClick={() => { onInsertLeft(); setOpen(false); }}>Insérer à gauche</MenuItem>
            <MenuItem icon={ArrowRightToLine} onClick={() => { onInsertRight(); setOpen(false); }}>Insérer à droite</MenuItem>
          </div>

          <Sep />

          {/* Footer calc */}
          <div className="p-1">
            <div className="flex items-center gap-1.5 px-2 pt-1 pb-1 text-[11px] text-[#6B6B6B] uppercase tracking-wide">
              <Sigma className="h-3 w-3" /> Calcul en pied
            </div>
            <MenuItem icon={Sigma} active={footerCalc === 'count'} onClick={() => onSetFooterCalc(footerCalc === 'count' ? 'none' : 'count')}>
              Compter les valeurs
            </MenuItem>
            {kind === 'date' && (
              <>
                <MenuItem icon={Sigma} active={footerCalc === 'min'} onClick={() => onSetFooterCalc(footerCalc === 'min' ? 'none' : 'min')}>
                  Date minimum
                </MenuItem>
                <MenuItem icon={Sigma} active={footerCalc === 'max'} onClick={() => onSetFooterCalc(footerCalc === 'max' ? 'none' : 'max')}>
                  Date maximum
                </MenuItem>
              </>
            )}
            {footerCalc !== 'none' && (
              <MenuItem icon={RotateCcw} onClick={() => onSetFooterCalc('none')}>Aucun calcul</MenuItem>
            )}
          </div>

          {isCustom && (
            <>
              <Sep />
              <div className="p-1">
                <MenuItem icon={Trash2} danger onClick={() => { setConfirmDelete(true); }}>
                  Supprimer la colonne
                </MenuItem>
              </div>
            </>
          )}
        </div>
      )}

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. La colonne « {label} » sera supprimée.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={() => { setConfirmDelete(false); setOpen(false); onDelete(); }}>
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function Sep() {
  return <div className="h-px bg-[#EAEAEA] mx-1" />;
}

function MenuItem({
  icon: Icon, children, onClick, active, danger,
}: {
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  onClick: () => void;
  active?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center gap-2 px-2 py-1.5 text-[12px] rounded-sm hover:bg-[#F5F5F3] ${
        danger ? 'text-[#A8302D]' : active ? 'text-[#1A1A1A] font-medium' : 'text-[#1A1A1A]'
      }`}
    >
      <Icon className={`h-3.5 w-3.5 shrink-0 ${danger ? 'text-[#A8302D]' : 'text-[#9CA3AF]'}`} />
      <span className="flex-1 text-left truncate">{children}</span>
      {active && !danger && <Check className="h-3 w-3 text-[#1A1A1A]" />}
    </button>
  );
}

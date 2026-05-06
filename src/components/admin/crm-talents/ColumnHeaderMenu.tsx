import { useState, useRef, useEffect, useMemo } from 'react';
import { ArrowUp, ArrowDown, ArrowUpDown, Search, X, Check } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { COLUMN_SELECT_OPTIONS, type ColumnKind, type ColumnOption } from './tableColumnConfig';

type Props = {
  colKey: string;
  label: string;
  kind: ColumnKind;
  Icon: React.ComponentType<{ className?: string }>;
  iconChar?: string;
  sortDirection: 'asc' | 'desc' | null;
  onSort: (dir: 'asc' | 'desc') => void;
  selected: string[];
  onChangeSelected: (vals: string[]) => void;
  distinctValues: string[];
};

export default function ColumnHeaderMenu({
  colKey, label, kind, Icon, iconChar, sortDirection,
  onSort, selected, onChangeSelected, distinctValues,
}: Props) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const selectOptions: ColumnOption[] | null = COLUMN_SELECT_OPTIONS[colKey] || null;

  const items = useMemo(() => {
    if (selectOptions) {
      return selectOptions.map(o => ({ value: o.value, label: o.label || o.value, cls: o.cls }));
    }
    return distinctValues.map(v => ({ value: v, label: v, cls: '' }));
  }, [selectOptions, distinctValues]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(i => i.label.toLowerCase().includes(q));
  }, [items, search]);

  const toggle = (val: string) => {
    if (selected.includes(val)) onChangeSelected(selected.filter(s => s !== val));
    else onChangeSelected([...selected, val]);
  };

  const SortIcon = sortDirection === 'asc' ? ArrowUp
    : sortDirection === 'desc' ? ArrowDown
    : ArrowUpDown;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-1 w-full text-left hover:text-[#1A1A1A] min-w-0"
      >
        {iconChar ? (
          <span className="text-[#9CA3AF] text-[11px] shrink-0 leading-none w-3.5 inline-flex justify-center">{iconChar}</span>
        ) : (
          <Icon className="h-3 w-3 text-[#9CA3AF] shrink-0" />
        )}
        <span className="truncate">{label}</span>
        <SortIcon className={`h-3 w-3 ml-0.5 shrink-0 ${sortDirection ? 'text-[#1A1A1A]' : 'opacity-30'}`} />
        {selected.length > 0 && (
          <span className="ml-auto text-[10px] bg-[#EFF4FB] text-[#1F4E7A] px-1 rounded shrink-0">{selected.length}</span>
        )}
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 z-50 bg-white border border-[#EAEAEA] rounded-md shadow-[0_4px_16px_rgba(0,0,0,0.1)] w-[240px] normal-case font-normal tracking-normal">
          <div className="p-1 border-b border-[#EAEAEA] flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => { onSort('asc'); setOpen(false); }}
              className={`flex-1 flex items-center gap-1.5 px-2 py-1.5 text-[12px] rounded-sm hover:bg-[#F5F5F3] ${sortDirection === 'asc' ? 'text-[#1A1A1A]' : 'text-[#6B6B6B]'}`}
            >
              <ArrowUp className="h-3 w-3" /> Tri ↑
            </button>
            <button
              type="button"
              onClick={() => { onSort('desc'); setOpen(false); }}
              className={`flex-1 flex items-center gap-1.5 px-2 py-1.5 text-[12px] rounded-sm hover:bg-[#F5F5F3] ${sortDirection === 'desc' ? 'text-[#1A1A1A]' : 'text-[#6B6B6B]'}`}
            >
              <ArrowDown className="h-3 w-3" /> Tri ↓
            </button>
          </div>
          <div className="p-1.5 border-b border-[#EAEAEA]">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-[#9CA3AF]" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Rechercher..."
                className="w-full h-7 pl-7 pr-2 text-[12px] border border-[#EAEAEA] rounded-sm focus:outline-none focus:border-[#9CA3AF] text-[#1A1A1A]"
              />
            </div>
          </div>
          <div className="max-h-56 overflow-y-auto p-1">
            {filtered.length === 0 ? (
              <div className="text-[11px] text-[#6B6B6B] px-2 py-1.5">Aucune valeur</div>
            ) : filtered.map(item => (
              <label
                key={item.value}
                className="flex items-center gap-2 px-2 py-1.5 text-[12px] hover:bg-[#F5F5F3] rounded-sm cursor-pointer"
              >
                <Checkbox
                  checked={selected.includes(item.value)}
                  onCheckedChange={() => toggle(item.value)}
                  className="h-3.5 w-3.5 border-[#D4D4D4]"
                />
                {item.cls ? (
                  <span className={`inline-flex items-center text-[11px] px-1.5 py-0.5 rounded font-medium whitespace-nowrap ${item.cls}`}>
                    {item.label}
                  </span>
                ) : (
                  <span className="truncate text-[#1A1A1A]">{item.label}</span>
                )}
              </label>
            ))}
          </div>
          {selected.length > 0 && (
            <div className="p-1 border-t border-[#EAEAEA]">
              <button
                type="button"
                onClick={() => { onChangeSelected([]); }}
                className="w-full text-[11px] text-[#6B6B6B] hover:text-[#1A1A1A] flex items-center justify-center gap-1 py-1"
              >
                <X className="h-3 w-3" /> Effacer le filtre
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

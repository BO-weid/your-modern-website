import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export type FooterCalc = 'none' | 'count' | 'min' | 'max';

export type ColumnPrefs = {
  label?: string;
  width?: number;
  hidden?: boolean;
  frozen?: boolean;
  wrap?: boolean;
  footerCalc?: FooterCalc;
};

export type CustomColumn = {
  key: string; // custom_<id>
  label: string;
  insertedAfter: string | null; // existing col key, null = at start
};

export type TablePrefs = {
  order?: string[]; // ordered list of column keys
  columns?: Record<string, ColumnPrefs>;
  sort?: { key: string; direction: 'asc' | 'desc' } | null;
  filters?: Record<string, string[]>;
  customColumns?: CustomColumn[];
};

export function snapshotPrefs(): TablePrefs {
  return JSON.parse(JSON.stringify(getCache()));
}

function getCache(): TablePrefs { return cacheRef(); }
let cacheRef: () => TablePrefs = () => ({});


const SCOPE = 'crm-talents-table-v2';
const STORAGE_KEY = 'crm-talents-table-prefs-v2';

let cache: TablePrefs | null = null;
let loaded = false;
let loadingPromise: Promise<void> | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach(l => l());

async function loadFromDb(): Promise<TablePrefs> {
  const { data: auth } = await supabase.auth.getUser();
  const userId = auth?.user?.id;
  if (!userId) {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { return {}; }
  }
  const { data } = await supabase
    .from('user_ui_preferences')
    .select('preferences')
    .eq('user_id', userId)
    .eq('scope', SCOPE)
    .maybeSingle();
  return ((data?.preferences as TablePrefs) || {});
}

async function persist(next: TablePrefs) {
  cache = next;
  notify();
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
  const { data: auth } = await supabase.auth.getUser();
  const userId = auth?.user?.id;
  if (!userId) return;
  await supabase.from('user_ui_preferences').upsert(
    { user_id: userId, scope: SCOPE, preferences: next as any },
    { onConflict: 'user_id,scope' },
  );
}

function ensureLoaded() {
  if (loaded || loadingPromise) return loadingPromise;
  loadingPromise = loadFromDb().then(p => {
    cache = p; loaded = true; notify();
  }).catch(() => { cache = {}; loaded = true; notify(); });
  return loadingPromise;
}

export function useTablePreferences() {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force(x => x + 1);
    listeners.add(l);
    ensureLoaded();
    return () => { listeners.delete(l); };
  }, []);

  const prefs = cache || {};

  const update = useCallback((mut: (p: TablePrefs) => TablePrefs) => {
    const next = mut({ ...(cache || {}) });
    persist(next);
  }, []);

  const setColumn = useCallback((key: string, patch: Partial<ColumnPrefs>) => {
    update(p => ({
      ...p,
      columns: { ...(p.columns || {}), [key]: { ...(p.columns?.[key] || {}), ...patch } },
    }));
  }, [update]);

  return { prefs, update, setColumn, loaded };
}

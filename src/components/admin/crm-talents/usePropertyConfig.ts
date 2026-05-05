import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export type SelectOption = { value: string; label?: string; cls: string };

export type PropertyConfig = {
  label?: string;
  hidden?: boolean;
  options?: SelectOption[];
};

type ConfigMap = Record<string, PropertyConfig>;

const SCOPE = 'crm-talent-properties';
const STORAGE_KEY = 'crm-talent-property-config-v1'; // legacy local cache fallback
const MIGRATION_KEY = 'crm-talent-property-config-migrations';
const MIGRATIONS = ['unhide-nature_lead-2026-05'];

let cache: ConfigMap | null = null;
let loaded = false;
let loadingPromise: Promise<void> | null = null;
const listeners = new Set<() => void>();

function notify() { listeners.forEach(l => l()); }

function applyMigrations(map: ConfigMap): ConfigMap {
  try {
    const done = JSON.parse(localStorage.getItem(MIGRATION_KEY) || '[]') as string[];
    const pending = MIGRATIONS.filter(m => !done.includes(m));
    if (pending.includes('unhide-nature_lead-2026-05') && map.nature_lead?.hidden) {
      map.nature_lead = { ...map.nature_lead, hidden: false };
    }
    localStorage.setItem(MIGRATION_KEY, JSON.stringify(MIGRATIONS));
  } catch { /* ignore */ }
  return map;
}

async function loadFromDb(): Promise<ConfigMap> {
  const { data: auth } = await supabase.auth.getUser();
  const userId = auth?.user?.id;
  if (!userId) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return applyMigrations(raw ? JSON.parse(raw) : {});
    } catch { return {}; }
  }
  const { data } = await supabase
    .from('user_ui_preferences')
    .select('preferences')
    .eq('user_id', userId)
    .eq('scope', SCOPE)
    .maybeSingle();
  let map: ConfigMap = (data?.preferences as ConfigMap) || {};
  // Merge any local-only legacy data on first load
  if (!data) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) map = { ...JSON.parse(raw), ...map };
    } catch { /* ignore */ }
  }
  return applyMigrations(map);
}

async function persist(next: ConfigMap) {
  cache = next;
  notify();
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
  const { data: auth } = await supabase.auth.getUser();
  const userId = auth?.user?.id;
  if (!userId) return;
  await supabase.from('user_ui_preferences').upsert(
    { user_id: userId, scope: SCOPE, preferences: next },
    { onConflict: 'user_id,scope' },
  );
}

function ensureLoaded() {
  if (loaded || loadingPromise) return loadingPromise;
  loadingPromise = loadFromDb().then(map => {
    cache = map;
    loaded = true;
    // Persist back if migrations changed something
    persist(map).catch(() => {});
    notify();
  }).catch(() => {
    cache = {};
    loaded = true;
    notify();
  });
  return loadingPromise;
}

export function usePropertyConfig() {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force(x => x + 1);
    listeners.add(l);
    ensureLoaded();
    return () => { listeners.delete(l); };
  }, []);

  const config = cache || {};

  const update = useCallback((key: string, patch: Partial<PropertyConfig>) => {
    const next = { ...(cache || {}) };
    next[key] = { ...next[key], ...patch };
    persist(next);
  }, []);

  const reset = useCallback((key: string) => {
    const next = { ...(cache || {}) };
    delete next[key];
    persist(next);
  }, []);

  return { config, update, reset, loaded };
}

export function useProperty(key: string, defaultLabel: string, defaultOptions?: SelectOption[]) {
  const { config, update, reset } = usePropertyConfig();
  const cfg = config[key] || {};
  return {
    label: cfg.label ?? defaultLabel,
    hidden: !!cfg.hidden,
    options: cfg.options ?? defaultOptions,
    rename: (label: string) => update(key, { label: label.trim() || undefined }),
    hide: () => update(key, { hidden: true }),
    show: () => update(key, { hidden: false }),
    setOptions: (options: SelectOption[]) => update(key, { options }),
    reset: () => reset(key),
  };
}

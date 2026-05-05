import { useEffect, useState, useCallback } from 'react';

export type SelectOption = { value: string; label?: string; cls: string };

export type PropertyConfig = {
  label?: string;
  hidden?: boolean;
  options?: SelectOption[];
};

type ConfigMap = Record<string, PropertyConfig>;

const STORAGE_KEY = 'crm-talent-property-config-v1';

let cache: ConfigMap | null = null;
const listeners = new Set<() => void>();

const MIGRATION_KEY = 'crm-talent-property-config-migrations';
const MIGRATIONS = ['unhide-nature_lead-2026-05'];

function load(): ConfigMap {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    cache = raw ? JSON.parse(raw) : {};
  } catch {
    cache = {};
  }
  // One-shot migration: ensure nature_lead is not stuck hidden
  try {
    const done = JSON.parse(localStorage.getItem(MIGRATION_KEY) || '[]') as string[];
    const pending = MIGRATIONS.filter(m => !done.includes(m));
    if (pending.includes('unhide-nature_lead-2026-05')) {
      if (cache!.nature_lead?.hidden) {
        cache!.nature_lead = { ...cache!.nature_lead, hidden: false };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
      }
      localStorage.setItem(MIGRATION_KEY, JSON.stringify([...done, 'unhide-nature_lead-2026-05']));
    }
  } catch { /* ignore */ }
  return cache!;
}

function save(next: ConfigMap) {
  cache = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  listeners.forEach(l => l());
}

export function usePropertyConfig() {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force(x => x + 1);
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, []);

  const config = load();

  const update = useCallback((key: string, patch: Partial<PropertyConfig>) => {
    const next = { ...load() };
    next[key] = { ...next[key], ...patch };
    save(next);
  }, []);

  const reset = useCallback((key: string) => {
    const next = { ...load() };
    delete next[key];
    save(next);
  }, []);

  return { config, update, reset };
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

export function useHiddenProperties(allKeys: { key: string; defaultLabel: string }[]) {
  const { config } = usePropertyConfig();
  return allKeys.filter(k => config[k.key]?.hidden);
}

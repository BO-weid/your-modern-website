import { useCallback, useEffect, useRef, useState } from 'react';
import type { SetStateAction } from 'react';
import { supabase } from '@/integrations/supabase/client';

export type CustomColumn = { id: string; label: string; color: string };

export type CandidatureColumnPrefs = {
  visibleStatuses: string[];
  columnOrder: string[];
  columnLabels: Record<string, string>;
  customColumns: CustomColumn[];
  customAssignments: Record<string, string>;
};

const SCOPE = 'candidatures-kanban-v1';

// localStorage keeps working as an instant-render cache and offline fallback;
// the source of truth is user_ui_preferences (per user, follows across devices).
const STORAGE_KEYS: Record<keyof CandidatureColumnPrefs, string> = {
  visibleStatuses: 'candidatures-visible-statuses',
  columnOrder: 'candidatures-column-order',
  columnLabels: 'candidatures-column-labels',
  customColumns: 'candidatures-custom-columns',
  customAssignments: 'candidatures-custom-assignments',
};

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

export function useCandidatureColumnPrefs(defaultVisibleStatuses: string[]) {
  const [prefs, setPrefsState] = useState<CandidatureColumnPrefs>(() => ({
    visibleStatuses: readLocal(STORAGE_KEYS.visibleStatuses, defaultVisibleStatuses),
    columnOrder: readLocal<string[]>(STORAGE_KEYS.columnOrder, []),
    columnLabels: readLocal<Record<string, string>>(STORAGE_KEYS.columnLabels, {}),
    customColumns: readLocal<CustomColumn[]>(STORAGE_KEYS.customColumns, []),
    customAssignments: readLocal<Record<string, string>>(STORAGE_KEYS.customAssignments, {}),
  }));

  const userIdRef = useRef<string | null>(null);
  const loadedRef = useRef(false);
  const dirtyRef = useRef(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestRef = useRef(prefs);
  latestRef.current = prefs;

  const flushToDb = useCallback(() => {
    const userId = userIdRef.current;
    if (!userId) return;
    supabase
      .from('user_ui_preferences')
      .upsert(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        { user_id: userId, scope: SCOPE, preferences: latestRef.current as any },
        { onConflict: 'user_id,scope' },
      )
      .then(({ error }) => {
        if (error) console.error('Failed to save candidature column preferences', error);
      });
  }, []);

  const schedulePersist = useCallback(() => {
    dirtyRef.current = true;
    if (!loadedRef.current) return; // flushed right after the initial load instead
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      dirtyRef.current = false;
      flushToDb();
    }, 600);
  }, [flushToDb]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data: auth } = await supabase.auth.getUser();
      if (cancelled) return;
      const userId = auth?.user?.id ?? null;
      userIdRef.current = userId;
      if (!userId) {
        loadedRef.current = true;
        return;
      }
      const { data, error } = await supabase
        .from('user_ui_preferences')
        .select('preferences')
        .eq('user_id', userId)
        .eq('scope', SCOPE)
        .maybeSingle();
      if (cancelled) return;
      loadedRef.current = true;
      const remote =
        !error && data?.preferences
          ? (data.preferences as Partial<CandidatureColumnPrefs>)
          : null;
      if (remote && !dirtyRef.current) {
        setPrefsState(prev => {
          const merged: CandidatureColumnPrefs = {
            visibleStatuses: remote.visibleStatuses ?? prev.visibleStatuses,
            columnOrder: remote.columnOrder ?? prev.columnOrder,
            columnLabels: remote.columnLabels ?? prev.columnLabels,
            customColumns: remote.customColumns ?? prev.customColumns,
            customAssignments: remote.customAssignments ?? prev.customAssignments,
          };
          (Object.keys(STORAGE_KEYS) as (keyof CandidatureColumnPrefs)[]).forEach(key =>
            writeLocal(STORAGE_KEYS[key], merged[key]),
          );
          return merged;
        });
      } else {
        // No row yet for this account (first use: migrate the localStorage
        // preferences), or the user already changed something while loading.
        flushToDb();
        dirtyRef.current = false;
      }
    })();
    return () => {
      cancelled = true;
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [flushToDb]);

  const setPref = useCallback(
    <K extends keyof CandidatureColumnPrefs>(
      key: K,
      value: SetStateAction<CandidatureColumnPrefs[K]>,
    ) => {
      setPrefsState(prev => {
        const resolved =
          typeof value === 'function'
            ? (value as (p: CandidatureColumnPrefs[K]) => CandidatureColumnPrefs[K])(prev[key])
            : value;
        writeLocal(STORAGE_KEYS[key], resolved);
        return { ...prev, [key]: resolved };
      });
      schedulePersist();
    },
    [schedulePersist],
  );

  const setVisibleStatuses = useCallback(
    (v: SetStateAction<string[]>) => setPref('visibleStatuses', v),
    [setPref],
  );
  const setColumnOrder = useCallback(
    (v: SetStateAction<string[]>) => setPref('columnOrder', v),
    [setPref],
  );
  const setColumnLabels = useCallback(
    (v: SetStateAction<Record<string, string>>) => setPref('columnLabels', v),
    [setPref],
  );
  const setCustomColumns = useCallback(
    (v: SetStateAction<CustomColumn[]>) => setPref('customColumns', v),
    [setPref],
  );
  const setCustomAssignments = useCallback(
    (v: SetStateAction<Record<string, string>>) => setPref('customAssignments', v),
    [setPref],
  );

  return {
    visibleStatuses: prefs.visibleStatuses,
    columnOrder: prefs.columnOrder,
    columnLabels: prefs.columnLabels,
    customColumns: prefs.customColumns,
    customAssignments: prefs.customAssignments,
    setVisibleStatuses,
    setColumnOrder,
    setColumnLabels,
    setCustomColumns,
    setCustomAssignments,
  };
}

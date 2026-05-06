import { useEffect, useState } from 'react';

export type UndoAction = {
  label: string;            // e.g. "la suppression de Lebled Lilou"
  undo: () => Promise<void> | void;
};

const MAX = 20;
const stack: UndoAction[] = [];
const listeners = new Set<() => void>();
const notify = () => listeners.forEach(l => l());

export const undoHistory = {
  push(action: UndoAction) {
    stack.push(action);
    if (stack.length > MAX) stack.shift();
    notify();
  },
  async undo() {
    const a = stack.pop();
    notify();
    if (a) await a.undo();
    return a;
  },
  peek(): UndoAction | null {
    return stack.length ? stack[stack.length - 1] : null;
  },
  size() { return stack.length; },
  clear() { stack.length = 0; notify(); },
};

export function useUndoHistory() {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force(x => x + 1);
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, []);
  return {
    canUndo: stack.length > 0,
    last: undoHistory.peek(),
    undo: undoHistory.undo,
    push: undoHistory.push,
  };
}

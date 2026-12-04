/**
 * Message temporaire « Fait. Annuler » (guide §6.4), visible 10 s après une action de niveau 1 ou 2.
 */
import { createStore } from '../hooks/create-store';

const UNDO_DURATION_MS = 10_000;

interface UndoToast { id: number; onUndo: () => Promise<void> }

export const undoToastStore = createStore<UndoToast[]>([]);
let nextToastId = 1;

export function dismissUndoToast(id: number): void {
  undoToastStore.setState((toasts) => toasts.filter((toast) => toast.id !== id));
}

export function showUndoToast(onUndo: () => Promise<void>): void {
  const id = nextToastId++;
  undoToastStore.setState((toasts) => [...toasts, { id, onUndo }]);
  setTimeout(() => dismissUndoToast(id), UNDO_DURATION_MS);
}

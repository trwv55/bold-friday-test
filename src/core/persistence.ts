import type { State } from './types';

const KEY = 'kusok-state-v1';

export function loadState(): State | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as State & { savedAt?: number };
    if (
      !parsed ||
      !parsed.collection ||
      !Array.isArray(parsed.collection.pizzas) ||
      !Array.isArray(parsed.collection.participants)
    ) {
      return null;
    }
    const { savedAt, ...state } = parsed;

    // Демо-часы не «замерзают», пока приложение закрыто:
    // догоняем реальное время на величину простоя.
    if (state.collection.status === 'open') {
      const now = Date.now();
      state.collection.demoClock = savedAt
        ? state.collection.demoClock + Math.max(0, now - savedAt)
        : now;
      if (state.collection.demoClock >= state.collection.deadline) {
        state.collection.status = 'closed';
      }
    }
    return state;
  } catch {
    return null;
  }
}

export function saveState(state: State): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...state, savedAt: Date.now() }));
  } catch {
    // игнорируем ошибки квоты
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}

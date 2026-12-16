import type { State } from './types';

const KEY = 'kusok-state-v1';

export function loadState(): State | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      !parsed.collection ||
      !Array.isArray(parsed.collection.pizzas) ||
      !Array.isArray(parsed.collection.participants)
    ) {
      return null;
    }
    return parsed as State;
  } catch {
    return null;
  }
}

export function saveState(state: State): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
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

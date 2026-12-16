import type { State } from './types';
import { seedState } from './seed';
import { loadState, saveState } from './persistence';
import { menu, RUB } from './data';

let state: State = loadState() ?? seedState();
let version = 0;
const listeners = new Set<() => void>();

function emit() {
  saveState(state);
  version++;
  listeners.forEach((l) => l());
}

export const getState = (): State => state;
export const getVersion = (): number => version;

export const subscribe = (fn: () => void): (() => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

function set(mut: (s: State) => void) {
  mut(state);
  emit();
}

export const setCurrentUser = (id: string) => {
  state.currentUserId = id;
  emit();
};

export function claimSlices(userId: string, pizzaId: string, count: number) {
  set((s) => {
    if (s.collection.status !== 'open') return;
    const pizza = s.collection.pizzas.find((p) => p.id === pizzaId);
    if (!pizza) return;
    const free = pizza.slices.filter((sl) => !sl.ownerId);
    const n = Math.min(count, free.length);
    for (let i = 0; i < n; i++) free[i].ownerId = userId;
  });
}

export function releaseSlices(userId: string, pizzaId: string) {
  set((s) => {
    if (s.collection.status !== 'open') return;
    const pizza = s.collection.pizzas.find((p) => p.id === pizzaId);
    if (!pizza) return;
    for (const sl of pizza.slices) if (sl.ownerId === userId) sl.ownerId = null;
  });
}

export function advanceTime(minutes: number) {
  set((s) => {
    s.collection.demoClock += minutes * 60_000;
    if (s.collection.demoClock >= s.collection.deadline) {
      s.collection.status = 'closed';
    }
  });
}

export function resetScenario() {
  state = seedState();
  emit();
}

export function addPizza(menuId: string) {
  set((s) => {
    if (s.collection.status !== 'open') return;
    const m = menu.pizzas.find((p) => p.id === menuId);
    if (!m) return;
    s.collection.pizzas.push({
      id: 'pizza-' + Date.now(),
      menuId,
      name: m.name,
      price: m.price * RUB,
      vegetarian: m.vegetarian,
      halfAllowed: m.half_allowed,
      slices: Array.from({ length: menu.slices_per_pizza }, () => ({
        ownerId: null,
      })),
    });
  });
}

export function addParticipant(name: string) {
  set((s) => {
    if (s.collection.status !== 'open') return;
    if (s.collection.participants.length >= 30) return;
    s.collection.participants.push({
      id: 'p-' + Date.now(),
      name,
      isHost: false,
      left: false,
    });
  });
}

export function removeParticipant(id: string) {
  set((s) => {
    if (s.collection.status !== 'open') return;
    s.collection.participants = s.collection.participants.filter(
      (p) => p.id !== id,
    );
    for (const p of s.collection.pizzas)
      for (const sl of p.slices) if (sl.ownerId === id) sl.ownerId = null;
  });
}

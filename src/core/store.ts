import { create } from 'zustand';
import type { Pizza, State } from './types';
import { seedState, emptyState } from './seed';
import { loadState, saveState } from './persistence';
import { menu, RUB, generateSlug } from './data';

export type CreateParams = {
  name: string;
  deadline: number;
  participants: { id: string; name: string; isHost: boolean }[];
  firstPizzaMenuId?: string | null;
};

type Store = State & {
  setCurrentUser: (id: string) => void;
  setDeadline: (deadline: number) => void;
  claimSlices: (userId: string, pizzaId: string, count: number) => void;
  releaseOneSlice: (userId: string, pizzaId: string) => void;
  releaseSlices: (userId: string, pizzaId: string) => void;
  claimSlicesByHalf: (
    userId: string,
    pizzaId: string,
    left: number,
    right: number,
  ) => void;
  advanceTime: (minutes: number) => void;
  tick: () => void;
  resetScenario: () => void;
  createCollection: (params: CreateParams) => string;
  addPizza: (menuId: string) => void;
  addHalfPizza: (leftMenuId: string, rightMenuId: string) => void;
  addParticipant: (name: string, id?: string) => void;
  removeParticipant: (id: string) => void;
  removePizza: (pizzaId: string) => void;
  leaveCollection: (userId: string) => void;
  joinCollection: (
    collectionId: string,
    name: string,
  ) => 'ok' | 'not_found' | 'closed';
};

export const useStore = create<Store>((set, get) => ({
  ...(loadState() ?? seedState()),

  setCurrentUser: (id) => set({ currentUserId: id }),

  setDeadline: (deadline) =>
    set((s) => {
      if (s.collection.status !== 'open') return {};
      return { collection: { ...s.collection, deadline } };
    }),

  claimSlices: (userId, pizzaId, count) =>
    set((s) => {
      if (s.collection.status !== 'open') return {};
      const pizzas = s.collection.pizzas.map((p) => {
        if (p.id !== pizzaId) return p;
        let remaining = count;
        const slices = p.slices.map((sl) => {
          if (remaining > 0 && !sl.ownerId) {
            remaining--;
            return { ownerId: userId };
          }
          return sl;
        });
        return { ...p, slices };
      });
      return { collection: { ...s.collection, pizzas } };
    }),

  releaseOneSlice: (userId, pizzaId) =>
    set((s) => {
      if (s.collection.status !== 'open') return {};
      const pizzas = s.collection.pizzas.map((p) => {
        if (p.id !== pizzaId) return p;
        const idx = p.slices.findIndex((sl) => sl.ownerId === userId);
        if (idx < 0) return p;
        const slices = p.slices.map((sl, i) => (i === idx ? { ownerId: null } : sl));
        return { ...p, slices };
      });
      return { collection: { ...s.collection, pizzas } };
    }),

  releaseSlices: (userId, pizzaId) =>
    set((s) => {
      if (s.collection.status !== 'open') return {};
      const pizzas = s.collection.pizzas.map((p) => {
        if (p.id !== pizzaId) return p;
        const slices = p.slices.map((sl) =>
          sl.ownerId === userId ? { ownerId: null } : sl,
        );
        return { ...p, slices };
      });
      return { collection: { ...s.collection, pizzas } };
    }),

  claimSlicesByHalf: (userId, pizzaId, leftCount, rightCount) =>
    set((s) => {
      if (s.collection.status !== 'open') return {};
      const half = menu.slices_per_half;
      const pizzas = s.collection.pizzas.map((p) => {
        if (p.id !== pizzaId) return p;
        let l = leftCount;
        let r = rightCount;
        const slices = p.slices.map((sl, i) => {
          if (i < half && l > 0 && !sl.ownerId) {
            l--;
            return { ownerId: userId };
          }
          if (i >= half && r > 0 && !sl.ownerId) {
            r--;
            return { ownerId: userId };
          }
          return sl;
        });
        return { ...p, slices };
      });
      return { collection: { ...s.collection, pizzas } };
    }),

  advanceTime: (minutes) =>
    set((s) => {
      const demoClock = s.collection.demoClock + minutes * 60000;
      const status =
        demoClock >= s.collection.deadline ? 'closed' : s.collection.status;
      return { collection: { ...s.collection, demoClock, status } };
    }),

  tick: () =>
    set((s) => {
      if (s.collection.status === 'closed') return {};
      const demoClock = s.collection.demoClock + 1000;
      const status =
        demoClock >= s.collection.deadline ? 'closed' : s.collection.status;
      return { collection: { ...s.collection, demoClock, status } };
    }),

  resetScenario: () => set(emptyState()),

  createCollection: (params) => {
    const id = generateSlug();
    set(() => {
      const host =
        params.participants.find((p) => p.isHost) ?? params.participants[0];
      const pizzas: Pizza[] = [];
      if (params.firstPizzaMenuId) {
        const m = menu.pizzas.find((p) => p.id === params.firstPizzaMenuId);
        if (m) {
          pizzas.push({
            id: 'pizza-0',
            menuId: m.id,
            name: m.name,
            price: m.price * RUB,
            vegetarian: m.vegetarian,
            halfAllowed: m.half_allowed,
            slices: Array.from({ length: menu.slices_per_pizza }, () => ({
              ownerId: null,
            })),
          });
        }
      }
      return {
        collection: {
          id,
          name: params.name,
          status: 'open',
          hostId: host.id,
          deadline: params.deadline,
          demoClock: Date.now(),
          participants: params.participants.map((p) => ({ ...p, left: false })),
          pizzas,
        },
        currentUserId: host.id,
      };
    });
    return id;
  },

  addPizza: (menuId) =>
    set((s) => {
      if (s.collection.status !== 'open') return {};
      const m = menu.pizzas.find((p) => p.id === menuId);
      if (!m) return {};
      const pizza: Pizza = {
        id: 'pizza-' + Date.now(),
        menuId,
        name: m.name,
        price: m.price * RUB,
        vegetarian: m.vegetarian,
        halfAllowed: m.half_allowed,
        slices: Array.from({ length: menu.slices_per_pizza }, () => ({
          ownerId: null,
        })),
      };
      return { collection: { ...s.collection, pizzas: [...s.collection.pizzas, pizza] } };
    }),

  addHalfPizza: (leftMenuId, rightMenuId) =>
    set((s) => {
      if (s.collection.status !== 'open') return {};
      const lm = menu.pizzas.find((p) => p.id === leftMenuId);
      const rm = menu.pizzas.find((p) => p.id === rightMenuId);
      if (!lm || !rm || !lm.half_allowed || !rm.half_allowed || lm.id === rm.id) return {};
      const pizza: Pizza = {
        id: 'pizza-' + Date.now(),
        menuId: lm.id,
        name: `${lm.name} + ${rm.name}`,
        price: Math.round(((lm.price + rm.price) / 2) * RUB),
        vegetarian: lm.vegetarian && rm.vegetarian,
        halfAllowed: true,
        slices: Array.from({ length: menu.slices_per_pizza }, () => ({
          ownerId: null,
        })),
        left: { menuId: lm.id, name: lm.name, price: lm.price * RUB },
        right: { menuId: rm.id, name: rm.name, price: rm.price * RUB },
      };
      return { collection: { ...s.collection, pizzas: [...s.collection.pizzas, pizza] } };
    }),

  addParticipant: (name, id) =>
    set((s) => {
      if (s.collection.status !== 'open') return {};
      if (s.collection.participants.length >= 30) return {};
      const p = {
        id: id ?? 'p-' + Date.now(),
        name: name.trim(),
        isHost: false,
        left: false,
      };
      return {
        collection: { ...s.collection, participants: [...s.collection.participants, p] },
      };
    }),

  removeParticipant: (id) =>
    set((s) => {
      if (s.collection.status !== 'open') return {};
      const participants = s.collection.participants.filter((p) => p.id !== id);
      const pizzas = s.collection.pizzas.map((p) => ({
        ...p,
        slices: p.slices.map((sl) => (sl.ownerId === id ? { ownerId: null } : sl)),
      }));
      return { collection: { ...s.collection, participants, pizzas } };
    }),

  removePizza: (pizzaId) =>
    set((s) => {
      if (s.collection.status !== 'open') return {};
      return {
        collection: {
          ...s.collection,
          pizzas: s.collection.pizzas.filter((p) => p.id !== pizzaId),
        },
      };
    }),

  leaveCollection: (userId) =>
    set((s) => {
      if (s.collection.status !== 'open') return {};
      const participant = s.collection.participants.find((p) => p.id === userId);
      if (!participant || participant.isHost || participant.left) return {};
      const participants = s.collection.participants.map((p) =>
        p.id === userId ? { ...p, left: true } : p,
      );
      const pizzas = s.collection.pizzas.map((p) => ({
        ...p,
        slices: p.slices.map((sl) =>
          sl.ownerId === userId ? { ownerId: null } : sl,
        ),
      }));
      const currentUserId =
        s.currentUserId === userId ? s.collection.hostId : s.currentUserId;
      return { collection: { ...s.collection, participants, pizzas }, currentUserId };
    }),

  joinCollection: (collectionId, name) => {
    const s = get();
    if (s.collection.id !== collectionId) return 'not_found';
    if (s.collection.status === 'closed') return 'closed';
    const nm = name.trim() || 'Гость';
    const existing = s.collection.participants.find((pp) => pp.name === nm);
    if (existing) {
      set({ currentUserId: existing.id });
    } else {
      const p = { id: 'p-' + Date.now(), name: nm, isHost: false, left: false };
      set((st) => ({
        collection: {
          ...st.collection,
          participants: [...st.collection.participants, p],
        },
        currentUserId: p.id,
      }));
    }
    return 'ok';
  },
}));

// Персист только сериализуемую часть (без функций-действий).
useStore.subscribe((s) => {
  saveState({ collection: s.collection, currentUserId: s.currentUserId });
});

export const buildInviteLink = (collectionId: string, name?: string): string => {
  const base = `${location.origin}${location.pathname}?c=${collectionId}`;
  return name ? `${base}&invite=${encodeURIComponent(name)}` : base;
};

export const parseInvite = (
  link: string,
): { c: string; invite: string } | null => {
  try {
    const u = new URL(link);
    const c = u.searchParams.get('c');
    if (!c) return null;
    return { c, invite: u.searchParams.get('invite') || '' };
  } catch {
    return null;
  }
};

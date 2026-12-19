import type { Participant, Pizza } from './types';
import { menu, RUB } from './data';

export type OwedRow = {
  id: string;
  name: string;
  slices: number;
  owed: number; // копейки
};

export type Totals = {
  perParticipant: OwedRow[];
  orderTotal: number; // копейки
  discountPercent: number;
  delivery: number; // копейки
  orderedCount: number;
};

export const claimedCount = (pizza: Pizza): number =>
  pizza.slices.filter((s) => s.ownerId).length;

export const freeSlices = (pizza: Pizza): number =>
  pizza.slices.filter((s) => !s.ownerId).length;

export const isOrdered = (pizza: Pizza): boolean =>
  claimedCount(pizza) >= menu.min_slices_to_order;

export const isHalfHalf = (pizza: Pizza): boolean =>
  !!(pizza.left && pizza.right && pizza.left.menuId !== pizza.right.menuId);

export const sliceBasePrice = (pizza: Pizza, index: number): number => {
  const half = menu.slices_per_half;
  if (pizza.left && pizza.right) {
    const flavor = index < half ? pizza.left : pizza.right;
    return Math.round(flavor.price / menu.slices_per_pizza);
  }
  return Math.round(pizza.price / menu.slices_per_pizza);
};

export const slicePriceOf = (pizza: Pizza): number => sliceBasePrice(pizza, 0);

export function freeSlicesByHalf(pizza: Pizza): { left: number; right: number } {
  const half = menu.slices_per_half;
  const left = pizza.slices.slice(0, half).filter((s) => !s.ownerId).length;
  const right = pizza.slices.slice(half).filter((s) => !s.ownerId).length;
  return { left, right };
}

const countSlicesOf = (pizzas: Pizza[], userId: string): number =>
  pizzas.reduce(
    (sum, p) => sum + p.slices.filter((s) => s.ownerId === userId).length,
    0,
  );

export function computeTotals(args: {
  pizzas: Pizza[];
  participants: Participant[];
  hostId: string;
}): Totals {
  const { pizzas, participants, hostId } = args;
  const min = menu.min_slices_to_order;
  const deliveryFee = menu.delivery_fee * RUB;

  const ordered = pizzas.filter((p) => claimedCount(p) >= min);

  if (ordered.length === 0) {
    return {
      perParticipant: participants.map((p) => ({
        id: p.id,
        name: p.name,
        slices: countSlicesOf(pizzas, p.id),
        owed: 0,
      })),
      orderTotal: 0,
      discountPercent: 0,
      delivery: 0,
      orderedCount: 0,
    };
  }

  const discounts = [...menu.volume_discounts].sort(
    (a, b) => b.from_pizzas - a.from_pizzas,
  );
  const discount = discounts.find((d) => ordered.length >= d.from_pizzas);
  const discountPercent = discount ? discount.percent : 0;

  const pizzaSubtotal = ordered.reduce((sum, p) => sum + p.price, 0);
  const discountedSubtotal = Math.round(
    pizzaSubtotal * (1 - discountPercent / 100),
  );
  const orderTotal = discountedSubtotal + deliveryFee;

  const owedFloat: Record<string, number> = {};
  for (const p of ordered) {
    const claimedIdx = p.slices
      .map((s, i) => (s.ownerId ? i : -1))
      .filter((i) => i >= 0);
    const claimedValue = claimedIdx.reduce(
      (sum, i) => sum + sliceBasePrice(p, i),
      0,
    );
    if (claimedValue <= 0) continue;
    const factor = p.price / claimedValue;
    for (const i of claimedIdx) {
      const owner = p.slices[i].ownerId!;
      owedFloat[owner] =
        (owedFloat[owner] || 0) + sliceBasePrice(p, i) * factor;
    }
  }

  for (const k of Object.keys(owedFloat)) {
    owedFloat[k] *= 1 - discountPercent / 100;
  }

  const claimers = Object.keys(owedFloat);
  if (claimers.length > 0) {
    const share = deliveryFee / claimers.length;
    for (const c of claimers) owedFloat[c] += share;
  }

  const rounded: Record<string, number> = {};
  let sum = 0;
  for (const [id, v] of Object.entries(owedFloat)) {
    const r = Math.floor(v);
    rounded[id] = r;
    sum += r;
  }
  const diff = orderTotal - sum;
  const target = rounded[hostId] !== undefined ? hostId : claimers[0];
  if (target) rounded[target] = (rounded[target] || 0) + diff;

  const perParticipant: OwedRow[] = participants.map((p) => ({
    id: p.id,
    name: p.name,
    slices: countSlicesOf(pizzas, p.id),
    owed: rounded[p.id] || 0,
  }));

  return {
    perParticipant,
    orderTotal,
    discountPercent,
    delivery: deliveryFee,
    orderedCount: ordered.length,
  };
}

export function fmtRub(kopecks: number): string {
  const rub = kopecks / RUB;
  return kopecks % 100 === 0 ? `${rub} ₽` : `${rub.toFixed(2)} ₽`;
}

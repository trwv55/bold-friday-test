import type { Pizza, State } from './types';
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

export const totalSlicesFor = (state: State, userId: string): number =>
  state.collection.pizzas.reduce(
    (sum, p) => sum + p.slices.filter((s) => s.ownerId === userId).length,
    0,
  );

export function computeTotals(state: State): Totals {
  const { collection } = state;
  const min = menu.min_slices_to_order;
  const deliveryFee = menu.delivery_fee * RUB;

  const ordered = collection.pizzas.filter((p) => claimedCount(p) >= min);

  const empty = ordered.length === 0;
  if (empty) {
    return {
      perParticipant: collection.participants.map((p) => ({
        id: p.id,
        name: p.name,
        slices: totalSlicesFor(state, p.id),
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

  // Недобор распределяется пропорционально стоимости кусков.
  // Для односторонней пиццы: каждый занятый кусок эффективно стоит price / N.
  const owedFloat: Record<string, number> = {};
  for (const p of ordered) {
    const n = claimedCount(p);
    const perSlice = (p.price / n) * (1 - discountPercent / 100);
    for (const s of p.slices) {
      if (s.ownerId) owedFloat[s.ownerId] = (owedFloat[s.ownerId] || 0) + perSlice;
    }
  }

  // Доставка поровну между всеми, у кого ≥1 куска в заказанной пицце.
  const claimers = Object.keys(owedFloat);
  if (claimers.length > 0) {
    const share = deliveryFee / claimers.length;
    for (const c of claimers) owedFloat[c] += share;
  }

  // Округление до копейки, остаток — хосту (чтобы сумма сошлась в ноль).
  const rounded: Record<string, number> = {};
  let sum = 0;
  for (const [id, v] of Object.entries(owedFloat)) {
    const r = Math.floor(v);
    rounded[id] = r;
    sum += r;
  }
  const diff = orderTotal - sum;
  const target =
    rounded[collection.hostId] !== undefined ? collection.hostId : claimers[0];
  if (target) rounded[target] = (rounded[target] || 0) + diff;

  const perParticipant: OwedRow[] = collection.participants.map((p) => ({
    id: p.id,
    name: p.name,
    slices: totalSlicesFor(state, p.id),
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

export const slicePriceOf = (pizza: Pizza): number =>
  Math.round(pizza.price / menu.slices_per_pizza);

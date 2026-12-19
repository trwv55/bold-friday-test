import type { Collection, Participant, Pizza, State } from './types';
import { menu, people, RUB, generateSlug } from './data';

const HOUR = 3600_000;

const PIZZA_SPECS: [string, number][] = [
  ['margherita', 8],
  ['pepperoni', 7],
  ['mushroom', 8],
  ['bbq_chicken', 6],
  ['four_cheese', 4],
  ['hawaiian', 5],
];

export function seedState(): State {
  const participants: Participant[] = people.map((p, i) => ({
    id: p.id,
    name: p.name,
    isHost: i === 0, // Аня
    left: false,
  }));

  const pizzas: Pizza[] = PIZZA_SPECS.map(([menuId, claimed], pi) => {
    const m = menu.pizzas.find((p) => p.id === menuId)!;
    const slices = Array.from({ length: menu.slices_per_pizza }, (_, si) => ({
      ownerId: si < claimed ? participants[si % participants.length].id : null,
    }));
    return {
      id: 'pizza-' + pi,
      menuId,
      name: m.name,
      price: m.price * RUB,
      vegetarian: m.vegetarian,
      halfAllowed: m.half_allowed,
      slices,
    };
  });

  // половина-на-половину
  const fc = menu.pizzas.find((p) => p.id === 'four_cheese')!;
  const mg = menu.pizzas.find((p) => p.id === 'margherita')!;
  pizzas.push({
    id: 'pizza-half',
    menuId: fc.id,
    name: 'Четыре сыра + Маргарита',
    price: Math.round(((fc.price + mg.price) / 2) * RUB),
    vegetarian: fc.vegetarian && mg.vegetarian,
    halfAllowed: true,
    slices: Array.from({ length: menu.slices_per_pizza }, () => ({ ownerId: null })),
    left: { menuId: fc.id, name: fc.name, price: fc.price * RUB },
    right: { menuId: mg.id, name: mg.name, price: mg.price * RUB },
  });

  const now = Date.now();
  const collection: Collection = {
    id: generateSlug(),
    name: 'Пятничная пицца',
    status: 'open',
    hostId: 'anya',
    deadline: now + 2 * HOUR,
    demoClock: now,
    participants,
    pizzas,
  };

  return { collection, currentUserId: 'anya' };
}

export function emptyState(): State {
  const host: Participant = { id: 'anya', name: 'Аня', isHost: true, left: false };
  const now = Date.now();
  return {
    collection: {
      id: generateSlug(),
      name: 'Пятничная пицца',
      status: 'open',
      hostId: 'anya',
      deadline: now + 2 * HOUR,
      demoClock: now,
      participants: [host],
      pizzas: [],
    },
    currentUserId: 'anya',
  };
}

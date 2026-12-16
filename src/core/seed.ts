import type { Collection, Participant, Pizza, State } from './types';
import { menu, people, RUB } from './data';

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

  const now = Date.now();
  const collection: Collection = {
    status: 'open',
    hostId: 'anya',
    deadline: now + 2 * HOUR,
    demoClock: now,
    participants,
    pizzas,
  };

  return { collection, currentUserId: 'anya' };
}

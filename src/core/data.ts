import type { Menu, MenuItem } from './types';
import menuJson from '../../data/menu.json';
import peopleJson from '../../data/people.json';

export const RUB = 100; // копеек в рубле

export const menu = menuJson as unknown as Menu;

export type Person = { id: string; name: string; note?: string };
export const people = peopleJson as unknown as Person[];

export const menuItem = (id: string): MenuItem => {
  const m = menu.pizzas.find((p) => p.id === id);
  if (!m) throw new Error('menu item not found: ' + id);
  return m;
};

export function generateSlug(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let s = '';
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

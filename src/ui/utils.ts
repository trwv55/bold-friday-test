import { COLORS } from './theme';
import { people } from '../core/data';

const OWNER_KEYS = Object.keys(COLORS.owner);

// Стабильный цвет: участники из people.json — по порядку, кастомные id — хэшом.
const indexById = new Map<string, number>();
people.forEach((p, i) => indexById.set(p.id, i));

export function participantColor(id: string): string {
  let idx = indexById.get(id);
  if (idx === undefined) {
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
      hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
    }
    idx = hash % OWNER_KEYS.length;
  }
  return COLORS.owner[OWNER_KEYS[idx]];
}

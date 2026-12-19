import { COLORS } from './theme';

const OWNER_KEYS = Object.keys(COLORS.owner);

export function participantColor(index: number): string {
  return COLORS.owner[OWNER_KEYS[index % OWNER_KEYS.length]];
}

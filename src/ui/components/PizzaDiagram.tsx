import { COLORS } from '../theme';

function sectorPath(cx: number, cy: number, r: number, a1: number, a2: number) {
  const rad = (a: number) => (a * Math.PI) / 180;
  const x1 = cx + r * Math.sin(rad(a1));
  const y1 = cy - r * Math.cos(rad(a1));
  const x2 = cx + r * Math.sin(rad(a2));
  const y2 = cy - r * Math.cos(rad(a2));
  return `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
}

type Props = {
  slices: (string | null)[];
  size?: number;
  activeUserId?: string;
};

export function PizzaDiagram({ slices, size = 84, activeUserId }: Props) {
  const cx = size / 2;
  const cy = size / 2;
  const crust = size * 0.08;
  const r = size / 2 - crust;
  const occ = COLORS.pizza.occupied;
  const free = COLORS.pizza.free;
  const freeStroke = COLORS.pizza.freeStroke;
  const divider = COLORS.pizza.halfDivider;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {/* корочка */}
      <circle cx={cx} cy={cy} r={size / 2 - 1} fill="#F6B361" />
      <circle cx={cx} cy={cy} r={r} fill="#FFFFFF" />
      {slices.map((owner, i) => {
        const taken = owner != null;
        const isActive = activeUserId != null && owner === activeUserId;
        return (
          <path
            key={i}
            d={sectorPath(cx, cy, r, i * 45, (i + 1) * 45)}
            fill={taken ? occ : free}
            stroke={taken ? (isActive ? '#292929' : '#FFFFFF') : freeStroke}
            strokeWidth={isActive ? 2.5 : 1.5}
            strokeDasharray={taken ? undefined : '3 3'}
          />
        );
      })}
      <line x1={cx} y1={cy - r} x2={cx} y2={cy + r} stroke={divider} strokeWidth={1.5} />
    </svg>
  );
}

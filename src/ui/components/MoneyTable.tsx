import { useEffect, useRef } from 'react';
import { Box, Divider, Tooltip, Typography } from '@mui/material';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { fmtRub } from '../../core/pricing';
import type { OwedRow } from '../../core/pricing';
import { COLORS } from '../theme';
import { participantColor } from '../utils';

type Props = {
  rows: OwedRow[];
  totalSlices: number;
  totalRub: number;
  goneIds?: string[];
  discountPercent: number;
};

function reasonFor(prev: OwedRow, curr: OwedRow): string {
  const d: [string, number][] = [
    ['скидка', Math.abs(curr.discount - prev.discount)],
    ['недобор', Math.abs(curr.shortfall - prev.shortfall)],
    ['доставка', Math.abs(curr.delivery - prev.delivery)],
    ['куски', Math.abs(curr.slicesBase - prev.slicesBase)],
  ];
  d.sort((a, b) => b[1] - a[1]);
  return d[0][0];
}

function Line({
  label,
  value,
  bold,
  signed,
}: {
  label: string;
  value: number;
  bold?: boolean;
  signed?: boolean;
}) {
  const text = signed && value > 0 ? `+${fmtRub(value)}` : fmtRub(value);
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
      <span style={{ color: bold ? '#FFFFFF' : 'rgba(255,255,255,0.72)' }}>
        {label}
      </span>
      <span style={{ whiteSpace: 'nowrap', fontWeight: bold ? 700 : 400, color: '#FFFFFF' }}>
        {text}
      </span>
    </Box>
  );
}

export function MoneyTable({
  rows,
  totalSlices,
  totalRub,
  goneIds = [],
  discountPercent,
}: Props) {
  const prevRef = useRef<Map<string, OwedRow>>(new Map());
  const prevMap = prevRef.current;

  const deltas = new Map<string, { delta: number; reason: string }>();
  for (const r of rows) {
    const prev = prevMap.get(r.id);
    if (prev && prev.owed !== r.owed) {
      deltas.set(r.id, { delta: r.owed - prev.owed, reason: reasonFor(prev, r) });
    }
  }

  useEffect(() => {
    prevRef.current = new Map(rows.map((r) => [r.id, r]));
  }, [rows]);

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          color: COLORS.text.muted,
          fontSize: 13,
          mb: 0.5,
        }}
      >
        <span style={{ flex: 1 }}>Участник</span>
        <span style={{ width: 36 }} />
        <span style={{ width: 32, textAlign: 'right' }}>Кусков</span>
        <span style={{ width: 104, textAlign: 'right' }}>Сумма</span>
      </Box>

      {rows.map((r) => {
        const d = deltas.get(r.id);
        const tooltip = (
          <Box sx={{ p: 0.5, fontSize: 13, lineHeight: 1.7, minWidth: 190 }}>
            {d && (
              <Box
                sx={{
                  mb: 0.5,
                  fontWeight: 700,
                  color: d.delta > 0 ? '#FF8A80' : '#81C784',
                }}
              >
                {d.delta > 0 ? '↑' : '↓'} {fmtRub(Math.abs(d.delta))} · {d.reason}
              </Box>
            )}
            <Line label={`Куски · ${r.slices} шт`} value={r.slicesBase} />
            {r.shortfall > 0.5 && <Line label="Недобор" value={r.shortfall} signed />}
            {Math.abs(r.discount) > 0.5 && (
              <Line label={`Скидка ${discountPercent}%`} value={r.discount} />
            )}
            {r.delivery > 0.5 && <Line label="Доставка" value={r.delivery} signed />}
            <Divider sx={{ my: 0.5, borderColor: 'rgba(255,255,255,0.25)' }} />
            <Line label="Итого" value={r.owed} bold />
          </Box>
        );

        return (
          <Box key={r.id} sx={{ display: 'flex', alignItems: 'center', py: 0.75 }}>
            <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
              <Typography variant="body1" noWrap>
                {r.name}
              </Typography>
              {goneIds.includes(r.id) && (
                <Box
                  sx={{
                    px: 1,
                    py: 0.1,
                    borderRadius: 999,
                    bgcolor: COLORS.bg.hover,
                    color: COLORS.text.muted,
                    fontSize: 12,
                    flexShrink: 0,
                  }}
                >
                  ушёл
                </Box>
              )}
            </Box>

            <Box sx={{ width: 36, display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
              <Box
                sx={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  bgcolor: participantColor(r.id),
                }}
              />
            </Box>

            <Typography variant="body2" color="text.secondary" sx={{ width: 32, textAlign: 'right' }}>
              {r.slices}
            </Typography>

            <Box
              sx={{
                width: 104,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: 0.75,
              }}
            >
              <Tooltip title={tooltip} placement="left" arrow>
                <InfoOutlinedIcon sx={{ fontSize: 15, color: COLORS.text.muted, cursor: 'help' }} />
              </Tooltip>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                {fmtRub(r.owed)}
              </Typography>
            </Box>
          </Box>
        );
      })}

      <Divider sx={{ my: 1 }} />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="subtitle1">Итого · {totalSlices} кусков</Typography>
        <Typography variant="subtitle1">{fmtRub(totalRub)}</Typography>
      </Box>
    </Box>
  );
}

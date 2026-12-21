import { Box, Divider, Typography } from '@mui/material';
import { fmtRub } from '../../core/pricing';
import type { OwedRow } from '../../core/pricing';
import { COLORS } from '../theme';
import { participantColor } from '../utils';

type Props = {
  rows: OwedRow[];
  totalSlices: number;
  totalRub: number;
  goneIds?: string[];
};

export function MoneyTable({ rows, totalSlices, totalRub, goneIds = [] }: Props) {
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
        <span style={{ width: 88, textAlign: 'right' }}>Сумма</span>
      </Box>

      {rows.map((r) => (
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
          <Typography variant="body1" sx={{ width: 88, textAlign: 'right', fontWeight: 600 }}>
            {fmtRub(r.owed)}
          </Typography>
        </Box>
      ))}

      <Divider sx={{ my: 1 }} />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="subtitle1">Итого · {totalSlices} кусков</Typography>
        <Typography variant="subtitle1">{fmtRub(totalRub)}</Typography>
      </Box>
    </Box>
  );
}

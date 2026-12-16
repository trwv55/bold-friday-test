import { Box, Typography } from '@mui/material';
import { fmtRub } from '../../core/pricing';
import type { OwedRow } from '../../core/pricing';
import { COLORS } from '../theme';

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
          justifyContent: 'space-between',
          color: COLORS.text.muted,
          fontSize: 13,
          mb: 0.5,
        }}
      >
        <span>Участник</span>
        <span>Кусков</span>
        <span>Сумма</span>
      </Box>
      {rows.map((r) => (
        <Box
          key={r.id}
          sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5 }}
        >
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <Typography variant="body1">{r.name}</Typography>
            {goneIds.includes(r.id) && (
              <Box
                sx={{
                  px: 1,
                  py: 0.1,
                  borderRadius: 999,
                  bgcolor: COLORS.bg.hover,
                  color: COLORS.text.muted,
                  fontSize: 12,
                }}
              >
                ушёл
              </Box>
            )}
          </Box>
          <span>{r.slices}</span>
          <span>{fmtRub(r.owed)}</span>
        </Box>
      ))}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          borderTop: `1px solid ${COLORS.divider}`,
          pt: 1,
          mt: 0.5,
          fontWeight: 600,
        }}
      >
        <span>Итого · {totalSlices} кусков</span>
        <span>{fmtRub(totalRub)}</span>
      </Box>
    </Box>
  );
}

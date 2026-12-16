import { Box, IconButton } from '@mui/material';
import { COLORS } from '../theme';

type Props = {
  value: number;
  min?: number;
  max: number;
  onChange: (v: number) => void;
};

export function Stepper({ value, min = 0, max, onChange }: Props) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        height: 36,
        borderRadius: 999,
        border: `1px solid ${COLORS.border}`,
        overflow: 'hidden',
        bgcolor: COLORS.bg.surface,
      }}
    >
      <IconButton
        size="small"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        sx={{ width: 30, height: 36, borderRadius: 0 }}
      >
        −
      </IconButton>
      <Box sx={{ width: 40, textAlign: 'center', fontWeight: 600 }}>{value}</Box>
      <IconButton
        size="small"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        sx={{ width: 30, height: 36, borderRadius: 0 }}
      >
        +
      </IconButton>
    </Box>
  );
}

import { Box, IconButton } from '@mui/material';
import RemoveIcon from '@mui/icons-material/Remove';
import AddIcon from '@mui/icons-material/Add';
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
        gap: 0.25,
        height: 40,
        borderRadius: 999,
        border: `1px solid ${COLORS.border}`,
        px: 0.25,
        bgcolor: COLORS.bg.surface,
      }}
    >
      <IconButton size="small" disabled={value <= min} onClick={() => onChange(value - 1)}>
        <RemoveIcon fontSize="small" />
      </IconButton>
      <Box sx={{ minWidth: 28, textAlign: 'center', fontWeight: 700 }}>{value}</Box>
      <IconButton size="small" disabled={value >= max} onClick={() => onChange(value + 1)}>
        <AddIcon fontSize="small" />
      </IconButton>
    </Box>
  );
}

import { Box, Button, Typography } from '@mui/material';
import { MoneyTable } from './MoneyTable';
import { addParticipant, addPizza } from '../../core/store';
import { menu } from '../../core/data';
import type { Totals } from '../../core/pricing';

type Props = {
  totals: Totals;
  isHost: boolean;
  closed: boolean;
};

export function Sidebar({ totals, isHost, closed }: Props) {
  const totalSlices = totals.perParticipant.reduce((s, r) => s + r.slices, 0);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box>
        <Typography variant="h2">Кто сколько должен</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          {closed ? 'финальный расчёт' : 'прогноз · до дедлайна'}
        </Typography>
        <MoneyTable
          rows={totals.perParticipant}
          totalSlices={totalSlices}
          totalRub={totals.orderTotal}
        />
      </Box>

      {isHost && !closed && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <Button variant="contained" onClick={() => addPizza(menu.pizzas[0].id)}>
            Добавить пиццу
          </Button>
          <Button
            variant="outlined"
            onClick={() => {
              const name = window.prompt('Имя участника');
              if (name && name.trim()) addParticipant(name.trim());
            }}
          >
            Добавить участника
          </Button>
          <Button variant="text" color="inherit">
            Изменить дедлайн
          </Button>
        </Box>
      )}
    </Box>
  );
}

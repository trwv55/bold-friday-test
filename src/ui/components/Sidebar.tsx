import { Box, Button, Divider, Paper, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import ScheduleIcon from '@mui/icons-material/Schedule';
import AddBoxIcon from '@mui/icons-material/AddBox';
import { MoneyTable } from './MoneyTable';
import { useStore } from '../../core/store';
import type { Totals } from '../../core/pricing';

type Props = {
  totals: Totals;
  isHost: boolean;
  closed: boolean;
  onNewCollection?: () => void;
  onAddPizza?: () => void;
};

export function Sidebar({ totals, isHost, closed, onNewCollection, onAddPizza }: Props) {
  const addParticipant = useStore((s) => s.addParticipant);
  const totalSlices = totals.perParticipant.reduce((s, r) => s + r.slices, 0);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {isHost && !closed && (
        <Button
          variant="outlined"
          startIcon={<AddBoxIcon />}
          onClick={onNewCollection}
          fullWidth
        >
          Создать новый сбор
        </Button>
      )}

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography variant="h2">Кто сколько должен</Typography>
        <Typography variant="body2" color="text.secondary">
          {closed ? 'финальный расчёт' : 'прогноз · до дедлайна'}
        </Typography>
        <Divider sx={{ my: 1.5 }} />
        <MoneyTable
          rows={totals.perParticipant}
          totalSlices={totalSlices}
          totalRub={totals.orderTotal}
        />
      </Paper>

      {isHost && !closed && (
        <Paper variant="outlined" sx={{ p: 1.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Button variant="contained" startIcon={<AddIcon />} onClick={onAddPizza}>
            Добавить пиццу
          </Button>
          <Button
            variant="outlined"
            startIcon={<PersonAddIcon />}
            onClick={() => {
              const name = window.prompt('Имя участника');
              if (name && name.trim()) addParticipant(name.trim());
            }}
          >
            Добавить участника
          </Button>
          <Button color="inherit" startIcon={<ScheduleIcon />}>
            Изменить дедлайн
          </Button>
        </Paper>
      )}
    </Box>
  );
}

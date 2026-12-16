import { Box, Button, MenuItem, Select, Typography } from '@mui/material';
import { advanceTime, resetScenario, setCurrentUser } from '../../core/store';
import type { Participant } from '../../core/types';
import { COLORS } from '../theme';

type Props = {
  participants: Participant[];
  currentUserId: string;
  demoClock: number;
};

export function DemoStrip({ participants, currentUserId, demoClock }: Props) {
  const d = new Date(demoClock);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        px: 2,
        py: 1,
        bgcolor: COLORS.demo.bg,
        border: `1px dashed ${COLORS.demo.border}`,
        flexWrap: 'wrap',
      }}
    >
      <Typography variant="body2" sx={{ color: COLORS.demo.text, fontWeight: 600 }}>
        ▾ ДЕМО-РЕЖИМ
      </Typography>
      <Select
        size="small"
        value={currentUserId}
        onChange={(e) => setCurrentUser(e.target.value)}
        sx={{ minWidth: 150, bgcolor: '#FFFFFF' }}
      >
        {participants.map((p) => (
          <MenuItem key={p.id} value={p.id}>
            {p.name}
            {p.isHost ? ' · хост' : ''}
          </MenuItem>
        ))}
      </Select>
      {[15, 30, 60].map((m) => (
        <Button key={m} size="small" variant="outlined" onClick={() => advanceTime(m)}>
          {m >= 60 ? `+${m / 60} ч` : `+${m} мин`}
        </Button>
      ))}
      <Typography variant="body2" color="text.secondary">
        сейчас: {hh}:{mm}
      </Typography>
      <Button size="small" sx={{ ml: 'auto' }} onClick={resetScenario}>
        Сброс сценария
      </Button>
    </Box>
  );
}

import { useState } from 'react';
import {
  Box,
  Button,
  Chip,
  IconButton,
  MenuItem,
  Paper,
  Select,
  Typography,
} from '@mui/material';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useStore } from '../../core/store';
import { COLORS } from '../theme';

export function DemoStrip() {
  const participants = useStore((s) => s.collection.participants);
  const currentUserId = useStore((s) => s.currentUserId);
  const demoClock = useStore((s) => s.collection.demoClock);
  const hostId = useStore((s) => s.collection.hostId);
  const status = useStore((s) => s.collection.status);
  const setCurrentUser = useStore((s) => s.setCurrentUser);
  const advanceTime = useStore((s) => s.advanceTime);
  const resetScenario = useStore((s) => s.resetScenario);
  const leaveCollection = useStore((s) => s.leaveCollection);

  const [open, setOpen] = useState(true);
  const d = new Date(demoClock);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const currentName = participants.find((p) => p.id === currentUserId)?.name ?? '';

  const activeParticipants = participants.filter((p) => !p.left);
  const isHost = currentUserId === hostId;
  const canLeave = status === 'open' && !isHost;

  return (
    <Paper
      variant="outlined"
      sx={{
        mx: 2,
        mt: 2,
        bgcolor: COLORS.demo.bg,
        borderColor: COLORS.demo.border,
        borderStyle: 'dashed',
      }}
    >
      {open ? (
        <Box sx={{ px: 2, py: 1, display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <IconButton size="small" onClick={() => setOpen(false)} sx={{ color: COLORS.demo.text }}>
            <ExpandLessIcon fontSize="small" />
          </IconButton>
          <Chip
            label="ДЕМО-РЕЖИМ"
            size="small"
            sx={{ bgcolor: COLORS.demo.text, color: '#FFFFFF', fontWeight: 700 }}
          />
          <Select
            size="small"
            value={currentUserId}
            onChange={(e) => setCurrentUser(e.target.value)}
            sx={{ minWidth: 150, bgcolor: '#FFFFFF' }}
          >
            {activeParticipants.map((p) => (
              <MenuItem key={p.id} value={p.id}>
                {p.name}
                {p.isHost ? ' · хост' : ''}
              </MenuItem>
            ))}
          </Select>
          {canLeave && (
            <Button
              size="small"
              variant="outlined"
              onClick={() => leaveCollection(currentUserId)}
            >
              Покинуть сбор
            </Button>
          )}
          {[15, 30, 60].map((m) => (
            <Button key={m} size="small" variant="outlined" onClick={() => advanceTime(m)}>
              {m >= 60 ? `+${m / 60} ч` : `+${m} мин`}
            </Button>
          ))}
          <Typography variant="body2" color="text.secondary">
            сейчас {hh}:{mm}
          </Typography>
          <Box sx={{ flex: 1 }} />
          <Button size="small" color="inherit" onClick={resetScenario}>
            Сброс сценария
          </Button>
        </Box>
      ) : (
        <Box
          sx={{ px: 2, py: 0.75, display: 'flex', alignItems: 'center', gap: 0.5, cursor: 'pointer' }}
          onClick={() => setOpen(true)}
        >
          <IconButton size="small" sx={{ color: COLORS.demo.text }}>
            <ExpandMoreIcon fontSize="small" />
          </IconButton>
          <Typography variant="body2" sx={{ color: COLORS.demo.text, fontWeight: 600 }}>
            ДЕМО-РЕЖИМ
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
            я — {currentName} · сейчас {hh}:{mm}
          </Typography>
        </Box>
      )}
    </Paper>
  );
}

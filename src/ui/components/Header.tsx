import {
  AppBar,
  Avatar,
  AvatarGroup,
  Box,
  Chip,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import ScheduleIcon from '@mui/icons-material/Schedule';
import logoUrl from '../../assets/pizza-logo.svg';
import { COLORS } from '../theme';
import { participantColor } from '../utils';
import { useStore } from '../../core/store';

function fmtCountdown(deadline: number, now: number) {
  const diff = Math.max(0, deadline - now);
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  const pad = (x: number) => String(x).padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

const fmtDeadline = (deadline: number) =>
  new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(deadline));

export function Header() {
  const name = useStore((s) => s.collection.name);
  const deadline = useStore((s) => s.collection.deadline);
  const demoClock = useStore((s) => s.collection.demoClock);
  const participants = useStore((s) => s.collection.participants);
  const closed = useStore((s) => s.collection.status === 'closed');
  const pizzasCount = useStore((s) => s.collection.pizzas.length);

  const muiTheme = useTheme();
  const showAvatars = useMediaQuery(muiTheme.breakpoints.up('sm'));

  const empty = pizzasCount === 0;

  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{ bgcolor: '#FFFFFF', borderBottom: '1px solid #EFEFEF' }}
    >
      <Toolbar sx={{ minHeight: 72, gap: 2 }}>
        <Box
          component="img"
          src={logoUrl}
          alt="Кусок"
          sx={{ width: 44, height: 44, flexShrink: 0, borderRadius: 2.5 }}
        />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="h2" noWrap>
            {name}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {empty ? 'сбор ещё не настроен' : `дедлайн · ${fmtDeadline(deadline)}`}
          </Typography>
        </Box>
        <Chip
          icon={<ScheduleIcon fontSize="small" />}
          label={
            closed
              ? 'Дедлайн прошёл'
              : empty
                ? '00:00:00'
                : fmtCountdown(deadline, demoClock)
          }
          sx={{ fontWeight: 600, flexShrink: 0 }}
        />
        {showAvatars && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
            <AvatarGroup
              max={4}
              sx={{ '& .MuiAvatar-root': { width: 28, height: 28, fontSize: 12 } }}
            >
              {participants.map((p) => (
                <Avatar key={p.id} sx={{ bgcolor: participantColor(p.id) }}>
                  {p.name[0]}
                </Avatar>
              ))}
            </AvatarGroup>
            <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
              {participants.length} участников
            </Typography>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
}

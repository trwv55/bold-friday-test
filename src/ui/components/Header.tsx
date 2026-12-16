import { Box, Typography } from '@mui/material';

function fmtCountdown(deadline: number, now: number, closed: boolean) {
  const diff = closed ? 0 : Math.max(0, deadline - now);
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  const pad = (x: number) => String(x).padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

type Props = {
  name: string;
  deadline: number;
  demoClock: number;
  participantsCount: number;
  closed: boolean;
};

export function Header({ name, deadline, demoClock, participantsCount, closed }: Props) {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        px: 3,
        height: 72,
        bgcolor: '#FFFFFF',
        borderBottom: '1px solid #EFEFEF',
      }}
    >
      <Box>
        <Typography variant="h2">{name}</Typography>
        <Typography variant="body2" color="text.secondary">
          Сбор кусков · пятница 13:00
        </Typography>
      </Box>
      <Box sx={{ textAlign: 'right' }}>
        <Typography variant="body2" color="text.secondary">
          {closed ? 'Дедлайн прошёл' : 'До дедлайна'}
        </Typography>
        <Typography variant="subtitle1">{fmtCountdown(deadline, demoClock, closed)}</Typography>
        <Typography variant="body2" color="text.secondary">
          {participantsCount} участников
        </Typography>
      </Box>
    </Box>
  );
}

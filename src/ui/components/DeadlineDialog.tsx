import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useStore } from '../../core/store';

const pad = (n: number) => String(n).padStart(2, '0');

type Props = {
  open: boolean;
  onClose: () => void;
};

export function DeadlineDialog({ open, onClose }: Props) {
  const deadline = useStore((s) => s.collection.deadline);
  const demoClock = useStore((s) => s.collection.demoClock);
  const setDeadline = useStore((s) => s.setDeadline);

  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  useEffect(() => {
    if (open) {
      const d = new Date(deadline);
      setDate(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`);
      setTime(`${pad(d.getHours())}:${pad(d.getMinutes())}`);
    }
  }, [open, deadline]);

  const newDeadline = new Date(`${date}T${time}`).getTime();
  const valid = !Number.isNaN(newDeadline) && newDeadline > demoClock;

  const handleSave = () => {
    if (valid) {
      setDeadline(newDeadline);
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle
        sx={{
          m: 0,
          px: 3,
          py: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        Изменить дедлайн
        <IconButton size="small" onClick={onClose} aria-label="close">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ px: 3, pt: 2, pb: 1 }}>
        <Box sx={{ display: 'flex', gap: 2, mt: 0.5 }}>
          <TextField
            label="Дата"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
            fullWidth
          />
          <TextField
            label="Время"
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            InputLabelProps={{ shrink: true }}
            fullWidth
          />
        </Box>
        {!valid && (
          <Typography variant="body2" color="error" sx={{ mt: 1.5 }}>
            Дедлайн должен быть позже текущего времени
          </Typography>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} color="inherit">
          Отмена
        </Button>
        <Button variant="contained" disabled={!valid} onClick={handleSave}>
          Сохранить
        </Button>
      </DialogActions>
    </Dialog>
  );
}

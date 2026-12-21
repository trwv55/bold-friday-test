import { useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  MenuItem,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import { menu, people } from '../../core/data';
import { useStore, buildInviteLink } from '../../core/store';
import { participantColor } from '../utils';
import { COLORS } from '../theme';

type Props = {
  onCancel: () => void;
  onCreated: () => void;
};

type Draft = { id: string; name: string; isHost: boolean };

const pad = (n: number) => String(n).padStart(2, '0');

export function CreateCollectionScreen({ onCancel, onCreated }: Props) {
  const createCollection = useStore((s) => s.createCollection);

  const [participants, setParticipants] = useState<Draft[]>(
    people.map((p, i) => ({ id: p.id, name: p.name, isHost: i === 0 })),
  );
  const [name, setName] = useState('Пятничная пицца');

  const d = new Date(Date.now() + 2 * 3600000);
  const [date, setDate] = useState(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`);
  const [time, setTime] = useState(`${pad(d.getHours())}:${pad(d.getMinutes())}`);

  const [firstPizza, setFirstPizza] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [selectedId, setSelectedId] = useState('');
  const [customName, setCustomName] = useState('');

  const deadline = new Date(`${date}T${time}`).getTime();
  const deadlineValid = !Number.isNaN(deadline) && deadline > Date.now();

  const availablePeople = people.filter(
    (p) => !participants.some((pp) => pp.id === p.id),
  );

  const addParticipant = () => {
    if (selectedId) {
      const p = people.find((pp) => pp.id === selectedId);
      if (p) {
        setParticipants((prev) => [...prev, { id: p.id, name: p.name, isHost: false }]);
      }
    } else if (customName.trim()) {
      setParticipants((prev) => [
        ...prev,
        { id: 'p-' + Date.now(), name: customName.trim(), isHost: false },
      ]);
    }
    setSelectedId('');
    setCustomName('');
    setAddOpen(false);
  };

  const removeParticipant = (id: string) => {
    setParticipants((prev) => prev.filter((p) => p.id !== id || p.isHost));
  };

  const handleCreate = () => {
    const id = createCollection({
      name: name.trim() || 'Пятничная пицца',
      deadline,
      participants,
      firstPizzaMenuId: firstPizza || null,
    });
    console.log(`Ссылки-приглашения для сбора «${name}» (${id}):`);
    participants.forEach((p) =>
      console.log(`${p.isHost ? '★ ' : '  '}${p.name}: ${buildInviteLink(id, p.name)}`),
    );
    onCreated();
  };

  return (
    <Box sx={{ maxWidth: 720, mx: 'auto', px: 2, py: 3 }}>
      <Typography variant="h1" sx={{ mb: 0.5 }}>
        Новый сбор
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        кто участвует, до какого часа собираем куски и с какой пиццы начнём
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Paper variant="outlined" sx={{ p: 2.5 }}>
          <Typography variant="h2" sx={{ mb: 2 }}>
            Основное
          </Typography>
          <TextField
            label="Название сбора"
            value={name}
            onChange={(e) => setName(e.target.value)}
            fullWidth
            sx={{ mb: 2 }}
          />
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              label="Дата"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
              sx={{ flex: 1 }}
            />
            <TextField
              label="Время"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              InputLabelProps={{ shrink: true }}
              sx={{ flex: 1 }}
            />
          </Box>
          {!deadlineValid && (
            <Typography variant="body2" color="error" sx={{ mt: 1 }}>
              Дедлайн должен быть в будущем
            </Typography>
          )}
        </Paper>

        <Paper variant="outlined" sx={{ p: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="h2">Участники</Typography>
            <Chip
              label={`${participants.length} / 30`}
              size="small"
              color={participants.length > 30 ? 'error' : 'default'}
            />
          </Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {participants.map((p) => (
              <Chip
                key={p.id}
                avatar={<Avatar sx={{ bgcolor: participantColor(p.id) }}>{p.name[0]}</Avatar>}
                label={p.isHost ? `${p.name} · хост` : p.name}
                onDelete={p.isHost ? undefined : () => removeParticipant(p.id)}
                sx={
                  p.isHost
                    ? { bgcolor: COLORS.brand.soft, color: COLORS.brand.primary }
                    : undefined
                }
              />
            ))}
            <Chip
              icon={<AddIcon />}
              label="Добавить участника"
              variant="outlined"
              onClick={() => setAddOpen(true)}
            />
          </Box>
        </Paper>

        <Paper variant="outlined" sx={{ p: 2.5 }}>
          <Typography variant="h2" sx={{ mb: 2 }}>
            Первая пицца
          </Typography>
          <TextField
            select
            label="Пицца"
            value={firstPizza}
            onChange={(e) => setFirstPizza(e.target.value)}
            fullWidth
            helperText="необязательно — остальные добавишь после создания"
          >
            <MenuItem value="">Без пиццы</MenuItem>
            {menu.pizzas.map((p) => (
              <MenuItem key={p.id} value={p.id}>
                {p.name} · {p.price} ₽
              </MenuItem>
            ))}
          </TextField>
        </Paper>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5 }}>
          <Button onClick={onCancel} color="inherit">
            Отмена
          </Button>
          <Button variant="contained" disabled={!deadlineValid} onClick={handleCreate}>
            Создать сбор
          </Button>
        </Box>
      </Box>

      <Dialog open={addOpen} onClose={() => setAddOpen(false)} maxWidth="xs" fullWidth>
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
          Добавить участника
          <IconButton size="small" onClick={() => setAddOpen(false)} aria-label="close">
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <TextField
            select
            label="Из списка"
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            fullWidth
            sx={{ mb: 1.5 }}
          >
            <MenuItem value="">— выбери —</MenuItem>
            {availablePeople.map((p) => (
              <MenuItem key={p.id} value={p.id}>
                {p.name}
              </MenuItem>
            ))}
          </TextField>
          <Divider sx={{ my: 1.5 }}>или своё имя</Divider>
          <TextField
            fullWidth
            label="Своё имя"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') addParticipant();
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddOpen(false)}>Отмена</Button>
          <Button
            variant="contained"
            onClick={addParticipant}
            disabled={!selectedId && !customName.trim()}
          >
            Добавить
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

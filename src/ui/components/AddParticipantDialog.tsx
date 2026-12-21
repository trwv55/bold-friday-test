import { useState } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  MenuItem,
  TextField,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { people } from '../../core/data';
import { useStore } from '../../core/store';

type Props = {
  open: boolean;
  onClose: () => void;
};

export function AddParticipantDialog({ open, onClose }: Props) {
  const participants = useStore((s) => s.collection.participants);
  const addParticipant = useStore((s) => s.addParticipant);

  const [selectedId, setSelectedId] = useState('');
  const [customName, setCustomName] = useState('');

  const availablePeople = people.filter(
    (p) => !participants.some((pp) => pp.id === p.id),
  );

  const handleAdd = () => {
    if (selectedId) {
      const p = people.find((pp) => pp.id === selectedId);
      if (p) addParticipant(p.name, p.id);
    } else if (customName.trim()) {
      addParticipant(customName.trim());
    }
    setSelectedId('');
    setCustomName('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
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
        <IconButton size="small" onClick={onClose} aria-label="close">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ px: 3, pt: 2 }}>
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
            if (e.key === 'Enter') handleAdd();
          }}
        />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} color="inherit">
          Отмена
        </Button>
        <Button
          variant="contained"
          onClick={handleAdd}
          disabled={!selectedId && !customName.trim()}
        >
          Добавить
        </Button>
      </DialogActions>
    </Dialog>
  );
}

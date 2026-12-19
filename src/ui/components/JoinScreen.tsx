import { useState } from 'react';
import { Alert, Box, Button, Paper, TextField, Typography } from '@mui/material';
import { useStore, parseInvite } from '../../core/store';

type Props = {
  initialLink?: string;
  onJoined: () => void;
  onBack: () => void;
};

export function JoinScreen({ initialLink = '', onJoined, onBack }: Props) {
  const [link, setLink] = useState(initialLink);
  const collectionId = useStore((s) => s.collection.id);
  const collectionName = useStore((s) => s.collection.name);
  const collectionStatus = useStore((s) => s.collection.status);
  const joinCollection = useStore((s) => s.joinCollection);

  const parsed = parseInvite(link);

  let status: 'empty' | 'valid' | 'not_found' | 'closed' | 'bad' = 'empty';
  if (link.trim() && !parsed) status = 'bad';
  else if (parsed && collectionId !== parsed.c) status = 'not_found';
  else if (parsed && collectionStatus === 'closed') status = 'closed';
  else if (parsed) status = 'valid';

  const handleJoin = () => {
    if (parsed && status === 'valid') {
      const r = joinCollection(parsed.c, parsed.invite);
      if (r === 'ok') {
        history.replaceState(null, '', location.pathname);
        onJoined();
      }
    }
  };

  return (
    <Box sx={{ maxWidth: 560, mx: 'auto', px: 2, py: 6 }}>
      <Paper variant="outlined" sx={{ p: 3 }}>
        <Typography variant="h1" sx={{ mb: 1 }}>
          Приглашение в сбор
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Вставь ссылку-приглашение
        </Typography>
        <TextField
          fullWidth
          label="Ссылка"
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder="http://localhost:5173/?c=abc123&invite=Боря"
          sx={{ mb: 2 }}
        />

        {status === 'valid' && parsed && (
          <Alert severity="success" sx={{ mb: 2 }}>
            Вы приглашены в сбор «{collectionName}» как «{parsed.invite || 'Гость'}»
          </Alert>
        )}
        {status === 'not_found' && (
          <Alert severity="error" sx={{ mb: 2 }}>
            Сбор не найден или ссылка недействительна
          </Alert>
        )}
        {status === 'closed' && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            Сбор уже закрыт
          </Alert>
        )}
        {status === 'bad' && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            Не удалось разобрать ссылку
          </Alert>
        )}

        <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'flex-end' }}>
          <Button onClick={onBack} color="inherit">
            На главную
          </Button>
          <Button variant="contained" disabled={status !== 'valid'} onClick={handleJoin}>
            Присоединиться
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}

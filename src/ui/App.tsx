import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Paper,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useStore } from '../core/store';
import { computeTotals, fmtRub, isHalfHalf } from '../core/pricing';
import { Header } from './components/Header';
import { DemoStrip } from './components/DemoStrip';
import { PizzaCard } from './components/PizzaCard';
import { PizzaDiagram } from './components/PizzaDiagram';
import { Sidebar } from './components/Sidebar';
import { SlicePickerPopup } from './components/SlicePickerPopup';
import { CreateCollectionScreen } from './components/CreateCollectionScreen';
import { JoinScreen } from './components/JoinScreen';
import { AddPizzaPopup } from './components/AddPizzaPopup';
import { COLORS } from './theme';
import type { Pizza } from '../core/types';

type View = 'gathering' | 'create' | 'join';

export default function App() {
  const pizzas = useStore((s) => s.collection.pizzas);
  const participants = useStore((s) => s.collection.participants);
  const hostId = useStore((s) => s.collection.hostId);
  const currentUserId = useStore((s) => s.currentUserId);
  const status = useStore((s) => s.collection.status);

  const claimSlices = useStore((s) => s.claimSlices);
  const releaseOneSlice = useStore((s) => s.releaseOneSlice);
  const claimSlicesByHalf = useStore((s) => s.claimSlicesByHalf);
  const removePizza = useStore((s) => s.removePizza);
  const tick = useStore((s) => s.tick);

  const muiTheme = useTheme();
  const isPhone = useMediaQuery(muiTheme.breakpoints.down('sm'));

  const totals = useMemo(
    () => computeTotals({ pizzas, participants, hostId }),
    [pizzas, participants, hostId],
  );

  const currentUser = participants.find((p) => p.id === currentUserId);
  const isHost = currentUser?.isHost ?? false;
  const closed = status === 'closed';
  const myOwed = totals.perParticipant.find((p) => p.id === currentUserId)?.owed ?? 0;

  const [view, setView] = useState<View>('gathering');
  const [joinLink, setJoinLink] = useState('');
  const [pickerPizza, setPickerPizza] = useState<Pizza | null>(null);
  const [addPizzaOpen, setAddPizzaOpen] = useState(false);

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const c = sp.get('c');
    if (c) {
      const invite = sp.get('invite') || '';
      setJoinLink(
        `${location.origin}${location.pathname}?c=${c}${invite ? `&invite=${encodeURIComponent(invite)}` : ''}`,
      );
      setView('join');
    }
  }, []);

  useEffect(() => {
    const id = setInterval(() => tick(), 1000);
    return () => clearInterval(id);
  }, [tick]);

  const cards = pizzas.map((p) => (
    <PizzaCard
      key={p.id}
      pizza={p}
      activeUserId={currentUserId}
      closed={closed}
      isHost={isHost}
      onOrder={(n) => claimSlices(currentUserId, p.id, n)}
      onReleaseOne={() => releaseOneSlice(currentUserId, p.id)}
      onOpenPicker={isHalfHalf(p) ? () => setPickerPizza(p) : undefined}
      onDelete={() => removePizza(p.id)}
    />
  ));

  const emptyPlaceholder = (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 10, gap: 1.5 }}>
      <PizzaDiagram slices={Array(8).fill(null)} size={120} />
      <Typography variant="h2">Здесь пока пусто</Typography>
      <Typography variant="body1" color="text.secondary">
        Добавь первую пиццу, чтобы начать сбор
      </Typography>
      <Button variant="contained" onClick={() => setAddPizzaOpen(true)}>
        Добавить пиццу
      </Button>
    </Box>
  );

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: COLORS.bg.page }}>
      {view === 'create' ? (
        <CreateCollectionScreen
          onCancel={() => setView('gathering')}
          onCreated={() => setView('gathering')}
        />
      ) : view === 'join' ? (
        <JoinScreen
          initialLink={joinLink}
          onJoined={() => setView('gathering')}
          onBack={() => setView('gathering')}
        />
      ) : (
        <>
          <Header />
          <DemoStrip />

          {closed && (
            <Alert severity={totals.orderedCount > 0 ? 'success' : 'warning'} sx={{ mx: 2, mt: 2 }}>
              {totals.orderedCount > 0
                ? 'Дедлайн прошёл — заказ ушёл в пиццерию.'
                : 'Дедлайн прошёл — заказ не собран.'}
            </Alert>
          )}

          {isPhone ? (
            <>
              <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2, pb: 12 }}>
                {pizzas.length === 0 ? emptyPlaceholder : cards}
              </Box>
              <Paper
                elevation={8}
                sx={{
                  position: 'fixed',
                  left: 0,
                  right: 0,
                  bottom: 0,
                  px: 2,
                  py: 1.5,
                  borderRadius: 0,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Ты должен · {closed ? 'финал' : 'прогноз'}
                  </Typography>
                  <Typography variant="h2">{fmtRub(myOwed)}</Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  активный: {currentUser?.name}
                </Typography>
              </Paper>
            </>
          ) : (
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', lg: 'row' },
                gap: 2,
                p: 2,
                maxWidth: 1440,
                mx: 'auto',
              }}
            >
              <Box sx={{ flex: 1 }}>
                {pizzas.length === 0 ? (
                  emptyPlaceholder
                ) : (
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                      gap: 2,
                      alignContent: 'start',
                    }}
                  >
                    {cards}
                  </Box>
                )}
              </Box>
              <Box sx={{ width: { xs: '100%', lg: 360 }, flexShrink: 0 }}>
                <Sidebar
                  totals={totals}
                  isHost={isHost}
                  closed={closed}
                  onNewCollection={() => setView('create')}
                  onAddPizza={() => setAddPizzaOpen(true)}
                />
              </Box>
            </Box>
          )}
        </>
      )}

      <SlicePickerPopup
        pizza={pickerPizza}
        activeUserId={currentUserId}
        onClose={() => setPickerPizza(null)}
        onConfirm={(l, r) => {
          if (pickerPizza) claimSlicesByHalf(currentUserId, pickerPizza.id, l, r);
          setPickerPizza(null);
        }}
      />

      <AddPizzaPopup open={addPizzaOpen} onClose={() => setAddPizzaOpen(false)} />
    </Box>
  );
}

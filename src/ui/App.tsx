import { useMemo, useSyncExternalStore } from 'react';
import { Box, Typography, useMediaQuery, useTheme } from '@mui/material';
import { getState, getVersion, subscribe, claimSlices, releaseSlices } from '../core/store';
import { computeTotals, fmtRub } from '../core/pricing';
import { Header } from './components/Header';
import { DemoStrip } from './components/DemoStrip';
import { PizzaCard } from './components/PizzaCard';
import { Sidebar } from './components/Sidebar';
import { COLORS } from './theme';

export default function App() {
  useSyncExternalStore(subscribe, getVersion);
  const state = getState();
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('md'));

  const totals = useMemo(() => computeTotals(state), [state]);
  const { collection, currentUserId } = state;
  const currentUser = collection.participants.find((p) => p.id === currentUserId);
  const isHost = currentUser?.isHost ?? false;
  const closed = collection.status === 'closed';
  const myOwed = totals.perParticipant.find((p) => p.id === currentUserId)?.owed ?? 0;

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: COLORS.bg.page }}>
      <Header
        name="Пятничная пицца"
        deadline={collection.deadline}
        demoClock={collection.demoClock}
        participantsCount={collection.participants.length}
        closed={closed}
      />
      <DemoStrip
        participants={collection.participants}
        currentUserId={currentUserId}
        demoClock={collection.demoClock}
      />

      {closed && (
        <Box
          sx={{
            px: 3,
            py: 1,
            bgcolor: COLORS.status.successBg,
            color: COLORS.status.success,
            fontWeight: 600,
          }}
        >
          Дедлайн прошёл — сбор закрыт. Заказ{' '}
          {totals.orderedCount > 0 ? 'ушёл в пиццерию' : 'не собран'}.
        </Box>
      )}

      {isMobile ? (
        <>
          <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2, pb: 12 }}>
            {collection.pizzas.map((p) => (
              <PizzaCard
                key={p.id}
                pizza={p}
                activeUserId={currentUserId}
                closed={closed}
                onOrder={(n) => claimSlices(currentUserId, p.id, n)}
                onRelease={() => releaseSlices(currentUserId, p.id)}
              />
            ))}
          </Box>
          <Box
            sx={{
              position: 'fixed',
              left: 0,
              right: 0,
              bottom: 0,
              px: 2,
              py: 1.5,
              bgcolor: COLORS.bg.surface,
              borderTop: `1px solid ${COLORS.divider}`,
            }}
          >
            <Typography variant="body2" color="text.secondary">
              Ты должен · {closed ? 'финал' : 'прогноз'}
            </Typography>
            <Typography variant="subtitle1">{fmtRub(myOwed)}</Typography>
          </Box>
        </>
      ) : (
        <Box sx={{ display: 'flex', gap: 2, p: 3, maxWidth: 1440, mx: 'auto' }}>
          <Box
            sx={{
              flex: 1,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
              gap: 2,
            }}
          >
            {collection.pizzas.map((p) => (
              <PizzaCard
                key={p.id}
                pizza={p}
                activeUserId={currentUserId}
                closed={closed}
                onOrder={(n) => claimSlices(currentUserId, p.id, n)}
                onRelease={() => releaseSlices(currentUserId, p.id)}
              />
            ))}
          </Box>
          <Box sx={{ width: 360, flexShrink: 0 }}>
            <Sidebar totals={totals} isHost={isHost} closed={closed} />
          </Box>
        </Box>
      )}
    </Box>
  );
}

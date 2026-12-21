import { useMemo } from 'react';
import {
  Box,
  Chip,
  Paper,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import InfoIcon from '@mui/icons-material/Info';
import { useStore } from '../../core/store';
import { computeTotals, claimedCount, isOrdered, fmtRub } from '../../core/pricing';
import { PizzaDiagram } from './PizzaDiagram';
import { MoneyTable } from './MoneyTable';
import { COLORS } from '../theme';
import type { Pizza } from '../../core/types';

function plural(n: number, one: string, few: string, many: string): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

export function ResultScreen() {
  const pizzas = useStore((s) => s.collection.pizzas);
  const participants = useStore((s) => s.collection.participants);
  const hostId = useStore((s) => s.collection.hostId);

  const totals = useMemo(
    () => computeTotals({ pizzas, participants, hostId }),
    [pizzas, participants, hostId],
  );

  const ordered = pizzas.filter(isOrdered);
  const cancelled = pizzas.filter((p) => !isOrdered(p));
  const goneIds = participants.filter((p) => p.left).map((p) => p.id);
  const sent = ordered.length > 0;
  const totalSlices = totals.perParticipant.reduce((s, r) => s + r.slices, 0);

  const muiTheme = useTheme();
  const isPhone = useMediaQuery(muiTheme.breakpoints.down('sm'));

  const pizzaCard = (p: Pizza, inOrder: boolean) => (
    <Paper
      key={p.id}
      variant="outlined"
      sx={{
        p: 2,
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        opacity: inOrder ? 1 : 0.55,
      }}
    >
      <PizzaDiagram slices={p.slices.map((s) => s.ownerId)} size={64} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="h2" noWrap>
          {p.name}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {claimedCount(p)} из 8 · {fmtRub(p.price)}
        </Typography>
      </Box>
      <Chip
        size="small"
        label={inOrder ? 'в заказе' : 'отменена'}
        sx={{
          flexShrink: 0,
          fontWeight: 600,
          bgcolor: inOrder ? COLORS.status.successBg : COLORS.bg.hover,
          color: inOrder ? COLORS.status.success : COLORS.text.muted,
        }}
      />
    </Paper>
  );

  return (
    <Box sx={{ maxWidth: 1440, mx: 'auto', px: 2, py: 2 }}>
      <Paper
        variant="outlined"
        sx={{
          p: 3,
          textAlign: 'center',
          borderColor: sent ? COLORS.status.success : COLORS.status.warning,
          bgcolor: sent ? COLORS.status.successBg : COLORS.status.warningBg,
        }}
      >
        {sent ? (
          <CheckCircleIcon sx={{ fontSize: 48, color: COLORS.status.success, mb: 1 }} />
        ) : (
          <InfoIcon sx={{ fontSize: 48, color: COLORS.status.warning, mb: 1 }} />
        )}
        <Typography variant="h1" sx={{ mb: 0.5 }}>
          {sent ? 'Заказ ушёл в пиццерию' : 'Заказ не собран'}
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {sent
            ? `${ordered.length} ${plural(ordered.length, 'пицца', 'пиццы', 'пицц')} · ${fmtRub(totals.orderTotal)}`
            : 'ни одна пицца не набрала порог 6 кусков'}
        </Typography>
        {sent && (
          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', flexWrap: 'wrap', mt: 1.5 }}>
            <Chip size="small" label={`скидка ${totals.discountPercent}%`} />
            <Chip size="small" label={`доставка ${fmtRub(totals.delivery)}`} />
            <Chip size="small" label={`${totalSlices} кусков`} />
          </Box>
        )}
      </Paper>

      <Box
        sx={{
          display: 'flex',
          flexDirection: isPhone ? 'column' : 'row',
          gap: 2,
          mt: 2,
          alignItems: 'flex-start',
        }}
      >
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {ordered.length > 0 && (
            <Box>
              <Typography variant="subtitle1" sx={{ mb: 1 }}>
                В заказе
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {ordered.map((p) => pizzaCard(p, true))}
              </Box>
            </Box>
          )}
          {cancelled.length > 0 && (
            <Box>
              <Typography variant="subtitle1" sx={{ mb: 1, color: COLORS.text.muted }}>
                Отменены
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {cancelled.map((p) => pizzaCard(p, false))}
              </Box>
            </Box>
          )}
        </Box>

        <Box sx={{ width: isPhone ? '100%' : 360, flexShrink: 0 }}>
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography variant="h2">Кто сколько должен</Typography>
            <Typography variant="body2" color="text.secondary">
              финальный расчёт
            </Typography>
            <MoneyTable
              rows={totals.perParticipant}
              totalSlices={totalSlices}
              totalRub={totals.orderTotal}
              goneIds={goneIds}
              discountPercent={totals.discountPercent}
            />
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}

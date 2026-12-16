import { useState } from 'react';
import { Box, Button, Card, Typography } from '@mui/material';
import { PizzaDiagram } from './PizzaDiagram';
import { Stepper } from './Stepper';
import { claimedCount, freeSlices, slicePriceOf, fmtRub } from '../../core/pricing';
import { menu } from '../../core/data';
import type { Pizza } from '../../core/types';
import { COLORS } from '../theme';

type Props = {
  pizza: Pizza;
  activeUserId: string;
  closed: boolean;
  onOrder: (count: number) => void;
  onRelease: () => void;
};

export function PizzaCard({ pizza, activeUserId, closed, onOrder, onRelease }: Props) {
  const occupied = claimedCount(pizza);
  const free = freeSlices(pizza);
  const my = pizza.slices.filter((s) => s.ownerId === activeUserId).length;
  const [count, setCount] = useState(1);
  const c = Math.min(Math.max(count, 1), free);
  const ok = occupied >= menu.min_slices_to_order;

  return (
    <Card
      sx={{
        width: 320,
        p: 1.5,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        boxShadow: '0 2px 8px 0 rgba(0,0,0,0.06)',
        border: `1px solid ${COLORS.border}`,
      }}
    >
      <PizzaDiagram
        slices={pizza.slices.map((s) => s.ownerId)}
        size={72}
        activeUserId={activeUserId}
      />
      <Typography variant="h2" sx={{ mt: 1 }}>
        {pizza.name}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {fmtRub(pizza.price)} · кусок {fmtRub(slicePriceOf(pizza))}
      </Typography>
      <Box
        sx={{
          mt: 1,
          px: 2,
          py: 0.5,
          borderRadius: 999,
          bgcolor: ok ? COLORS.status.successBg : COLORS.status.warningBg,
          color: ok ? COLORS.status.success : COLORS.status.warning,
          fontSize: 13,
          fontWeight: 500,
        }}
      >
        {ok
          ? `${occupied} из 8 · набрана`
          : `${occupied} из 8 · нужно ${menu.min_slices_to_order - occupied}`}
      </Box>

      {!closed &&
        (free > 0 ? (
          <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', mt: 1.5 }}>
            <Button
              variant="contained"
              size="small"
              onClick={() => onOrder(c)}
              sx={{ px: 2 }}
            >
              Заказать
            </Button>
            <Stepper value={c} min={1} max={free} onChange={setCount} />
          </Box>
        ) : my > 0 ? (
          <Button variant="outlined" size="small" sx={{ mt: 1.5 }} onClick={onRelease}>
            Убрать {my} кус.
          </Button>
        ) : (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
            нет мест
          </Typography>
        ))}
    </Card>
  );
}

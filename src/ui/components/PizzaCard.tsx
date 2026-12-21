import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  LinearProgress,
  Typography,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import RemoveIcon from '@mui/icons-material/Remove';
import { PizzaDiagram } from './PizzaDiagram';
import { Stepper } from './Stepper';
import {
  claimedCount,
  freeSlices,
  slicePriceOf,
  fmtRub,
  isHalfHalf,
} from '../../core/pricing';
import { menu } from '../../core/data';
import type { Pizza } from '../../core/types';
import { COLORS } from '../theme';

type Props = {
  pizza: Pizza;
  activeUserId: string;
  closed: boolean;
  isHost?: boolean;
  onOrder: (count: number) => void;
  onReleaseOne: () => void;
  onOpenPicker?: () => void;
  onDelete?: () => void;
};

export function PizzaCard({
  pizza,
  activeUserId,
  closed,
  isHost,
  onOrder,
  onReleaseOne,
  onOpenPicker,
  onDelete,
}: Props) {
  const occupied = claimedCount(pizza);
  const free = freeSlices(pizza);
  const my = pizza.slices.filter((s) => s.ownerId === activeUserId).length;
  const [count, setCount] = useState(1);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    setCount(1);
  }, [activeUserId]);

  const c = Math.min(Math.max(count, 1), free);
  const ok = occupied >= menu.min_slices_to_order;
  const progress = (occupied / menu.slices_per_pizza) * 100;
  const half = isHalfHalf(pizza);
  const canDelete = isHost && !closed;

  return (
    <Card
      sx={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        transition: 'box-shadow .2s ease',
        '&:hover': { boxShadow: '0 12px 28px 0 rgba(0,0,0,0.10)' },
      }}
    >
      {canDelete && (
        <IconButton
          size="small"
          onClick={() => (occupied > 0 ? setConfirmOpen(true) : onDelete?.())}
          sx={{
            position: 'absolute',
            top: 8,
            right: 8,
            color: COLORS.text.muted,
            '&:hover': { color: COLORS.status.danger },
          }}
        >
          <DeleteOutlineIcon fontSize="small" />
        </IconButton>
      )}

      <CardContent
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          flex: 1,
          px: 2,
          pt: 2.5,
          pb: 1,
        }}
      >
        <PizzaDiagram
          slices={pizza.slices.map((s) => s.ownerId)}
          size={84}
          activeUserId={activeUserId}
        />
        <Typography variant="h2" sx={{ mt: 1.5 }}>
          {pizza.name}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {half
            ? `${pizza.left!.name} · ${pizza.right!.name}`
            : `${fmtRub(pizza.price)} · кусок ${fmtRub(slicePriceOf(pizza))}`}
        </Typography>

        <Box sx={{ width: '100%', mt: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
          <LinearProgress
            variant="determinate"
            value={progress}
            color={ok ? 'success' : 'warning'}
            sx={{ flex: 1, height: 6 }}
          />
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ whiteSpace: 'nowrap', minWidth: 24, textAlign: 'right' }}
          >
            {occupied}/{menu.slices_per_pizza}
          </Typography>
        </Box>

        <Chip
          size="small"
          label={
            ok
              ? `${occupied} из 8 · набрана`
              : `${occupied} из 8 · нужно ${menu.min_slices_to_order - occupied}`
          }
          sx={{
            mt: 1.25,
            bgcolor: ok ? COLORS.status.successBg : COLORS.status.warningBg,
            color: ok ? COLORS.status.success : COLORS.status.warning,
          }}
        />
      </CardContent>

      <CardActions
        sx={{
          flexDirection: 'column',
          gap: 0.5,
          justifyContent: 'center',
          px: 2,
          pb: 2,
          pt: 0.5,
        }}
      >
        {!closed && (
          <>
            {free > 0 &&
              (half ? (
                <Button variant="contained" onClick={onOpenPicker}>
                  Выбрать куски
                </Button>
              ) : (
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <Stepper value={c} min={1} max={free} onChange={setCount} />
                  <Button variant="contained" onClick={() => onOrder(c)}>
                    Заказать
                  </Button>
                </Box>
              ))}
            {my > 0 && (
              <Button
                size="small"
                variant="text"
                color="inherit"
                startIcon={<RemoveIcon fontSize="small" />}
                onClick={onReleaseOne}
              >
                Убрать кусок · осталось {my}
              </Button>
            )}
            {free === 0 && my === 0 && (
              <Typography variant="body2" color="text.secondary">
                нет мест
              </Typography>
            )}
          </>
        )}
      </CardActions>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Удалить пиццу?</DialogTitle>
        <DialogContent>
          <Typography>
            На пицце {occupied} занятых кусков — они освободятся вместе с пиццей.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)} color="inherit">
            Отмена
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={() => {
              setConfirmOpen(false);
              onDelete?.();
            }}
          >
            Удалить
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
}

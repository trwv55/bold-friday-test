import { useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { menu, RUB } from '../../core/data';
import { useStore } from '../../core/store';
import { pizzaPhoto } from '../photos';
import { fmtRub } from '../../core/pricing';
import { PizzaDiagram } from './PizzaDiagram';
import { COLORS } from '../theme';

type Props = {
  open: boolean;
  onClose: () => void;
};

const cardSx = {
  cursor: 'pointer',
  border: `1px solid ${COLORS.border}`,
  borderRadius: 2.5,
  overflow: 'hidden',
  transition: 'box-shadow .15s ease, transform .15s ease',
  '&:hover': { boxShadow: 3, transform: 'translateY(-2px)' },
} as const;

export function AddPizzaPopup({ open, onClose }: Props) {
  const addPizza = useStore((s) => s.addPizza);
  const addHalfPizza = useStore((s) => s.addHalfPizza);

  const [mode, setMode] = useState<'grid' | 'half'>('grid');
  const [leftId, setLeftId] = useState('');
  const [rightId, setRightId] = useState('');

  const halfFlavors = menu.pizzas.filter((p) => p.half_allowed);
  const leftFlavor = menu.pizzas.find((p) => p.id === leftId);
  const rightFlavor = menu.pizzas.find((p) => p.id === rightId);
  const halfValid = !!leftFlavor && !!rightFlavor && leftId !== rightId;
  const halfPrice =
    leftFlavor && rightFlavor
      ? Math.round(((leftFlavor.price + rightFlavor.price) / 2) * RUB)
      : 0;

  const handleClose = () => {
    setMode('grid');
    setLeftId('');
    setRightId('');
    onClose();
  };

  const addWhole = (menuId: string) => {
    addPizza(menuId);
    handleClose();
  };

  const addHalf = () => {
    if (halfValid) {
      addHalfPizza(leftId, rightId);
      handleClose();
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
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
        {mode === 'grid' ? 'Добавить пиццу' : 'Половина-на-половину'}
        <IconButton size="small" onClick={handleClose} aria-label="close">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ px: 3, pb: 3, pt: 2 }}>
        {mode === 'grid' ? (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: 2,
            }}
          >
            {menu.pizzas.map((p) => {
              const photo = pizzaPhoto(p.id);
              return (
                <Box key={p.id} onClick={() => addWhole(p.id)} sx={cardSx}>
                  <Box
                    sx={{
                      height: 150,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: '#F5F5F5',
                    }}
                  >
                    {photo ? (
                      <Box
                        component="img"
                        src={photo}
                        alt={p.name}
                        sx={{
                          maxWidth: '100%',
                          maxHeight: '100%',
                          objectFit: 'contain',
                        }}
                      />
                    ) : (
                      <PizzaDiagram slices={Array(8).fill(null)} size={72} />
                    )}
                  </Box>
                  <Box sx={{ px: 2, py: 1.5 }}>
                    <Typography variant="body1" sx={{ fontWeight: 600 }} noWrap>
                      {p.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {p.price} ₽
                    </Typography>
                  </Box>
                </Box>
              );
            })}

            <Box onClick={() => setMode('half')} sx={cardSx}>
              <Box
                sx={{
                  height: 150,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: '#F5F5F5',
                }}
              >
                <Box
                  sx={{
                    width: 64,
                    height: 64,
                    borderRadius: '50%',
                    background: `linear-gradient(to right, ${COLORS.brand.primary} 50%, #F9DF96 50%)`,
                    border: '5px solid #F6B361',
                    boxSizing: 'border-box',
                  }}
                />
              </Box>
              <Box sx={{ px: 2, py: 1.5 }}>
                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                  Половина-на-половину
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  две начинки на одной пицце
                </Typography>
              </Box>
            </Box>
          </Box>
        ) : (
          <Box>
            <Button
              size="small"
              startIcon={<ArrowBackIcon />}
              onClick={() => setMode('grid')}
              sx={{ mb: 2 }}
            >
              Назад
            </Button>

            <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
              <TextField
                select
                label="Левая половина"
                value={leftId}
                onChange={(e) => setLeftId(e.target.value)}
                fullWidth
              >
                {halfFlavors.map((p) => (
                  <MenuItem key={p.id} value={p.id}>
                    {p.name}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Правая половина"
                value={rightId}
                onChange={(e) => setRightId(e.target.value)}
                fullWidth
              >
                {halfFlavors.map((p) => (
                  <MenuItem key={p.id} value={p.id}>
                    {p.name}
                  </MenuItem>
                ))}
              </TextField>
            </Box>

            {halfValid && (
              <Typography variant="body1" sx={{ mt: 2, textAlign: 'center' }}>
                {leftFlavor!.name} + {rightFlavor!.name} · {fmtRub(halfPrice)}
              </Typography>
            )}

            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
              <Button variant="contained" disabled={!halfValid} onClick={addHalf}>
                Добавить
              </Button>
            </Box>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
}

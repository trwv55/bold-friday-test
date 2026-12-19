import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material';
import { menu } from '../../core/data';
import { useStore } from '../../core/store';
import { pizzaPhoto } from '../photos';
import { PizzaDiagram } from './PizzaDiagram';
import { COLORS } from '../theme';

type Props = {
  open: boolean;
  onClose: () => void;
};

export function AddPizzaPopup({ open, onClose }: Props) {
  const addPizza = useStore((s) => s.addPizza);

  const handleAdd = (menuId: string) => {
    addPizza(menuId);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Добавить пиццу</DialogTitle>
      <DialogContent sx={{ pb: 3 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
            gap: 1.5,
          }}
        >
          {menu.pizzas.map((p) => {
            const photo = pizzaPhoto(p.id);
            return (
              <Box
                key={p.id}
                onClick={() => handleAdd(p.id)}
                sx={{
                  cursor: 'pointer',
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 2.5,
                  overflow: 'hidden',
                  transition: 'box-shadow .15s ease, transform .15s ease',
                  '&:hover': { boxShadow: 3, transform: 'translateY(-2px)' },
                }}
              >
                {photo ? (
                  <Box
                    component="img"
                    src={photo}
                    alt={p.name}
                    sx={{ width: '100%', height: 100, objectFit: 'cover', display: 'block' }}
                  />
                ) : (
                  <Box
                    sx={{
                      height: 100,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: '#F5F5F5',
                    }}
                  >
                    <PizzaDiagram slices={Array(8).fill(null)} size={56} />
                  </Box>
                )}
                <Box sx={{ px: 1.5, py: 1 }}>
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
        </Box>
      </DialogContent>
    </Dialog>
  );
}

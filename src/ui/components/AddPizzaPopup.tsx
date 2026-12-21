import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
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
        Добавить пиццу
        <IconButton size="small" onClick={onClose} aria-label="close">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ px: 3, pb: 3, pt: 2 }}>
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
        </Box>
      </DialogContent>
    </Dialog>
  );
}

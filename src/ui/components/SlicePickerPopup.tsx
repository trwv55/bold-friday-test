import { useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { PizzaDiagram } from './PizzaDiagram';
import { Stepper } from './Stepper';
import { sliceBasePrice, fmtRub, freeSlicesByHalf } from '../../core/pricing';
import type { Pizza } from '../../core/types';

type HalfRowProps = {
  name: string;
  price: number;
  free: number;
  value: number;
  onChange: (v: number) => void;
};

function HalfRow({ name, price, free, value, onChange }: HalfRowProps) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
      <Box>
        <Typography variant="body1">{name}</Typography>
        <Typography variant="body2" color="text.secondary">
          {fmtRub(price)} / кусок · свободно {free}
        </Typography>
      </Box>
      <Stepper value={value} min={0} max={free} onChange={onChange} />
    </Box>
  );
}

type Props = {
  pizza: Pizza | null;
  activeUserId: string;
  onClose: () => void;
  onConfirm: (left: number, right: number) => void;
};

export function SlicePickerPopup({ pizza, activeUserId, onClose, onConfirm }: Props) {
  const [leftCount, setLeftCount] = useState(0);
  const [rightCount, setRightCount] = useState(0);
  const muiTheme = useTheme();
  const fullScreen = useMediaQuery(muiTheme.breakpoints.down('sm'));

  if (!pizza || !pizza.left || !pizza.right) return null;

  const free = freeSlicesByHalf(pizza);
  const leftPrice = sliceBasePrice(pizza, 0);
  const rightPrice = sliceBasePrice(pizza, 4);
  const total = leftCount * leftPrice + rightCount * rightPrice;
  const count = leftCount + rightCount;

  return (
    <Dialog open={!!pizza} onClose={onClose} fullScreen={fullScreen} maxWidth="sm" fullWidth>
      <DialogTitle
        sx={{
          m: 0,
          px: 3,
          py: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h6" component="div">
            {pizza.name}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
            половина-на-половину · выбери куски
          </Typography>
        </Box>
        <IconButton size="small" onClick={onClose} aria-label="close">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent
        sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, pt: 1, pb: 3 }}
      >
        <PizzaDiagram
          slices={pizza.slices.map((s) => s.ownerId)}
          size={150}
          activeUserId={activeUserId}
        />
        <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <HalfRow
            name={pizza.left.name}
            price={leftPrice}
            free={free.left}
            value={leftCount}
            onChange={setLeftCount}
          />
          <HalfRow
            name={pizza.right.name}
            price={rightPrice}
            free={free.right}
            value={rightCount}
            onChange={setRightCount}
          />
        </Box>
        <Divider sx={{ width: '100%' }} />
        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="body1">Итого · {count} кусков</Typography>
          <Typography variant="h2">{fmtRub(total)}</Typography>
        </Box>
        <Button
          variant="contained"
          fullWidth
          disabled={count === 0}
          onClick={() => onConfirm(leftCount, rightCount)}
        >
          Подтвердить
        </Button>
      </DialogContent>
    </Dialog>
  );
}

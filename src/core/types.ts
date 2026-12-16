export type Slice = { ownerId: string | null };

export type Pizza = {
  id: string;
  menuId: string;
  name: string;
  price: number; // копейки
  vegetarian: boolean;
  halfAllowed: boolean;
  slices: Slice[]; // длина 8
};

export type Participant = {
  id: string;
  name: string;
  isHost: boolean;
  left: boolean;
};

export type Collection = {
  status: 'open' | 'closed';
  hostId: string;
  deadline: number; // epoch ms
  demoClock: number; // виртуальное «сейчас»
  participants: Participant[];
  pizzas: Pizza[];
};

export type State = {
  collection: Collection;
  currentUserId: string;
};

export type MenuItem = {
  id: string;
  name: string;
  price: number; // рубли
  vegetarian: boolean;
  half_allowed: boolean;
  note?: string;
};

export type Menu = {
  currency: string;
  slices_per_pizza: number;
  slices_per_half: number;
  min_slices_to_order: number;
  delivery_fee: number; // рубли
  volume_discounts: { from_pizzas: number; percent: number }[];
  pizzas: MenuItem[];
};

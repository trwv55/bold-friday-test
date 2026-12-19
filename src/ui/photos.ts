import margherita from '../assets/pizza-margherita.jpeg';
import pepperoni from '../assets/pizza-pepperoni.jpg';

export const pizzaPhotos: Record<string, string> = {
  margherita,
  pepperoni,
};

export const pizzaPhoto = (menuId: string): string | undefined =>
  pizzaPhotos[menuId];

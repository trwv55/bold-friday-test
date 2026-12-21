import margherita from '../assets/pizza-margherita.jpeg';
import pepperoni from '../assets/pizza-pepperoni.jpg';
import mushroom from '../assets/mushrooms.jpeg';
import bbqChicken from '../assets/chiken-bbq.jpg';
import fourCheese from '../assets/4-cheese.jpeg';
import hawaiian from '../assets/gawai.jpeg';

export const pizzaPhotos: Record<string, string> = {
  margherita,
  pepperoni,
  mushroom,
  bbq_chicken: bbqChicken,
  four_cheese: fourCheese,
  hawaiian,
};

export const pizzaPhoto = (menuId: string): string | undefined =>
  pizzaPhotos[menuId];

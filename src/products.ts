export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  rating: number;
  stock: number;
  category: string;
  brand?: string;
  thumbnail: string;
  images: string[];
}

export const categories = [
  { image: 'tecnologia', name: 'Tecnología', keys: ['laptops', 'smartphones', 'mobile-accessories', 'tablets'] },
  { image: 'hogar', name: 'Hogar', keys: ['furniture', 'home-decoration', 'kitchen-accessories'] },
  { image: 'belleza', name: 'Belleza', keys: ['beauty', 'fragrances', 'skin-care'] },
  { image: 'moda', name: 'Moda', keys: ['mens-shirts', 'mens-shoes', 'mens-watches', 'womens-bags', 'womens-dresses', 'womens-jewellery', 'womens-shoes', 'womens-watches', 'sunglasses', 'tops'] },
];

const categoryLabels: Record<string, string> = {
  beauty: 'Belleza', fragrances: 'Fragancias', furniture: 'Muebles', groceries: 'Alimentos',
  'home-decoration': 'Decoración', 'kitchen-accessories': 'Cocina', laptops: 'Computadoras',
  'mens-shirts': 'Camisas', 'mens-shoes': 'Calzado', 'mens-watches': 'Relojes',
  'mobile-accessories': 'Accesorios móviles', motorcycle: 'Motocicletas', 'skin-care': 'Cuidado de la piel',
  smartphones: 'Teléfonos', 'sports-accessories': 'Deportes', sunglasses: 'Gafas de sol',
  tablets: 'Tabletas', tops: 'Blusas', vehicle: 'Vehículos', 'womens-bags': 'Bolsos',
  'womens-dresses': 'Vestidos', 'womens-jewellery': 'Joyería', 'womens-shoes': 'Calzado',
  'womens-watches': 'Relojes',
};

const money = new Intl.NumberFormat('es-GT', { style: 'currency', currency: 'USD', currencyDisplay: 'code' });
export const price = (value: number) => money.format(value);
export const label = (key: string) => categoryLabels[key] ?? key.replaceAll('-', ' ');

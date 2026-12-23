export interface Review {
  rating: number;
  comment: string;
  date: string;
  reviewerName: string;
}

export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  category: string;
  brand?: string;
  sku?: string;
  weight?: number;
  dimensions?: { width: number; height: number; depth: number };
  reviews?: Review[];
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

export const hasDeal = (product: Product) => product.discountPercentage >= 10;
export const originalPrice = (product: Product) => product.price / (1 - product.discountPercentage / 100);

export function stockLabel(stock: number) {
  if (stock === 0) return 'Agotado';
  if (stock <= 10) return stock === 1 ? 'Última unidad' : `Últimas ${stock} unidades`;
  return 'Disponible';
}

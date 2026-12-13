export type UserRole = 'customer' | 'admin';

export type ShoeCategory = 'Running' | 'Urbano' | 'Botas' | 'Formal' | 'Infantil';
export type ShoeGender = 'Hombre' | 'Mujer' | 'Unisex' | 'Infantil';
export type SizeSystem = 'EU' | 'US' | 'UK' | 'CM';
export type OrderStatus = 'Pendiente' | 'Confirmado' | 'En camino' | 'Entregado' | 'Cancelado';
export type IllustrationType = 'oxford' | 'loafer' | 'sneaker' | 'boot' | 'runner';

export interface ShoeSize {
  eu: string;
  us: string;
  uk: string;
  cm: number;
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: ShoeCategory;
  gender: ShoeGender;
  priceCents: number;
  colorway: string;
  description: string;
  imageUrl: string;
  illustrationType?: IllustrationType;
  featured: boolean;
  active: boolean;
  sizes: ShoeSize[];
  createdAt: string;
  updatedAt: string;
}

export interface UserPublic {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productBrand: string;
  imageUrl: string;
  illustrationType?: IllustrationType;
  sizeEu: string;
  sizeUs: string;
  sizeCm: number;
  unitPriceCents: number;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  shippingPhone: string;
  shippingAddress: string;
  shippingCity: string;
  paymentMethod: string;
  status: OrderStatus;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  items: OrderItem[];
  createdAt: string;
}

export interface CartItem {
  product: Product;
  size: ShoeSize;
  quantity: number;
}

export interface AuthStatus {
  adminClaimed: boolean;
  envPasscodeConfigured: boolean;
}

// Universal size equivalence chart covering Kids (EU 24-34) through Adult (EU 35-47)
export const UNIVERSAL_SIZE_CHART: Array<Omit<ShoeSize, 'stock'>> = [
  { eu: '24', us: '8C', uk: '7', cm: 14.5 },
  { eu: '25', us: '8.5C', uk: '7.5', cm: 15.2 },
  { eu: '26', us: '9.5C', uk: '8.5', cm: 16.0 },
  { eu: '27', us: '10C', uk: '9.5', cm: 16.7 },
  { eu: '28', us: '11C', uk: '10.5', cm: 17.5 },
  { eu: '29', us: '11.5C', uk: '11', cm: 18.2 },
  { eu: '30', us: '12.5C', uk: '12', cm: 19.0 },
  { eu: '31', us: '13C', uk: '12.5', cm: 19.5 },
  { eu: '32', us: '1Y', uk: '13.5', cm: 20.2 },
  { eu: '33', us: '1.5Y', uk: '1', cm: 20.8 },
  { eu: '34', us: '2.5Y', uk: '2', cm: 21.5 },
  { eu: '35', us: '3.5 / 5W', uk: '3', cm: 22.0 },
  { eu: '36', us: '4.5 / 6W', uk: '3.5', cm: 22.8 },
  { eu: '37', us: '5 / 6.5W', uk: '4.5', cm: 23.5 },
  { eu: '38', us: '6 / 7.5W', uk: '5.5', cm: 24.2 },
  { eu: '39', us: '6.5 / 8W', uk: '6', cm: 24.8 },
  { eu: '40', us: '7 / 8.5W', uk: '6.5', cm: 25.5 },
  { eu: '41', us: '8 / 9.5W', uk: '7', cm: 26.2 },
  { eu: '42', us: '8.5 / 10W', uk: '7.5', cm: 26.8 },
  { eu: '43', us: '9.5 / 11W', uk: '8.5', cm: 27.5 },
  { eu: '44', us: '10.5', uk: '9.5', cm: 28.2 },
  { eu: '45', us: '11.5', uk: '10.5', cm: 29.0 },
  { eu: '46', us: '12', uk: '11', cm: 29.6 },
  { eu: '47', us: '13', uk: '12', cm: 30.5 },
];

export function formatPrice(cents: number): string {
  const dollars = cents / 100;
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(dollars);
}

export function formatSizeLabel(size: Pick<ShoeSize, 'eu' | 'us' | 'uk' | 'cm'>, system: SizeSystem): string {
  switch (system) {
    case 'EU':
      return `EU ${size.eu}`;
    case 'US':
      return `US ${size.us}`;
    case 'UK':
      return `UK ${size.uk}`;
    case 'CM':
      return `${size.cm} cm`;
  }
}

export function isValidImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/src/assets/')) return true;
  if (trimmed.startsWith('vector://')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

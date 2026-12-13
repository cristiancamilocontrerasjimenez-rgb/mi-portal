import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import type {
  Order,
  OrderItem,
  OrderStatus,
  Product,
  ShoeCategory,
  ShoeGender,
  ShoeSize,
  UserPublic,
  UserRole,
} from '../shared/types.ts';
import { SEED_PRODUCTS } from './seed.ts';

interface StoredUser extends UserPublic {
  passwordHash: string;
}

interface StoreState {
  users: StoredUser[];
  products: Product[];
  orders: Order[];
  orderSeq: number;
}

const DATA_DIR = process.env['VERCEL']
  ? path.join('/tmp', 'myportal-data')
  : path.resolve(process.cwd(), 'data');
const STORE_FILE = path.join(DATA_DIR, 'myportal-store.json');

let memoryCache: StoreState | null = null;
let writeQueue: Promise<void> = Promise.resolve();

function createInitialState(): StoreState {
  return {
    users: [],
    products: structuredClone(SEED_PRODUCTS),
    orders: [],
    orderSeq: 1000,
  };
}

/**
 * Optional Neon Serverless HTTP SQL helper (zero external DB packages).
 * When NEON_HTTP_URL + DATABASE_URL are configured in Vercel, queries can be sent
 * over HTTPS to Neon's SQL-over-HTTP API. In local/preview environments,
 * persistence falls back cleanly to the JSON store file.
 */
export function isNeonHttpConfigured(): boolean {
  return Boolean(process.env['NEON_HTTP_URL']?.trim() && process.env['DATABASE_URL']?.trim());
}

export async function queryNeonHttp<T = Record<string, unknown>>(
  query: string,
  params: unknown[] = [],
): Promise<{ rows: T[] }> {
  const endpoint = process.env['NEON_HTTP_URL']?.trim();
  const connStr = process.env['DATABASE_URL']?.trim();
  if (!endpoint || !connStr) {
    throw new Error('Neon HTTP endpoint is not configured.');
  }
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Neon-Connection-String': connStr,
    },
    body: JSON.stringify({ query, params }),
  });
  if (!response.ok) {
    throw new Error(`Neon HTTP query failed with status ${response.status}`);
  }
  const data = (await response.json()) as { rows?: T[] };
  return { rows: data.rows ?? [] };
}

async function loadState(): Promise<StoreState> {
  if (memoryCache) return memoryCache;

  try {
    const raw = await fs.readFile(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreState>;
    memoryCache = {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      products:
        Array.isArray(parsed.products) && parsed.products.length > 0
          ? parsed.products
          : structuredClone(SEED_PRODUCTS),
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      orderSeq: typeof parsed.orderSeq === 'number' ? parsed.orderSeq : 1000,
    };
    return memoryCache;
  } catch {
    memoryCache = createInitialState();
    await persistState(memoryCache);
    return memoryCache;
  }
}

async function persistState(state: StoreState): Promise<void> {
  memoryCache = state;
  writeQueue = writeQueue.then(async () => {
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      const tempFile = `${STORE_FILE}.tmp`;
      await fs.writeFile(tempFile, JSON.stringify(state, null, 2), 'utf8');
      await fs.rename(tempFile, STORE_FILE);
    } catch (error) {
      console.error('Failed to persist local store state:', error);
    }
  });
  await writeQueue;
}

function toPublicUser(user: StoredUser): UserPublic {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

export async function hasAdminUser(): Promise<boolean> {
  const state = await loadState();
  return state.users.some((u) => u.role === 'admin');
}

export async function findUserByEmail(email: string): Promise<StoredUser | null> {
  const state = await loadState();
  const normalized = email.trim().toLowerCase();
  return state.users.find((u) => u.email.toLowerCase() === normalized) ?? null;
}

export async function findUserById(id: string): Promise<UserPublic | null> {
  const state = await loadState();
  const user = state.users.find((u) => u.id === id);
  return user ? toPublicUser(user) : null;
}

export async function createUser(input: {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
}): Promise<UserPublic> {
  const state = await loadState();
  const normalizedEmail = input.email.trim().toLowerCase();
  const exists = state.users.some((u) => u.email.toLowerCase() === normalizedEmail);
  if (exists) {
    throw new Error('EMAIL_EXISTS');
  }
  if (input.role === 'admin' && state.users.some((u) => u.role === 'admin')) {
    throw new Error('ADMIN_ALREADY_CLAIMED');
  }

  const newUser: StoredUser = {
    id: `usr_${crypto.randomUUID().slice(0, 12)}`,
    name: input.name.trim(),
    email: normalizedEmail,
    passwordHash: input.passwordHash,
    role: input.role,
    createdAt: new Date().toISOString(),
  };

  state.users.push(newUser);
  await persistState(state);
  return toPublicUser(newUser);
}

export async function listProducts(includeInactive = false): Promise<Product[]> {
  const state = await loadState();
  const list = includeInactive ? state.products : state.products.filter((p) => p.active);
  return structuredClone(list);
}

export async function getProductById(id: string): Promise<Product | null> {
  const state = await loadState();
  const found = state.products.find((p) => p.id === id);
  return found ? structuredClone(found) : null;
}

export interface ProductWriteInput {
  name: string;
  brand: string;
  category: ShoeCategory;
  gender: ShoeGender;
  priceCents: number;
  colorway: string;
  description: string;
  imageUrl: string;
  illustrationType?: Product['illustrationType'];
  featured: boolean;
  active: boolean;
  sizes: ShoeSize[];
}

export async function createProduct(input: ProductWriteInput): Promise<Product> {
  const state = await loadState();
  const now = new Date().toISOString();
  const product: Product = {
    id: `prod_${crypto.randomUUID().slice(0, 10)}`,
    name: input.name.trim(),
    brand: input.brand.trim(),
    category: input.category,
    gender: input.gender,
    priceCents: input.priceCents,
    colorway: input.colorway.trim(),
    description: input.description.trim(),
    imageUrl: input.imageUrl.trim(),
    illustrationType: input.illustrationType ?? 'sneaker',
    featured: Boolean(input.featured),
    active: Boolean(input.active),
    sizes: input.sizes,
    createdAt: now,
    updatedAt: now,
  };
  state.products.unshift(product);
  await persistState(state);
  return structuredClone(product);
}

export async function updateProduct(
  id: string,
  input: Partial<ProductWriteInput>,
): Promise<Product | null> {
  const state = await loadState();
  const idx = state.products.findIndex((p) => p.id === id);
  if (idx === -1) return null;

  const current = state.products[idx];
  const updated: Product = {
    ...current,
    name: input.name !== undefined ? input.name.trim() : current.name,
    brand: input.brand !== undefined ? input.brand.trim() : current.brand,
    category: input.category !== undefined ? input.category : current.category,
    gender: input.gender !== undefined ? input.gender : current.gender,
    priceCents: input.priceCents !== undefined ? input.priceCents : current.priceCents,
    colorway: input.colorway !== undefined ? input.colorway.trim() : current.colorway,
    description: input.description !== undefined ? input.description.trim() : current.description,
    imageUrl: input.imageUrl !== undefined ? input.imageUrl.trim() : current.imageUrl,
    illustrationType:
      input.illustrationType !== undefined ? input.illustrationType : current.illustrationType,
    featured: input.featured !== undefined ? Boolean(input.featured) : current.featured,
    active: input.active !== undefined ? Boolean(input.active) : current.active,
    sizes: input.sizes !== undefined ? input.sizes : current.sizes,
    updatedAt: new Date().toISOString(),
  };

  state.products[idx] = updated;
  await persistState(state);
  return structuredClone(updated);
}

export async function deleteProduct(id: string): Promise<boolean> {
  const state = await loadState();
  const before = state.products.length;
  state.products = state.products.filter((p) => p.id !== id);
  if (state.products.length === before) return false;
  await persistState(state);
  return true;
}

export async function createOrder(input: {
  userId: string;
  customerName: string;
  customerEmail: string;
  shippingPhone: string;
  shippingAddress: string;
  shippingCity: string;
  paymentMethod: string;
  items: Array<{ productId: string; sizeEu: string; quantity: number }>;
}): Promise<Order> {
  const state = await loadState();

  const resolvedItems: OrderItem[] = [];
  let subtotalCents = 0;

  // Validate stock across all requested items before mutating
  const requestedTotals = new Map<string, number>();
  for (const item of input.items) {
    const key = `${item.productId}::${item.sizeEu}`;
    requestedTotals.set(key, (requestedTotals.get(key) ?? 0) + item.quantity);
  }

  for (const [key, totalQty] of requestedTotals.entries()) {
    const [productId, sizeEu] = key.split('::');
    const product = state.products.find((p) => p.id === productId && p.active);
    if (!product) {
      throw new Error('PRODUCT_NOT_FOUND');
    }
    const sizeObj = product.sizes.find((s) => s.eu === sizeEu);
    if (!sizeObj) {
      throw new Error(`SIZE_NOT_FOUND:${product.name}:${sizeEu}`);
    }
    if (sizeObj.stock < totalQty) {
      throw new Error(`INSUFFICIENT_STOCK:${product.name}:EU ${sizeEu}`);
    }
  }

  // Deduct stock and build server-priced order items
  for (const item of input.items) {
    const product = state.products.find((p) => p.id === item.productId)!;
    const sizeObj = product.sizes.find((s) => s.eu === item.sizeEu)!;
    sizeObj.stock -= item.quantity;
    product.updatedAt = new Date().toISOString();

    subtotalCents += product.priceCents * item.quantity;
    resolvedItems.push({
      productId: product.id,
      productName: product.name,
      productBrand: product.brand,
      imageUrl: product.imageUrl,
      illustrationType: product.illustrationType,
      sizeEu: sizeObj.eu,
      sizeUs: sizeObj.us,
      sizeCm: sizeObj.cm,
      unitPriceCents: product.priceCents,
      quantity: item.quantity,
    });
  }

  // Free shipping on orders >= $150 USD (15000 cents)
  const shippingCents = subtotalCents >= 15000 ? 0 : 1200;
  const totalCents = subtotalCents + shippingCents;

  state.orderSeq += 1;
  const order: Order = {
    id: `ord_${crypto.randomUUID().slice(0, 12)}`,
    orderNumber: `MP-${state.orderSeq}`,
    userId: input.userId,
    customerName: input.customerName.trim(),
    customerEmail: input.customerEmail.trim().toLowerCase(),
    shippingPhone: input.shippingPhone.trim(),
    shippingAddress: input.shippingAddress.trim(),
    shippingCity: input.shippingCity.trim(),
    paymentMethod: input.paymentMethod.trim(),
    status: 'Pendiente',
    subtotalCents,
    shippingCents,
    totalCents,
    items: resolvedItems,
    createdAt: new Date().toISOString(),
  };

  state.orders.unshift(order);
  await persistState(state);
  return structuredClone(order);
}

export async function listOrdersByUser(userId: string): Promise<Order[]> {
  const state = await loadState();
  return structuredClone(state.orders.filter((o) => o.userId === userId));
}

export async function listAllOrders(): Promise<Order[]> {
  const state = await loadState();
  return structuredClone(state.orders);
}

function restoreOrderStock(state: StoreState, order: Order): void {
  for (const item of order.items) {
    const product = state.products.find((p) => p.id === item.productId);
    if (!product) continue;
    const sizeObj = product.sizes.find((s) => s.eu === item.sizeEu);
    if (sizeObj) {
      sizeObj.stock += item.quantity;
    }
  }
}

export async function cancelOrderByCustomer(orderId: string, userId: string): Promise<Order> {
  const state = await loadState();
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) {
    throw new Error('ORDER_NOT_FOUND');
  }
  if (order.userId !== userId) {
    throw new Error('FORBIDDEN');
  }
  if (order.status !== 'Pendiente') {
    throw new Error('CANNOT_CANCEL_NON_PENDING');
  }

  order.status = 'Cancelado';
  restoreOrderStock(state, order);
  await persistState(state);
  return structuredClone(order);
}

export async function updateOrderStatus(orderId: string, nextStatus: OrderStatus): Promise<Order> {
  const state = await loadState();
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) {
    throw new Error('ORDER_NOT_FOUND');
  }
  const previousStatus = order.status;
  if (previousStatus === 'Cancelado' && nextStatus !== 'Cancelado') {
    throw new Error('CANNOT_REOPEN_CANCELLED');
  }

  order.status = nextStatus;
  if (previousStatus !== 'Cancelado' && nextStatus === 'Cancelado') {
    restoreOrderStock(state, order);
  }
  await persistState(state);
  return structuredClone(order);
}

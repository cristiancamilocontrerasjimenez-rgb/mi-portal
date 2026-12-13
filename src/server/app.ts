import express from 'express';
import {
  isValidImageUrl,
  type OrderStatus,
  type ShoeCategory,
  type ShoeGender,
  type ShoeSize,
} from '../shared/types.ts';
import {
  hashPassword,
  isEnvPasscodeConfigured,
  requireAdmin,
  requireAuth,
  signToken,
  verifyEnvAdminPasscode,
  verifyPassword,
  type AuthRequest,
} from './auth.ts';
import {
  cancelOrderByCustomer,
  createOrder,
  createProduct,
  createUser,
  deleteProduct,
  findUserByEmail,
  findUserById,
  hasAdminUser,
  isNeonHttpConfigured,
  listAllOrders,
  listOrdersByUser,
  listProducts,
  updateOrderStatus,
  updateProduct,
} from './store.ts';

const VALID_CATEGORIES: ShoeCategory[] = ['Running', 'Urbano', 'Botas', 'Formal', 'Infantil'];
const VALID_GENDERS: ShoeGender[] = ['Hombre', 'Mujer', 'Unisex', 'Infantil'];
const VALID_ORDER_STATUSES: OrderStatus[] = [
  'Pendiente',
  'Confirmado',
  'En camino',
  'Entregado',
  'Cancelado',
];

function validateSizes(rawSizes: unknown): ShoeSize[] | null {
  if (!Array.isArray(rawSizes) || rawSizes.length === 0) return null;
  const cleaned: ShoeSize[] = [];
  const seenEu = new Set<string>();

  for (const item of rawSizes) {
    if (!item || typeof item !== 'object') return null;
    const obj = item as Record<string, unknown>;
    const eu = typeof obj['eu'] === 'string' ? obj['eu'].trim() : '';
    const us = typeof obj['us'] === 'string' ? obj['us'].trim() : '';
    const uk = typeof obj['uk'] === 'string' ? obj['uk'].trim() : '';
    const cm = Number(obj['cm']);
    const stock = Number(obj['stock']);

    if (!eu || !us || !uk || !Number.isFinite(cm) || cm <= 0) return null;
    if (!Number.isInteger(stock) || stock < 0 || stock > 10000) return null;
    if (seenEu.has(eu)) continue;
    seenEu.add(eu);

    cleaned.push({ eu, us, uk, cm, stock });
  }

  return cleaned.length > 0 ? cleaned : null;
}

export function createApiApp(): express.Express {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'my-portal',
      neonConfigured: isNeonHttpConfigured(),
    });
  });

  // Auth status (safe public metadata about whether admin bootstrap is needed)
  app.get('/api/auth/status', async (_req, res) => {
    try {
      const adminClaimed = await hasAdminUser();
      res.json({
        adminClaimed,
        envPasscodeConfigured: isEnvPasscodeConfigured(),
      });
    } catch (error) {
      console.error('Auth status failed:', error);
      res.status(500).json({ error: 'No se pudo consultar el estado de acceso.' });
    }
  });

  // Customer registration with name
  app.post('/api/auth/register', async (req, res) => {
    try {
      const { name, email, password } = req.body as Record<string, unknown>;
      if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) {
        res.status(400).json({ error: 'Ingresa tu nombre completo (mínimo 2 caracteres).' });
        return;
      }
      if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        res.status(400).json({ error: 'Ingresa un correo electrónico válido.' });
        return;
      }
      if (typeof password !== 'string' || password.length < 6 || password.length > 128) {
        res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres.' });
        return;
      }

      const passwordHash = hashPassword(password);
      const user = await createUser({
        name: name.trim(),
        email: email.trim(),
        passwordHash,
        role: 'customer',
      });

      const token = signToken({
        uid: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      });

      res.status(201).json({ user, token });
    } catch (error) {
      if (error instanceof Error && error.message === 'EMAIL_EXISTS') {
        res.status(409).json({ error: 'Ya existe una cuenta registrada con ese correo.' });
        return;
      }
      console.error('Register failed:', error);
      res.status(500).json({ error: 'Error al registrar la cuenta.' });
    }
  });

  // Standard email + password sign in (customer or claimed admin)
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body as Record<string, unknown>;
      if (typeof email !== 'string' || typeof password !== 'string') {
        res.status(400).json({ error: 'Correo y contraseña requeridos.' });
        return;
      }

      const stored = await findUserByEmail(email);
      if (!stored || !verifyPassword(password, stored.passwordHash)) {
        res.status(401).json({ error: 'Correo o contraseña incorrectos.' });
        return;
      }

      const user = {
        id: stored.id,
        name: stored.name,
        email: stored.email,
        role: stored.role,
        createdAt: stored.createdAt,
      };

      const token = signToken({
        uid: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      });

      res.json({ user, token });
    } catch (error) {
      console.error('Login failed:', error);
      res.status(500).json({ error: 'Error al iniciar sesión.' });
    }
  });

  // First-run one-time admin bootstrap (when ADMIN_PASSCODE env is unset and no admin exists yet)
  app.post('/api/auth/admin-claim', async (req, res) => {
    try {
      if (isEnvPasscodeConfigured()) {
        res.status(403).json({
          error: 'El acceso de administrador está gestionado por la clave de entorno ADMIN_PASSCODE.',
        });
        return;
      }

      const alreadyClaimed = await hasAdminUser();
      if (alreadyClaimed) {
        res.status(409).json({ error: 'La cuenta de administrador ya fue configurada.' });
        return;
      }

      const { name, email, password } = req.body as Record<string, unknown>;
      if (typeof name !== 'string' || name.trim().length < 2) {
        res.status(400).json({ error: 'Ingresa el nombre del administrador.' });
        return;
      }
      if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        res.status(400).json({ error: 'Ingresa un correo válido para el administrador.' });
        return;
      }
      if (typeof password !== 'string' || password.length < 6) {
        res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres.' });
        return;
      }

      const user = await createUser({
        name: name.trim(),
        email: email.trim(),
        passwordHash: hashPassword(password),
        role: 'admin',
      });

      const token = signToken({
        uid: user.id,
        email: user.email,
        name: user.name,
        role: 'admin',
      });

      res.status(201).json({ user, token });
    } catch (error) {
      if (error instanceof Error && error.message === 'EMAIL_EXISTS') {
        res.status(409).json({ error: 'Ese correo ya está en uso por otra cuenta.' });
        return;
      }
      if (error instanceof Error && error.message === 'ADMIN_ALREADY_CLAIMED') {
        res.status(409).json({ error: 'La cuenta de administrador ya fue reclamada.' });
        return;
      }
      console.error('Admin claim failed:', error);
      res.status(500).json({ error: 'No se pudo configurar el acceso de administrador.' });
    }
  });

  // Environment passcode sign-in (when ADMIN_PASSCODE is configured)
  app.post('/api/auth/admin-passcode', async (req, res) => {
    try {
      if (!isEnvPasscodeConfigured()) {
        res.status(400).json({ error: 'ADMIN_PASSCODE no está configurado en el servidor.' });
        return;
      }
      const { passcode, name } = req.body as Record<string, unknown>;
      if (typeof passcode !== 'string' || !verifyEnvAdminPasscode(passcode)) {
        res.status(401).json({ error: 'Clave de administrador incorrecta.' });
        return;
      }

      const displayName =
        typeof name === 'string' && name.trim().length >= 2 ? name.trim() : 'Administrador My Portal';

      const adminUser = {
        id: 'usr_env_admin',
        name: displayName,
        email: 'admin@myportal.local',
        role: 'admin' as const,
        createdAt: new Date().toISOString(),
      };

      const token = signToken({
        uid: adminUser.id,
        email: adminUser.email,
        name: adminUser.name,
        role: 'admin',
      });

      res.json({ user: adminUser, token });
    } catch (error) {
      console.error('Admin passcode login failed:', error);
      res.status(500).json({ error: 'Error al validar clave de administrador.' });
    }
  });

  app.get('/api/auth/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (req.user!.uid === 'usr_env_admin') {
        res.json({
          user: {
            id: req.user!.uid,
            name: req.user!.name,
            email: req.user!.email,
            role: req.user!.role,
            createdAt: new Date().toISOString(),
          },
        });
        return;
      }
      const user = await findUserById(req.user!.uid);
      if (!user) {
        res.status(401).json({ error: 'Usuario no encontrado.' });
        return;
      }
      res.json({ user });
    } catch (error) {
      console.error('Fetch me failed:', error);
      res.status(500).json({ error: 'Error al obtener la sesión.' });
    }
  });

  // Products catalog
  app.get('/api/products', async (req, res) => {
    try {
      const includeInactive = req.query['all'] === 'true';
      if (includeInactive) {
        // Only admins can view inactive/draft products
        const products = await listProducts(false);
        res.json({ products });
        return;
      }
      const products = await listProducts(false);
      res.json({ products });
    } catch (error) {
      console.error('List products failed:', error);
      res.status(500).json({ error: 'Error al cargar el catálogo.' });
    }
  });

  app.get('/api/admin/products', requireAdmin, async (_req, res) => {
    try {
      const products = await listProducts(true);
      res.json({ products });
    } catch (error) {
      console.error('Admin list products failed:', error);
      res.status(500).json({ error: 'Error al cargar productos.' });
    }
  });

  app.post('/api/products', requireAdmin, async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const name = typeof body['name'] === 'string' ? body['name'].trim() : '';
      const brand = typeof body['brand'] === 'string' ? body['brand'].trim() : '';
      const category = body['category'] as ShoeCategory;
      const gender = body['gender'] as ShoeGender;
      const priceCents = Number(body['priceCents']);
      const colorway = typeof body['colorway'] === 'string' ? body['colorway'].trim() : '';
      const description = typeof body['description'] === 'string' ? body['description'].trim() : '';
      const imageUrl = typeof body['imageUrl'] === 'string' ? body['imageUrl'].trim() : '';
      const illustrationType =
        typeof body['illustrationType'] === 'string'
          ? (body['illustrationType'] as 'oxford' | 'loafer' | 'sneaker' | 'boot' | 'runner')
          : 'sneaker';
      const featured = Boolean(body['featured']);
      const active = body['active'] === undefined ? true : Boolean(body['active']);
      const sizes = validateSizes(body['sizes']);

      if (name.length < 2 || brand.length < 2) {
        res.status(400).json({ error: 'Nombre y marca son obligatorios.' });
        return;
      }
      if (!VALID_CATEGORIES.includes(category)) {
        res.status(400).json({ error: 'Categoría inválida.' });
        return;
      }
      if (!VALID_GENDERS.includes(gender)) {
        res.status(400).json({ error: 'Línea / género inválido.' });
        return;
      }
      if (!Number.isInteger(priceCents) || priceCents < 100 || priceCents > 10000000) {
        res.status(400).json({ error: 'Precio inválido.' });
        return;
      }
      if (!isValidImageUrl(imageUrl)) {
        res.status(400).json({ error: 'URL de imagen inválida. Usa https:// o una imagen del catálogo.' });
        return;
      }
      if (!sizes) {
        res.status(400).json({ error: 'Debes incluir al menos una talla válida con stock.' });
        return;
      }

      const product = await createProduct({
        name,
        brand,
        category,
        gender,
        priceCents,
        colorway: colorway || 'Estándar',
        description: description || 'Calzado diseñado para uso diario con materiales seleccionados.',
        imageUrl,
        illustrationType,
        featured,
        active,
        sizes,
      });

      res.status(201).json({ product });
    } catch (error) {
      console.error('Create product failed:', error);
      res.status(500).json({ error: 'No se pudo crear el producto.' });
    }
  });

  app.put('/api/products/:id', requireAdmin, async (req, res) => {
    try {
      const id = String(req.params['id']);
      const body = req.body as Record<string, unknown>;

      const patch: Record<string, unknown> = {};
      if (body['name'] !== undefined) {
        if (typeof body['name'] !== 'string' || body['name'].trim().length < 2) {
          res.status(400).json({ error: 'Nombre inválido.' });
          return;
        }
        patch['name'] = body['name'];
      }
      if (body['brand'] !== undefined) {
        if (typeof body['brand'] !== 'string' || body['brand'].trim().length < 2) {
          res.status(400).json({ error: 'Marca inválida.' });
          return;
        }
        patch['brand'] = body['brand'];
      }
      if (body['category'] !== undefined) {
        if (!VALID_CATEGORIES.includes(body['category'] as ShoeCategory)) {
          res.status(400).json({ error: 'Categoría inválida.' });
          return;
        }
        patch['category'] = body['category'];
      }
      if (body['gender'] !== undefined) {
        if (!VALID_GENDERS.includes(body['gender'] as ShoeGender)) {
          res.status(400).json({ error: 'Línea inválida.' });
          return;
        }
        patch['gender'] = body['gender'];
      }
      if (body['priceCents'] !== undefined) {
        const priceCents = Number(body['priceCents']);
        if (!Number.isInteger(priceCents) || priceCents < 100) {
          res.status(400).json({ error: 'Precio inválido.' });
          return;
        }
        patch['priceCents'] = priceCents;
      }
      if (body['colorway'] !== undefined && typeof body['colorway'] === 'string') {
        patch['colorway'] = body['colorway'];
      }
      if (body['description'] !== undefined && typeof body['description'] === 'string') {
        patch['description'] = body['description'];
      }
      if (body['imageUrl'] !== undefined) {
        if (typeof body['imageUrl'] !== 'string' || !isValidImageUrl(body['imageUrl'])) {
          res.status(400).json({ error: 'URL de imagen inválida.' });
          return;
        }
        patch['imageUrl'] = body['imageUrl'];
      }
      if (body['illustrationType'] !== undefined) {
        patch['illustrationType'] = body['illustrationType'];
      }
      if (body['featured'] !== undefined) {
        patch['featured'] = Boolean(body['featured']);
      }
      if (body['active'] !== undefined) {
        patch['active'] = Boolean(body['active']);
      }
      if (body['sizes'] !== undefined) {
        const sizes = validateSizes(body['sizes']);
        if (!sizes) {
          res.status(400).json({ error: 'Lista de tallas inválida.' });
          return;
        }
        patch['sizes'] = sizes;
      }

      const updated = await updateProduct(id, patch);
      if (!updated) {
        res.status(404).json({ error: 'Producto no encontrado.' });
        return;
      }

      res.json({ product: updated });
    } catch (error) {
      console.error('Update product failed:', error);
      res.status(500).json({ error: 'No se pudo actualizar el producto.' });
    }
  });

  app.delete('/api/products/:id', requireAdmin, async (req, res) => {
    try {
      const deleted = await deleteProduct(String(req.params['id']));
      if (!deleted) {
        res.status(404).json({ error: 'Producto no encontrado.' });
        return;
      }
      res.json({ deleted: true });
    } catch (error) {
      console.error('Delete product failed:', error);
      res.status(500).json({ error: 'No se pudo eliminar el producto.' });
    }
  });

  // Customer orders
  app.get('/api/orders', requireAuth, async (req: AuthRequest, res) => {
    try {
      const orders = await listOrdersByUser(req.user!.uid);
      res.json({ orders });
    } catch (error) {
      console.error('List user orders failed:', error);
      res.status(500).json({ error: 'Error al consultar tus pedidos.' });
    }
  });

  app.post('/api/orders', requireAuth, async (req: AuthRequest, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const shippingPhone =
        typeof body['shippingPhone'] === 'string' ? body['shippingPhone'].trim() : '';
      const shippingAddress =
        typeof body['shippingAddress'] === 'string' ? body['shippingAddress'].trim() : '';
      const shippingCity =
        typeof body['shippingCity'] === 'string' ? body['shippingCity'].trim() : '';
      const paymentMethod =
        typeof body['paymentMethod'] === 'string' ? body['paymentMethod'].trim() : 'Contra entrega';
      const rawItems = body['items'];

      if (shippingPhone.length < 6 || shippingAddress.length < 5 || shippingCity.length < 2) {
        res.status(400).json({ error: 'Completa teléfono, dirección y ciudad de envío.' });
        return;
      }

      if (!Array.isArray(rawItems) || rawItems.length === 0) {
        res.status(400).json({ error: 'Tu bolsa está vacía.' });
        return;
      }

      const items: Array<{ productId: string; sizeEu: string; quantity: number }> = [];
      for (const entry of rawItems) {
        if (!entry || typeof entry !== 'object') {
          res.status(400).json({ error: 'Formato de artículo inválido.' });
          return;
        }
        const obj = entry as Record<string, unknown>;
        const productId = typeof obj['productId'] === 'string' ? obj['productId'].trim() : '';
        const sizeEu = typeof obj['sizeEu'] === 'string' ? obj['sizeEu'].trim() : '';
        const quantity = Number(obj['quantity']);
        if (!productId || !sizeEu || !Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
          res.status(400).json({ error: 'Cantidad o talla inválida en el pedido.' });
          return;
        }
        items.push({ productId, sizeEu, quantity });
      }

      const order = await createOrder({
        userId: req.user!.uid,
        customerName: req.user!.name,
        customerEmail: req.user!.email,
        shippingPhone,
        shippingAddress,
        shippingCity,
        paymentMethod,
        items,
      });

      res.status(201).json({ order });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'PRODUCT_NOT_FOUND') {
          res.status(404).json({ error: 'Uno de los productos ya no está disponible.' });
          return;
        }
        if (error.message.startsWith('SIZE_NOT_FOUND:')) {
          res.status(400).json({ error: 'La talla seleccionada ya no está disponible.' });
          return;
        }
        if (error.message.startsWith('INSUFFICIENT_STOCK:')) {
          const [, name, sizeLabel] = error.message.split(':');
          res.status(409).json({
            error: `Stock insuficiente para ${name} en talla ${sizeLabel}.`,
          });
          return;
        }
      }
      console.error('Create order failed:', error);
      res.status(500).json({ error: 'No se pudo procesar el pedido.' });
    }
  });

  app.patch('/api/orders/:id/cancel', requireAuth, async (req: AuthRequest, res) => {
    try {
      const order = await cancelOrderByCustomer(String(req.params['id']), req.user!.uid);
      res.json({ order });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'ORDER_NOT_FOUND') {
          res.status(404).json({ error: 'Pedido no encontrado.' });
          return;
        }
        if (error.message === 'FORBIDDEN') {
          res.status(403).json({ error: 'No tienes permiso para modificar este pedido.' });
          return;
        }
        if (error.message === 'CANNOT_CANCEL_NON_PENDING') {
          res.status(400).json({ error: 'Solo se pueden cancelar pedidos en estado Pendiente.' });
          return;
        }
      }
      console.error('Cancel order failed:', error);
      res.status(500).json({ error: 'No se pudo cancelar el pedido.' });
    }
  });

  // Admin orders management
  app.get('/api/admin/orders', requireAdmin, async (_req, res) => {
    try {
      const orders = await listAllOrders();
      res.json({ orders });
    } catch (error) {
      console.error('Admin list orders failed:', error);
      res.status(500).json({ error: 'Error al consultar pedidos.' });
    }
  });

  app.patch('/api/admin/orders/:id/status', requireAdmin, async (req, res) => {
    try {
      const status = (req.body as Record<string, unknown>)['status'] as OrderStatus;
      if (!VALID_ORDER_STATUSES.includes(status)) {
        res.status(400).json({ error: 'Estado de pedido inválido.' });
        return;
      }
      const order = await updateOrderStatus(String(req.params['id']), status);
      res.json({ order });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'ORDER_NOT_FOUND') {
          res.status(404).json({ error: 'Pedido no encontrado.' });
          return;
        }
        if (error.message === 'CANNOT_REOPEN_CANCELLED') {
          res.status(400).json({ error: 'Un pedido cancelado no puede reactivarse.' });
          return;
        }
      }
      console.error('Admin update order status failed:', error);
      res.status(500).json({ error: 'No se pudo actualizar el estado del pedido.' });
    }
  });

  return app;
}

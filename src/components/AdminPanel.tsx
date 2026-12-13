import { ArrowLeft, LogOut, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  formatPrice,
  isValidImageUrl,
  UNIVERSAL_SIZE_CHART,
  type IllustrationType,
  type Order,
  type OrderStatus,
  type Product,
  type ShoeCategory,
  type ShoeGender,
  type ShoeSize,
  type UserPublic,
} from '../shared/types.ts';
import { ShoeVisual } from './ShoeVisual.tsx';

interface AdminPanelProps {
  user: UserPublic;
  authToken: string;
  onBackToStore: () => void;
  onLogout: () => void;
  onProductsUpdated: () => void;
}

const CATEGORIES: ShoeCategory[] = ['Running', 'Urbano', 'Botas', 'Formal', 'Infantil'];
const GENDERS: ShoeGender[] = ['Hombre', 'Mujer', 'Unisex', 'Infantil'];
const ORDER_STATUSES: OrderStatus[] = [
  'Pendiente',
  'Confirmado',
  'En camino',
  'Entregado',
  'Cancelado',
];

const STUDIO_IMAGES = [
  {
    label: 'Running Cobalto',
    url: '/src/assets/images/shoe_runner_cobalt_1797184602471.jpg',
    type: 'runner' as IllustrationType,
  },
  {
    label: 'Court Blanco Hueso',
    url: '/src/assets/images/shoe_leather_court_1797184601848.jpg',
    type: 'sneaker' as IllustrationType,
  },
  {
    label: 'Trail Obsidiana',
    url: '/src/assets/images/shoe_trail_obsidian_1797184602842.jpg',
    type: 'runner' as IllustrationType,
  },
  {
    label: 'Bota Chelsea Negra',
    url: '/src/assets/images/shoe_chelsea_boot_1797184603729.jpg',
    type: 'boot' as IllustrationType,
  },
  {
    label: 'Infantil Arena',
    url: '/src/assets/images/shoe_kids_classic_1797184604552.jpg',
    type: 'sneaker' as IllustrationType,
  },
  {
    label: 'Sculpt Runner',
    url: '/src/assets/images/hero_shoe_showcase_1797184601862.jpg',
    type: 'sneaker' as IllustrationType,
  },
  {
    label: 'Vector Oxford Formal',
    url: 'vector://oxford',
    type: 'oxford' as IllustrationType,
  },
  {
    label: 'Vector Mocasín',
    url: 'vector://loafer',
    type: 'loafer' as IllustrationType,
  },
];

function makePresetSizes(minEu: number, maxEu: number, defaultStock = 6): ShoeSize[] {
  return UNIVERSAL_SIZE_CHART.filter(
    (s) => Number(s.eu) >= minEu && Number(s.eu) <= maxEu,
  ).map((s) => ({ ...s, stock: defaultStock }));
}

export function AdminPanel({
  user,
  authToken,
  onBackToStore,
  onLogout,
  onProductsUpdated,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'products' | 'orders'>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal state for Create / Edit product
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState<ShoeCategory>('Urbano');
  const [gender, setGender] = useState<ShoeGender>('Unisex');
  const [priceDollars, setPriceDollars] = useState('145');
  const [colorway, setColorway] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState(STUDIO_IMAGES[0].url);
  const [illustrationType, setIllustrationType] = useState<IllustrationType>('sneaker');
  const [active, setActive] = useState(true);
  const [sizes, setSizes] = useState<ShoeSize[]>(() => makePresetSizes(36, 44, 6));
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadAdminData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [prodRes, ordRes] = await Promise.all([
        fetch('/api/admin/products', {
          headers: { Authorization: `Bearer ${authToken}` },
        }),
        fetch('/api/admin/orders', {
          headers: { Authorization: `Bearer ${authToken}` },
        }),
      ]);

      const prodData = (await prodRes.json()) as { products?: Product[]; error?: string };
      const ordData = (await ordRes.json()) as { orders?: Order[]; error?: string };

      if (!prodRes.ok) {
        setError(prodData.error ?? 'Error al cargar productos.');
        return;
      }
      setProducts(prodData.products ?? []);
      setOrders(ordData.orders ?? []);
    } catch {
      setError('Error de conexión con el servidor.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, [authToken]);

  const openCreateModal = () => {
    setEditingId(null);
    setName('');
    setBrand('My Portal Lab');
    setCategory('Urbano');
    setGender('Unisex');
    setPriceDollars('145');
    setColorway('Blanco / Piedra');
    setDescription('');
    setImageUrl(STUDIO_IMAGES[1].url);
    setIllustrationType('sneaker');
    setActive(true);
    setSizes(makePresetSizes(36, 44, 6));
    setFormError(null);
    setEditorOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingId(product.id);
    setName(product.name);
    setBrand(product.brand);
    setCategory(product.category);
    setGender(product.gender);
    setPriceDollars(String(product.priceCents / 100));
    setColorway(product.colorway);
    setDescription(product.description);
    setImageUrl(product.imageUrl);
    setIllustrationType(product.illustrationType ?? 'sneaker');
    setActive(product.active);
    setSizes(structuredClone(product.sizes));
    setFormError(null);
    setEditorOpen(true);
  };

  const toggleSizeInForm = (eu: string) => {
    setSizes((prev) => {
      const exists = prev.find((s) => s.eu === eu);
      if (exists) {
        return prev.filter((s) => s.eu !== eu);
      }
      const template = UNIVERSAL_SIZE_CHART.find((s) => s.eu === eu);
      if (!template) return prev;
      return [...prev, { ...template, stock: 5 }].sort(
        (a, b) => Number(a.eu) - Number(b.eu),
      );
    });
  };

  const updateSizeStockInForm = (eu: string, stockVal: number) => {
    const cleanStock = Number.isFinite(stockVal) ? Math.max(0, Math.floor(stockVal)) : 0;
    setSizes((prev) =>
      prev.map((s) => (s.eu === eu ? { ...s, stock: cleanStock } : s)),
    );
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const parsedPrice = Number(priceDollars);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 1) {
      setFormError('Ingresa un precio válido mayor a $1.');
      return;
    }
    if (!isValidImageUrl(imageUrl)) {
      setFormError('Usa una URL https:// válida o selecciona una imagen de estudio.');
      return;
    }
    if (sizes.length === 0) {
      setFormError('Selecciona al menos una talla para el producto.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name,
        brand,
        category,
        gender,
        priceCents: Math.round(parsedPrice * 100),
        colorway,
        description,
        imageUrl,
        illustrationType,
        featured: false,
        active,
        sizes,
      };

      const url = editingId ? `/api/products/${editingId}` : '/api/products';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { product?: Product; error?: string };
      if (!res.ok || !data.product) {
        setFormError(data.error ?? 'No se pudo guardar el producto.');
        return;
      }

      if (editingId) {
        setProducts((prev) => prev.map((p) => (p.id === editingId ? data.product! : p)));
      } else {
        setProducts((prev) => [data.product!, ...prev]);
      }

      setEditorOpen(false);
      onProductsUpdated();
    } catch {
      setFormError('Error de conexión al guardar.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    setError(null);
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error ?? 'No se pudo eliminar el producto.');
        return;
      }
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setConfirmDeleteId(null);
      onProductsUpdated();
    } catch {
      setError('Error de conexión al eliminar.');
    }
  };

  const handleOrderStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    setError(null);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = (await res.json()) as { order?: Order; error?: string };
      if (!res.ok || !data.order) {
        setError(data.error ?? 'No se pudo actualizar el pedido.');
        return;
      }
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order! : o)));
      if (nextStatus === 'Cancelado') {
        loadAdminData();
        onProductsUpdated();
      }
    } catch {
      setError('Error de conexión al actualizar el pedido.');
    }
  };

  const totalInventoryUnits = products.reduce(
    (sum, p) => sum + p.sizes.reduce((sSum, sz) => sSum + sz.stock, 0),
    0,
  );

  return (
    <section className="py-10 sm:py-14 min-h-[75vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Admin Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-black/8">
          <div className="space-y-1">
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A5A63] hover:text-[#111113] mb-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Volver a la tienda</span>
            </button>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111113]">
              Panel de Administrador
            </h1>
            <p className="text-sm text-[#5A5A63]">
              Sesión activa: {user.name} · Gestión de productos, tallas y pedidos
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Agregar producto</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#111113] bg-white border border-black/12 hover:border-black/30 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Salir</span>
            </button>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-xl border border-black/8">
            <p className="text-xs font-medium text-[#5A5A63]">Modelos en catálogo</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#111113] tabular-nums">
              {products.length}
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-black/8">
            <p className="text-xs font-medium text-[#5A5A63]">Pares en inventario</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#111113] tabular-nums">
              {totalInventoryUnits}
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-black/8">
            <p className="text-xs font-medium text-[#5A5A63]">Pedidos de clientes</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#1D4ED8] tabular-nums">
              {orders.length}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="inline-flex items-center p-1 bg-[#EAEAE5] rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              activeTab === 'products'
                ? 'bg-white text-[#111113] shadow-xs'
                : 'text-[#5A5A63] hover:text-[#111113]'
            }`}
          >
            Productos ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-white text-[#111113] shadow-xs'
                : 'text-[#5A5A63] hover:text-[#111113]'
            }`}
          >
            Pedidos ({orders.length})
          </button>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="h-64 bg-white rounded-xl border border-black/8 animate-pulse" />
        ) : activeTab === 'products' ? (
          <div className="bg-white rounded-xl border border-black/8 overflow-hidden">
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F7F7F5] border-b border-black/8 text-xs font-semibold text-[#5A5A63]">
                    <th className="py-3.5 px-5">Producto</th>
                    <th className="py-3.5 px-4">Categoría / Línea</th>
                    <th className="py-3.5 px-4">Tallas EU</th>
                    <th className="py-3.5 px-4 text-right">Stock</th>
                    <th className="py-3.5 px-4 text-right">Precio</th>
                    <th className="py-3.5 px-5 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/6 text-sm">
                  {products.map((product) => {
                    const totalStock = product.sizes.reduce((s, item) => s + item.stock, 0);
                    const minEu = product.sizes[0]?.eu ?? '-';
                    const maxEu = product.sizes[product.sizes.length - 1]?.eu ?? '-';

                    return (
                      <tr key={product.id} className="hover:bg-[#F7F7F5]/60">
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3.5">
                            <ShoeVisual
                              imageUrl={product.imageUrl}
                              alt={product.name}
                              illustrationType={product.illustrationType}
                              className="w-14 h-12 rounded-lg shrink-0"
                            />
                            <div>
                              <p className="font-display font-semibold text-[#111113]">
                                {product.name}
                              </p>
                              <p className="text-xs text-[#5A5A63]">
                                {product.brand} · {product.colorway}
                                {!product.active && ' · Oculto'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#4A4A52]">
                          {product.category} · {product.gender}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-[#111113]">
                          {minEu}–{maxEu} ({product.sizes.length})
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#111113]">
                          {totalStock}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-semibold tabular-nums text-[#111113]">
                          {formatPrice(product.priceCents)}
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(product)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#111113] bg-[#F2F2EE] hover:bg-[#111113] hover:text-white rounded-lg transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Editar</span>
                            </button>

                            {confirmDeleteId === product.id ? (
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(product.id)}
                                className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors cursor-pointer"
                              >
                                Confirmar
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(product.id)}
                                aria-label={`Eliminar ${product.name}`}
                                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-red-700 border border-red-200 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Eliminar</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Product Cards */}
            <div className="md:hidden divide-y divide-black/8">
              {products.map((product) => {
                const totalStock = product.sizes.reduce((s, item) => s + item.stock, 0);
                return (
                  <div key={product.id} className="p-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <ShoeVisual
                        imageUrl={product.imageUrl}
                        alt={product.name}
                        illustrationType={product.illustrationType}
                        className="w-16 h-14 rounded-lg shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-display font-semibold text-sm text-[#111113] truncate">
                          {product.name}
                        </p>
                        <p className="text-xs text-[#5A5A63]">
                          {product.category} · {product.gender} · Stock: {totalStock}
                        </p>
                        <p className="font-mono text-sm font-bold text-[#111113] tabular-nums">
                          {formatPrice(product.priceCents)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(product)}
                        className="flex-1 py-2 text-xs font-semibold text-[#111113] bg-[#F2F2EE] rounded-lg cursor-pointer"
                      >
                        Editar
                      </button>
                      {confirmDeleteId === product.id ? (
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(product.id)}
                          className="flex-1 py-2 text-xs font-semibold text-white bg-red-600 rounded-lg cursor-pointer"
                        >
                          Confirmar eliminación
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(product.id)}
                          className="flex-1 py-2 text-xs font-semibold text-red-700 border border-red-200 rounded-lg cursor-pointer"
                        >
                          Eliminar
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* Admin Orders List */
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="bg-white rounded-xl border border-black/8 p-12 text-center text-sm text-[#5A5A63]">
                Todavía no hay pedidos de clientes registrados.
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-xl border border-black/8 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span className="font-mono font-bold text-[#111113]">
                        #{order.orderNumber}
                      </span>
                      <span className="text-[#111113] font-medium">{order.customerName}</span>
                      <span className="text-[#5A5A63]">{order.customerEmail}</span>
                    </div>
                    <p className="text-xs text-[#4A4A52]">
                      {order.items
                        .map((i) => `${i.quantity}x ${i.productName} (EU ${i.sizeEu})`)
                        .join(' · ')}
                    </p>
                    <p className="text-xs text-[#5A5A63]">
                      Entrega: {order.shippingAddress}, {order.shippingCity} · Tel:{' '}
                      {order.shippingPhone}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <span className="font-display text-base font-bold text-[#111113] tabular-nums">
                      {formatPrice(order.totalCents)}
                    </span>
                    <select
                      aria-label={`Estado del pedido ${order.orderNumber}`}
                      value={order.status}
                      disabled={order.status === 'Cancelado'}
                      onChange={(e) =>
                        handleOrderStatusChange(order.id, e.target.value as OrderStatus)
                      }
                      className="h-10 px-3 bg-[#F7F7F5] border border-black/12 rounded-lg text-xs font-semibold text-[#111113] focus:outline-none focus:border-[#1D4ED8] disabled:opacity-60"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Product Create / Edit Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-editor-title"
          onClick={() => setEditorOpen(false)}
        >
          <div
            className="bg-white w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl border border-black/10 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 border-b border-black/8 flex items-center justify-between sticky top-0 bg-white z-10">
              <h2
                id="product-editor-title"
                className="font-display text-lg font-bold text-[#111113]"
              >
                {editingId ? 'Editar producto' : 'Agregar nuevo zapato'}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                aria-label="Cerrar editor"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5A5A63] hover:text-[#111113] hover:bg-black/5 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#111113] mb-1">
                    Nombre del modelo
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej: Horizon Air Pro"
                    className="w-full h-10 px-3 bg-white border border-black/12 rounded-lg text-sm focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111113] mb-1">
                    Marca
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="Ej: My Portal Lab"
                    className="w-full h-10 px-3 bg-white border border-black/12 rounded-lg text-sm focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111113] mb-1">
                    Categoría
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ShoeCategory)}
                    className="w-full h-10 px-3 bg-white border border-black/12 rounded-lg text-sm focus:outline-none focus:border-[#1D4ED8]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111113] mb-1">
                    Línea / Género
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as ShoeGender)}
                    className="w-full h-10 px-3 bg-white border border-black/12 rounded-lg text-sm focus:outline-none focus:border-[#1D4ED8]"
                  >
                    {GENDERS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111113] mb-1">
                    Precio (USD)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    value={priceDollars}
                    onChange={(e) => setPriceDollars(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-black/12 rounded-lg text-sm font-mono tabular-nums focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111113] mb-1">
                    Combinación de color
                  </label>
                  <input
                    type="text"
                    required
                    value={colorway}
                    onChange={(e) => setColorway(e.target.value)}
                    placeholder="Ej: Arena / Negro"
                    className="w-full h-10 px-3 bg-white border border-black/12 rounded-lg text-sm focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111113] mb-1">
                  Descripción
                </label>
                <textarea
                  rows={2}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Materiales, suela y uso recomendado..."
                  className="w-full p-3 bg-white border border-black/12 rounded-lg text-sm focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>

              {/* Studio Image Picker or Safe URL */}
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-[#111113]">
                  Imagen del producto (selecciona una vista de estudio o pega una URL https://)
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                  {STUDIO_IMAGES.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => {
                        setImageUrl(preset.url);
                        setIllustrationType(preset.type);
                      }}
                      title={preset.label}
                      className={`rounded-lg overflow-hidden border-2 transition-colors cursor-pointer ${
                        imageUrl === preset.url
                          ? 'border-[#1D4ED8]'
                          : 'border-transparent hover:border-black/20'
                      }`}
                    >
                      <ShoeVisual
                        imageUrl={preset.url}
                        alt={preset.label}
                        illustrationType={preset.type}
                        className="aspect-square w-full"
                      />
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  required
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://... o /src/assets/images/..."
                  className="w-full h-10 px-3 bg-white border border-black/12 rounded-lg text-xs font-mono focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>

              {/* Size & Stock Matrix */}
              <div className="space-y-3 pt-2 border-t border-black/8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#111113]">
                    Tallas disponibles y stock por talla (EU)
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSizes(makePresetSizes(24, 34, 8))}
                      className="px-2.5 py-1 text-[11px] font-medium bg-[#F2F2EE] hover:bg-black/10 rounded cursor-pointer"
                    >
                      Infantil (24–34)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSizes(makePresetSizes(35, 41, 7))}
                      className="px-2.5 py-1 text-[11px] font-medium bg-[#F2F2EE] hover:bg-black/10 rounded cursor-pointer"
                    >
                      Mujer (35–41)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSizes(makePresetSizes(39, 46, 6))}
                      className="px-2.5 py-1 text-[11px] font-medium bg-[#F2F2EE] hover:bg-black/10 rounded cursor-pointer"
                    >
                      Hombre (39–46)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSizes(makePresetSizes(24, 47, 5))}
                      className="px-2.5 py-1 text-[11px] font-medium bg-[#F2F2EE] hover:bg-black/10 rounded cursor-pointer"
                    >
                      Todas (24–47)
                    </button>
                  </div>
                </div>

                {/* Toggle individual EU sizes */}
                <div className="flex flex-wrap gap-1.5">
                  {UNIVERSAL_SIZE_CHART.map((entry) => {
                    const selected = sizes.some((s) => s.eu === entry.eu);
                    return (
                      <button
                        key={entry.eu}
                        type="button"
                        onClick={() => toggleSizeInForm(entry.eu)}
                        className={`px-2.5 py-1 text-xs font-mono rounded border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#111113] text-white border-[#111113]'
                            : 'bg-white text-[#5A5A63] border-black/12 hover:border-black/30'
                        }`}
                      >
                        {entry.eu}
                      </button>
                    );
                  })}
                </div>

                {/* Stock editor per chosen size */}
                {sizes.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2 pt-2">
                    {sizes.map((s) => (
                      <div
                        key={s.eu}
                        className="p-2 bg-[#F7F7F5] rounded-lg border border-black/8 space-y-1"
                      >
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span className="font-semibold">EU {s.eu}</span>
                          <span className="text-[#5A5A63]">US {s.us}</span>
                        </div>
                        <input
                          type="number"
                          min="0"
                          max="9999"
                          aria-label={`Stock talla EU ${s.eu}`}
                          value={s.stock}
                          onChange={(e) =>
                            updateSizeStockInForm(s.eu, Number(e.target.value))
                          }
                          className="w-full h-8 px-2 bg-white border border-black/12 rounded text-xs font-mono tabular-nums"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#111113] cursor-pointer">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="w-4 h-4 accent-[#1D4ED8]"
                />
                <span>Visible en el catálogo público</span>
              </label>

              {formError && (
                <p
                  role="alert"
                  className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
                >
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-black/8">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="px-4 py-2.5 text-xs font-semibold text-[#5A5A63] hover:text-[#111113] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 text-xs font-semibold text-white bg-[#111113] hover:bg-[#1D4ED8] rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {saving
                    ? 'Guardando...'
                    : editingId
                      ? 'Guardar cambios'
                      : 'Publicar zapato'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

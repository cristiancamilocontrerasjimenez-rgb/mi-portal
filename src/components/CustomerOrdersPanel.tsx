import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  LogOut,
  PackageCheck,
  Truck,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatPrice, type Order, type OrderStatus, type UserPublic } from '../shared/types.ts';
import { ShoeVisual } from './ShoeVisual.tsx';

interface CustomerOrdersPanelProps {
  user: UserPublic;
  authToken: string;
  onBackToStore: () => void;
  onLogout: () => void;
  onStockChanged: () => void;
}

function StatusLabel({ status }: { status: OrderStatus }) {
  switch (status) {
    case 'Pendiente':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Pendiente</span>
        </span>
      );
    case 'Confirmado':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8]">
          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Confirmado</span>
        </span>
      );
    case 'En camino':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700">
          <Truck className="w-3.5 h-3.5" aria-hidden="true" />
          <span>En camino</span>
        </span>
      );
    case 'Entregado':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
          <PackageCheck className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Entregado</span>
        </span>
      );
    case 'Cancelado':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
          <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Cancelado</span>
        </span>
      );
  }
}

export function CustomerOrdersPanel({
  user,
  authToken,
  onBackToStore,
  onLogout,
  onStockChanged,
}: CustomerOrdersPanelProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const loadOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/orders', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = (await res.json()) as { orders?: Order[]; error?: string };
      if (!res.ok) {
        setError(data.error ?? 'No se pudieron cargar tus pedidos.');
        return;
      }
      setOrders(data.orders ?? []);
    } catch {
      setError('Error de conexión al consultar tus pedidos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [authToken]);

  const handleCancelOrder = async (orderId: string) => {
    setCancellingId(orderId);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${orderId}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = (await res.json()) as { order?: Order; error?: string };
      if (!res.ok || !data.order) {
        setError(data.error ?? 'No se pudo cancelar el pedido.');
        return;
      }
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order! : o)));
      onStockChanged();
    } catch {
      setError('Error de conexión al cancelar el pedido.');
    } finally {
      setCancellingId(null);
    }
  };

  const totalSpentCents = orders
    .filter((o) => o.status !== 'Cancelado')
    .reduce((sum, o) => sum + o.totalCents, 0);
  const activeCount = orders.filter(
    (o) => o.status !== 'Entregado' && o.status !== 'Cancelado',
  ).length;

  return (
    <section className="py-10 sm:py-14 min-h-[75vh]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Account Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-black/8">
          <div className="space-y-1">
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A5A63] hover:text-[#111113] mb-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Volver al catálogo</span>
            </button>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111113]">
              Panel de cliente · {user.name}
            </h1>
            <p className="text-sm text-[#5A5A63]">
              {user.email} · {user.role === 'admin' ? 'Administrador' : 'Cliente registrado'}
            </p>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#111113] bg-white border border-black/12 hover:border-black/30 rounded-lg transition-colors self-start sm:self-auto cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Cerrar sesión</span>
          </button>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-xl border border-black/8">
            <p className="text-xs font-medium text-[#5A5A63]">Pedidos registrados</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#111113] tabular-nums">
              {orders.length}
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-black/8">
            <p className="text-xs font-medium text-[#5A5A63]">Pedidos en curso</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#1D4ED8] tabular-nums">
              {activeCount}
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-black/8">
            <p className="text-xs font-medium text-[#5A5A63]">Total en compras</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#111113] tabular-nums">
              {formatPrice(totalSpentCents)}
            </p>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Orders List */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-36 bg-white rounded-xl border border-black/8 animate-pulse"
              />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-xl border border-black/8 p-12 text-center space-y-3">
            <p className="font-display text-lg font-semibold text-[#111113]">
              Aún no tienes pedidos registrados
            </p>
            <p className="text-sm text-[#5A5A63]">
              Cuando realices una compra en My Portal, podrás ver el detalle y seguimiento aquí.
            </p>
            <button
              type="button"
              onClick={onBackToStore}
              className="mt-2 inline-flex items-center px-5 py-2.5 text-xs font-semibold text-white bg-[#111113] hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer"
            >
              Explorar zapatos
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => (
              <article
                key={order.id}
                className="bg-white rounded-xl border border-black/8 overflow-hidden"
              >
                <div className="px-5 py-4 bg-[#F7F7F5]/80 border-b border-black/8 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <span className="font-mono font-semibold text-[#111113]">
                      Pedido #{order.orderNumber}
                    </span>
                    <span className="text-[#5A5A63] tabular-nums">
                      {new Date(order.createdAt).toLocaleDateString('es-ES', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                    <StatusLabel status={order.status} />
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="font-display text-sm font-bold text-[#111113] tabular-nums">
                      Total: {formatPrice(order.totalCents)}
                    </span>
                    {order.status === 'Pendiente' && (
                      <button
                        type="button"
                        disabled={cancellingId === order.id}
                        onClick={() => handleCancelOrder(order.id)}
                        className="px-3 py-1.5 text-xs font-medium text-red-700 border border-red-200 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        {cancellingId === order.id ? 'Cancelando...' : 'Cancelar pedido'}
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-8 divide-y divide-black/6">
                    {order.items.map((item, idx) => (
                      <div
                        key={`${order.id}-${item.productId}-${item.sizeEu}-${idx}`}
                        className="py-3 first:pt-0 last:pb-0 flex items-center gap-4"
                      >
                        <ShoeVisual
                          imageUrl={item.imageUrl}
                          alt={item.productName}
                          illustrationType={item.illustrationType}
                          className="w-16 h-16 rounded-lg shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-display text-sm font-semibold text-[#111113] truncate">
                            {item.productName}
                          </p>
                          <p className="text-xs text-[#5A5A63] font-mono tabular-nums">
                            {item.productBrand} · Talla EU {item.sizeEu} (US {item.sizeUs}) · Cant.{' '}
                            {item.quantity}
                          </p>
                        </div>
                        <span className="font-mono text-sm font-semibold text-[#111113] tabular-nums">
                          {formatPrice(item.unitPriceCents * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="lg:col-span-4 lg:border-l lg:border-black/8 lg:pl-6 text-xs text-[#4A4A52] space-y-1.5">
                    <p className="font-semibold text-[#111113]">Detalles de entrega</p>
                    <p>
                      {order.shippingAddress}, {order.shippingCity}
                    </p>
                    <p className="font-mono tabular-nums">Tel: {order.shippingPhone}</p>
                    <p>Pago: {order.paymentMethod}</p>
                    <p className="pt-1 font-mono tabular-nums text-[#5A5A63]">
                      Envío:{' '}
                      {order.shippingCents === 0 ? 'Gratis' : formatPrice(order.shippingCents)}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

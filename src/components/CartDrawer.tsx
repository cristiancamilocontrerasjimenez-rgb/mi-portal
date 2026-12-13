import { CheckCircle2, Minus, Plus, Trash2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  formatPrice,
  type CartItem,
  type Order,
  type UserPublic,
} from '../shared/types.ts';
import { ShoeVisual } from './ShoeVisual.tsx';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  user: UserPublic | null;
  authToken: string | null;
  onClose: () => void;
  onUpdateQuantity: (productId: string, sizeEu: string, delta: number) => void;
  onRemoveItem: (productId: string, sizeEu: string) => void;
  onOrderCreated: (order: Order) => void;
  onRequestAuth: () => void;
}

export function CartDrawer({
  open,
  items,
  user,
  authToken,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onOrderCreated,
  onRequestAuth,
}: CartDrawerProps) {
  const [shippingPhone, setShippingPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [shippingCity, setShippingCity] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Contra entrega');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  if (!open) return null;

  const subtotalCents = items.reduce(
    (sum, item) => sum + item.product.priceCents * item.quantity,
    0,
  );
  const shippingCents = subtotalCents === 0 ? 0 : subtotalCents >= 15000 ? 0 : 1200;
  const totalCents = subtotalCents + shippingCents;

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !authToken) {
      onRequestAuth();
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          shippingPhone,
          shippingAddress,
          shippingCity,
          paymentMethod,
          items: items.map((item) => ({
            productId: item.product.id,
            sizeEu: item.size.eu,
            quantity: item.quantity,
          })),
        }),
      });

      const data = (await res.json()) as { order?: Order; error?: string };
      if (!res.ok || !data.order) {
        setError(data.error ?? 'No se pudo completar tu pedido.');
        return;
      }

      setConfirmedOrder(data.order);
      setShippingPhone('');
      setShippingAddress('');
      setShippingCity('');
      onOrderCreated(data.order);
    } catch {
      setError('Error de red al procesar el pedido.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Bolsa de compras"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white h-full flex flex-col shadow-2xl border-l border-black/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-black/8 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#111113]">Tu bolsa de compra</h2>
            <p className="text-xs text-[#5A5A63] tabular-nums">
              {items.reduce((sum, i) => sum + i.quantity, 0)} artículo(s) seleccionados
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmedOrder(null);
              onClose();
            }}
            aria-label="Cerrar bolsa"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5A5A63] hover:text-[#111113] hover:bg-black/5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {confirmedOrder ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-mono text-[#5A5A63]">
                  Pedido #{confirmedOrder.orderNumber}
                </p>
                <h3 className="font-display text-xl font-bold text-[#111113]">
                  Confirmado — Preparando envío
                </h3>
                <p className="text-sm text-[#4A4A52]">
                  Gracias, {confirmedOrder.customerName}. Ya puedes seguir tu pedido en el panel Mis Pedidos.
                </p>
              </div>
              <div className="p-4 bg-[#F7F7F5] rounded-xl border border-black/8 text-left text-xs space-y-1.5 font-mono tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[#5A5A63]">Dirección:</span>
                  <span className="text-[#111113]">
                    {confirmedOrder.shippingAddress}, {confirmedOrder.shippingCity}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5A5A63]">Método de pago:</span>
                  <span className="text-[#111113]">{confirmedOrder.paymentMethod}</span>
                </div>
                <div className="flex justify-between font-bold pt-1 border-t border-black/8">
                  <span>Total pagado:</span>
                  <span>{formatPrice(confirmedOrder.totalCents)}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setConfirmedOrder(null);
                  onClose();
                }}
                className="w-full h-11 rounded-lg text-sm font-semibold text-white bg-[#111113] hover:bg-[#1D4ED8] transition-colors cursor-pointer"
              >
                Seguir comprando
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="font-display text-base font-semibold text-[#111113]">
                Tu bolsa está vacía
              </p>
              <p className="text-sm text-[#5A5A63]">
                Explora el catálogo y elige tu talla ideal para agregar pares aquí.
              </p>
            </div>
          ) : (
            <>
              {/* Cart Items */}
              <div className="divide-y divide-black/8">
                {items.map((item) => (
                  <div
                    key={`${item.product.id}-${item.size.eu}`}
                    className="py-4 first:pt-0 flex gap-4"
                  >
                    <ShoeVisual
                      imageUrl={item.product.imageUrl}
                      alt={item.product.name}
                      illustrationType={item.product.illustrationType}
                      className="w-20 h-20 rounded-lg shrink-0"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-display text-sm font-semibold text-[#111113] truncate">
                            {item.product.name}
                          </h3>
                          <p className="text-xs text-[#5A5A63] font-mono tabular-nums">
                            Talla EU {item.size.eu} · US {item.size.us} · {item.size.cm} cm
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.product.id, item.size.eu)}
                          aria-label={`Quitar ${item.product.name}`}
                          className="p-1.5 text-[#6B6B74] hover:text-red-600 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-black/12 rounded-lg">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(item.product.id, item.size.eu, -1)
                            }
                            aria-label="Disminuir cantidad"
                            className="w-8 h-8 flex items-center justify-center text-[#111113] hover:bg-black/5 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-mono tabular-nums font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={item.quantity >= item.size.stock}
                            onClick={() =>
                              onUpdateQuantity(item.product.id, item.size.eu, 1)
                            }
                            aria-label="Aumentar cantidad"
                            className="w-8 h-8 flex items-center justify-center text-[#111113] hover:bg-black/5 disabled:opacity-35 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <span className="font-display text-sm font-bold text-[#111113] tabular-nums">
                          {formatPrice(item.product.priceCents * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals Summary */}
              <div className="p-4 bg-[#F7F7F5] rounded-xl border border-black/8 space-y-2 text-sm">
                <div className="flex justify-between text-[#4A4A52]">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">{formatPrice(subtotalCents)}</span>
                </div>
                <div className="flex justify-between text-[#4A4A52]">
                  <span>Envío</span>
                  <span className="font-mono tabular-nums">
                    {shippingCents === 0 ? 'Gratis' : formatPrice(shippingCents)}
                  </span>
                </div>
                <div className="pt-2 border-t border-black/8 flex justify-between font-display font-bold text-base text-[#111113]">
                  <span>Total</span>
                  <span className="font-mono tabular-nums">{formatPrice(totalCents)}</span>
                </div>
              </div>

              {/* Checkout Form */}
              {!user ? (
                <div className="p-5 rounded-xl border border-[#1D4ED8]/25 bg-[#1D4ED8]/5 space-y-3">
                  <p className="text-sm font-semibold text-[#111113]">
                    Inicia sesión o regístrate para finalizar tu pedido
                  </p>
                  <p className="text-xs text-[#4A4A52]">
                    Guardaremos tu pedido en tu panel de cliente para que puedas consultar el estado de envío.
                  </p>
                  <button
                    type="button"
                    onClick={onRequestAuth}
                    className="w-full h-11 rounded-lg text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] transition-colors cursor-pointer"
                  >
                    Ingresar o crear cuenta
                  </button>
                </div>
              ) : (
                <form onSubmit={handleCheckout} className="space-y-4">
                  <h3 className="font-display text-sm font-bold text-[#111113]">
                    Datos de entrega para {user.name}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="checkout-phone"
                        className="block text-xs font-medium text-[#5A5A63] mb-1"
                      >
                        Teléfono de contacto
                      </label>
                      <input
                        id="checkout-phone"
                        type="tel"
                        required
                        minLength={6}
                        value={shippingPhone}
                        onChange={(e) => setShippingPhone(e.target.value)}
                        placeholder="+57 300 123 4567"
                        className="w-full h-10 px-3 bg-white border border-black/12 rounded-lg text-sm focus:outline-none focus:border-[#1D4ED8]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="checkout-city"
                        className="block text-xs font-medium text-[#5A5A63] mb-1"
                      >
                        Ciudad
                      </label>
                      <input
                        id="checkout-city"
                        type="text"
                        required
                        minLength={2}
                        value={shippingCity}
                        onChange={(e) => setShippingCity(e.target.value)}
                        placeholder="Bogotá / Madrid / CDMX"
                        className="w-full h-10 px-3 bg-white border border-black/12 rounded-lg text-sm focus:outline-none focus:border-[#1D4ED8]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-address"
                      className="block text-xs font-medium text-[#5A5A63] mb-1"
                    >
                      Dirección completa
                    </label>
                    <input
                      id="checkout-address"
                      type="text"
                      required
                      minLength={5}
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      placeholder="Calle, número, apartamento o referencia"
                      className="w-full h-10 px-3 bg-white border border-black/12 rounded-lg text-sm focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-payment"
                      className="block text-xs font-medium text-[#5A5A63] mb-1"
                    >
                      Método de pago
                    </label>
                    <select
                      id="checkout-payment"
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full h-10 px-3 bg-white border border-black/12 rounded-lg text-sm focus:outline-none focus:border-[#1D4ED8]"
                    >
                      <option value="Contra entrega">Pago contra entrega</option>
                      <option value="Tarjeta de crédito / débito">
                        Tarjeta de crédito / débito
                      </option>
                      <option value="Transferencia bancaria">Transferencia bancaria</option>
                    </select>
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
                    >
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full h-12 rounded-lg text-sm font-semibold text-white bg-[#111113] hover:bg-[#1D4ED8] disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {submitting
                      ? 'Confirmando pedido...'
                      : `Confirmar pedido · ${formatPrice(totalCents)}`}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

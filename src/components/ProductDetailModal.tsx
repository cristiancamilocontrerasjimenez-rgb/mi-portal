import { Check, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  formatPrice,
  formatSizeLabel,
  type Product,
  type ShoeSize,
  type SizeSystem,
} from '../shared/types.ts';
import { ShoeVisual } from './ShoeVisual.tsx';

interface ProductDetailModalProps {
  product: Product | null;
  initialSizeEu?: string;
  sizeSystem: SizeSystem;
  onChangeSizeSystem: (system: SizeSystem) => void;
  onClose: () => void;
  onAddToCart: (product: Product, size: ShoeSize) => void;
}

const SYSTEMS: SizeSystem[] = ['EU', 'US', 'UK', 'CM'];

export function ProductDetailModal({
  product,
  initialSizeEu,
  sizeSystem,
  onChangeSizeSystem,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [selectedEu, setSelectedEu] = useState<string>('');
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!product) return;
    const preferred = initialSizeEu
      ? product.sizes.find((s) => s.eu === initialSizeEu && s.stock > 0)
      : undefined;
    const firstAvailable = product.sizes.find((s) => s.stock > 0);
    setSelectedEu(preferred?.eu ?? firstAvailable?.eu ?? product.sizes[0]?.eu ?? '');
    setAddedFeedback(false);
  }, [product, initialSizeEu]);

  if (!product) return null;

  const selectedSize = product.sizes.find((s) => s.eu === selectedEu) ?? null;

  const handleAdd = () => {
    if (!selectedSize || selectedSize.stock <= 0) return;
    onAddToCart(product, selectedSize);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl shadow-2xl border border-black/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left Studio Gallery */}
          <div className="md:col-span-6 bg-[#EFEFEA] relative">
            <ShoeVisual
              imageUrl={product.imageUrl}
              alt={product.name}
              illustrationType={product.illustrationType}
              className="aspect-[4/3] md:aspect-auto md:h-full w-full min-h-[260px]"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar detalle"
              className="md:hidden absolute top-3 right-3 w-10 h-10 rounded-full bg-white/90 text-[#111113] flex items-center justify-center shadow-sm cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#5A5A63]">
                    {product.brand} · {product.category} · {product.gender}
                  </p>
                  <h2
                    id="pdp-title"
                    className="mt-1 font-display text-2xl font-bold text-[#111113]"
                  >
                    {product.name}
                  </h2>
                  <p className="mt-1 text-xs text-[#6B6B74]">Color: {product.colorway}</p>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar detalle"
                  className="hidden md:inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#5A5A63] hover:text-[#111113] hover:bg-black/5 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-baseline justify-between pb-4 border-b border-black/8">
                <span className="font-display text-2xl font-bold text-[#111113] tabular-nums">
                  {formatPrice(product.priceCents)}
                </span>
                <span className="text-xs font-medium text-[#4A4A52]">
                  {selectedSize
                    ? selectedSize.stock > 0
                      ? `${selectedSize.stock} unidades en talla EU ${selectedSize.eu}`
                      : 'Talla agotada'
                    : 'Selecciona una talla'}
                </span>
              </div>

              <p className="text-sm text-[#4A4A52] leading-relaxed">{product.description}</p>

              {/* Size System Switcher + Grid */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-[#111113]">
                    Selecciona tu talla ({sizeSystem})
                  </span>
                  <div className="inline-flex items-center p-0.5 bg-[#F2F2EE] rounded-md">
                    {SYSTEMS.map((sys) => (
                      <button
                        key={sys}
                        type="button"
                        onClick={() => onChangeSizeSystem(sys)}
                        className={`px-2 py-1 text-[11px] font-semibold rounded transition-colors cursor-pointer ${
                          sizeSystem === sys
                            ? 'bg-white text-[#111113] shadow-xs'
                            : 'text-[#5A5A63] hover:text-[#111113]'
                        }`}
                      >
                        {sys}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {product.sizes.map((size) => {
                    const outOfStock = size.stock <= 0;
                    const active = selectedEu === size.eu;
                    return (
                      <button
                        key={size.eu}
                        type="button"
                        disabled={outOfStock}
                        onClick={() => setSelectedEu(size.eu)}
                        className={`py-2.5 px-2 rounded-lg border text-xs font-mono tabular-nums transition-colors min-h-[44px] flex flex-col items-center justify-center ${
                          outOfStock
                            ? 'border-black/6 bg-[#F7F7F5] text-[#A1A1AA] line-through cursor-not-allowed'
                            : active
                              ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white font-semibold cursor-pointer'
                              : 'border-black/12 bg-white text-[#111113] hover:border-[#111113] cursor-pointer'
                        }`}
                      >
                        <span>
                          {formatSizeLabel(size, sizeSystem).replace(`${sizeSystem} `, '')}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {selectedSize && (
                  <p className="text-xs font-mono text-[#5A5A63] tabular-nums">
                    Equivalencia exacta: EU {selectedSize.eu} · US {selectedSize.us} · UK{' '}
                    {selectedSize.uk} · {selectedSize.cm} cm
                  </p>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-black/8">
              <button
                type="button"
                disabled={!selectedSize || selectedSize.stock <= 0}
                onClick={handleAdd}
                className="w-full h-12 px-6 rounded-lg text-sm font-semibold text-white bg-[#111113] hover:bg-[#1D4ED8] disabled:bg-black/20 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Agregado a la bolsa</span>
                  </>
                ) : selectedSize && selectedSize.stock > 0 ? (
                  <span>
                    Agregar a la bolsa · {formatPrice(product.priceCents)}
                  </span>
                ) : (
                  <span>Sin stock en esta talla</span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

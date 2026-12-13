import { ArrowDownRight } from 'lucide-react';

interface HeroSectionProps {
  onExploreCatalog: () => void;
  onOpenSizeGuide: () => void;
}

export function HeroSection({ onExploreCatalog, onOpenSizeGuide }: HeroSectionProps) {
  return (
    <section id="inicio" className="border-b border-black/8 bg-[#F7F7F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Editorial Copy Column */}
          <div className="lg:col-span-5 flex flex-col justify-between py-2">
            <div className="space-y-5">
              <p className="text-xs font-medium tracking-wide text-[#5A5A63]">
                Colección 2026 · Hombre · Mujer · Infantil
              </p>

              <h1
                className="font-display font-bold tracking-tight text-[#111113] leading-[1.06]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.6rem)', textWrap: 'balance' }}
              >
                Calzado diseñado para cada paso y cada talla.
              </h1>

              <p className="text-base text-[#4A4A52] leading-relaxed max-w-md">
                Siluetas contemporáneas en piel, tejido técnico y suelas de alto desempeño. Disponibilidad verificada desde talla infantil EU 24 hasta adulto EU 47.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onExploreCatalog}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#111113] hover:bg-[#1D4ED8] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
              >
                <span>Explorar catálogo</span>
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenSizeGuide}
                className="inline-flex items-center px-4 py-3 text-sm font-medium text-[#111113] hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
              >
                Consultar tabla de tallas
              </button>
            </div>
          </div>

          {/* Dominant Visual Anchor */}
          <div className="lg:col-span-7">
            <div className="relative h-full min-h-[260px] sm:min-h-[360px] lg:min-h-[440px] rounded-xl overflow-hidden bg-[#ECECE7]">
              <img
                src="/src/assets/images/hero_shoe_showcase_1797184601862.jpg"
                alt="Zapatilla minimalista de piel y malla técnica sobre pedestal de travertino en My Portal"
                referrerPolicy="no-referrer"
                className="w-full h-full lg:h-full object-cover object-center"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-5 sm:p-6 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-white/80">Edición Studio · En stock</p>
                  <p className="font-display text-lg font-semibold text-white">
                    Siena Sculpt &amp; Aether Series
                  </p>
                </div>
                <span className="font-mono text-sm font-semibold text-white tabular-nums whitespace-nowrap shrink-0">
                  EU 24 – 47
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Store Highlights Strip */}
        <div className="mt-10 pt-8 border-t border-black/8 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="font-display text-sm font-semibold text-[#111113]">
              Tallas completas EU, US, UK, CM
            </p>
            <p className="mt-1 text-xs text-[#5A5A63]">
              Equivalencias exactas para infantil, mujer y hombre.
            </p>
          </div>
          <div>
            <p className="font-display text-sm font-semibold text-[#111113]">
              Envío gratis desde $150
            </p>
            <p className="mt-1 text-xs text-[#5A5A63]">
              Tarifa fija de $12 en pedidos menores en todo el país.
            </p>
          </div>
          <div>
            <p className="font-display text-sm font-semibold text-[#111113]">
              Inventario por talla en vivo
            </p>
            <p className="mt-1 text-xs text-[#5A5A63]">
              Disponibilidad real actualizada en cada compra.
            </p>
          </div>
          <div>
            <p className="font-display text-sm font-semibold text-[#111113]">
              Seguimiento en tu portal
            </p>
            <p className="mt-1 text-xs text-[#5A5A63]">
              Consulta el estado de cada pedido desde tu cuenta.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

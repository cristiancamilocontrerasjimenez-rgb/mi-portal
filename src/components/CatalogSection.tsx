import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  formatPrice,
  formatSizeLabel,
  type Product,
  type ShoeCategory,
  type ShoeGender,
  type SizeSystem,
} from '../shared/types.ts';
import { ShoeVisual } from './ShoeVisual.tsx';

interface CatalogSectionProps {
  products: Product[];
  loading: boolean;
  error: string | null;
  sizeSystem: SizeSystem;
  onChangeSizeSystem: (system: SizeSystem) => void;
  onSelectProduct: (product: Product, preselectedEu?: string) => void;
}

const CATEGORIES: Array<'Todos' | ShoeCategory> = [
  'Todos',
  'Running',
  'Urbano',
  'Botas',
  'Formal',
  'Infantil',
];

const GENDERS: Array<'Todos' | ShoeGender> = ['Todos', 'Hombre', 'Mujer', 'Unisex', 'Infantil'];
const SIZE_SYSTEMS: SizeSystem[] = ['EU', 'US', 'UK', 'CM'];

export function CatalogSection({
  products,
  loading,
  error,
  sizeSystem,
  onChangeSizeSystem,
  onSelectProduct,
}: CatalogSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Todos' | ShoeCategory>('Todos');
  const [selectedGender, setSelectedGender] = useState<'Todos' | ShoeGender>('Todos');
  const [selectedSizeEu, setSelectedSizeEu] = useState<string>('Todas');

  // Collect all unique sizes present in the catalog, sorted numerically
  const availableSizeOptions = useMemo(() => {
    const map = new Map<string, { eu: string; us: string; uk: string; cm: number }>();
    for (const product of products) {
      for (const s of product.sizes) {
        if (s.stock > 0 && !map.has(s.eu)) {
          map.set(s.eu, { eu: s.eu, us: s.us, uk: s.uk, cm: s.cm });
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => Number(a.eu) - Number(b.eu));
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      if (selectedCategory !== 'Todos' && product.category !== selectedCategory) return false;
      if (selectedGender !== 'Todos' && product.gender !== selectedGender) return false;
      if (selectedSizeEu !== 'Todas') {
        const hasStockInSize = product.sizes.some(
          (s) => s.eu === selectedSizeEu && s.stock > 0,
        );
        if (!hasStockInSize) return false;
      }
      if (q) {
        const haystack = `${product.name} ${product.brand} ${product.category} ${product.colorway} ${product.gender}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [products, searchQuery, selectedCategory, selectedGender, selectedSizeEu]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'Todos' ||
    selectedGender !== 'Todos' ||
    selectedSizeEu !== 'Todas';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('Todos');
    setSelectedGender('Todos');
    setSelectedSizeEu('Todas');
  };

  return (
    <section id="catalogo" className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading & Size System Switcher */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-black/8">
          <div>
            <p className="text-xs font-medium text-[#5A5A63]">
              Catálogo completo · Selección por categoría y talla
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111113]">
              Encuentra tu par ideal
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-medium text-[#5A5A63]">Sistema de talla:</span>
            <div
              role="group"
              aria-label="Selector de sistema de talla"
              className="inline-flex items-center p-1 bg-[#EAEAE5] rounded-lg"
            >
              {SIZE_SYSTEMS.map((sys) => (
                <button
                  key={sys}
                  type="button"
                  onClick={() => onChangeSizeSystem(sys)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
        </div>

        {/* Filter Controls */}
        <div className="py-6 space-y-5 border-b border-black/8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            {/* Search Input */}
            <div className="lg:col-span-4 relative">
              <Search
                className="w-4 h-4 text-[#6B6B74] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar modelo, marca o color..."
                aria-label="Buscar zapatos"
                className="w-full h-11 pl-10 pr-4 bg-white border border-black/10 rounded-lg text-sm text-[#111113] placeholder:text-[#787882] focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            {/* Category Tabs */}
            <div className="lg:col-span-5 flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCategory === category
                      ? 'bg-[#111113] text-white border-[#111113]'
                      : 'bg-white text-[#4A4A52] border-black/10 hover:border-black/25 hover:text-[#111113]'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* Gender / Line Selector */}
            <div className="lg:col-span-3 flex items-center lg:justify-end gap-1.5 overflow-x-auto pb-1 lg:pb-0">
              {GENDERS.map((gender) => (
                <button
                  key={gender}
                  type="button"
                  onClick={() => setSelectedGender(gender)}
                  className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedGender === gender
                      ? 'bg-[#1D4ED8] text-white'
                      : 'bg-transparent text-[#5A5A63] hover:bg-black/5 hover:text-[#111113]'
                  }`}
                >
                  {gender}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive All-Sizes Filter Strip */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-medium text-[#5A5A63] shrink-0">
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tallas disponibles ({sizeSystem}):</span>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setSelectedSizeEu('Todas')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedSizeEu === 'Todas'
                    ? 'bg-[#111113] text-white border-[#111113]'
                    : 'bg-white text-[#4A4A52] border-black/10 hover:border-black/30'
                }`}
              >
                Todas
              </button>
              {availableSizeOptions.map((size) => (
                <button
                  key={size.eu}
                  type="button"
                  onClick={() =>
                    setSelectedSizeEu((prev) => (prev === size.eu ? 'Todas' : size.eu))
                  }
                  className={`px-2.5 py-1.5 text-xs font-mono tabular-nums font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedSizeEu === size.eu
                      ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                      : 'bg-white text-[#111113] border-black/10 hover:border-black/30'
                  }`}
                >
                  {formatSizeLabel(size, sizeSystem).replace(`${sizeSystem} `, '')}
                </button>
              ))}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 sm:ml-auto cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Limpiar filtros</span>
              </button>
            )}
          </div>
        </div>

        {/* Results Meta Line */}
        <div className="pt-5 pb-6 flex items-center justify-between text-xs text-[#5A5A63]">
          <span className="tabular-nums">
            Mostrando {filteredProducts.length} de {products.length} modelos
          </span>
          {selectedSizeEu !== 'Todas' && (
            <span>
              Filtrado por talla{' '}
              <strong className="text-[#111113] font-mono">
                {formatSizeLabel(
                  availableSizeOptions.find((s) => s.eu === selectedSizeEu) ?? {
                    eu: selectedSizeEu,
                    us: selectedSizeEu,
                    uk: selectedSizeEu,
                    cm: 0,
                  },
                  sizeSystem,
                )}
              </strong>
            </span>
          )}
        </div>

        {/* Loading / Error / Empty / Grid States */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="bg-white rounded-xl border border-black/8 overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#EAEAE5]" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-1/3 bg-[#EAEAE5] rounded" />
                  <div className="h-5 w-2/3 bg-[#EAEAE5] rounded" />
                  <div className="h-4 w-1/2 bg-[#EAEAE5] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-white border border-red-200 rounded-xl p-8 text-center">
            <p className="text-sm font-medium text-red-700">{error}</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white border border-black/8 rounded-xl p-12 text-center space-y-3">
            <p className="font-display text-lg font-semibold text-[#111113]">
              No hay modelos que coincidan con tu búsqueda
            </p>
            <p className="text-sm text-[#5A5A63]">
              Prueba otra categoría o limpia el filtro de talla para ver todo el catálogo.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-2 inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-[#111113] rounded-lg hover:bg-[#1D4ED8] transition-colors cursor-pointer"
            >
              Ver todos los zapatos
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filteredProducts.map((product) => {
              const inStockSizes = product.sizes.filter((s) => s.stock > 0);
              const totalStock = inStockSizes.reduce((sum, s) => sum + s.stock, 0);
              const minSize = inStockSizes[0];
              const maxSize = inStockSizes[inStockSizes.length - 1];

              return (
                <article
                  key={product.id}
                  onClick={() =>
                    onSelectProduct(
                      product,
                      selectedSizeEu !== 'Todas' ? selectedSizeEu : undefined,
                    )
                  }
                  className="group bg-white rounded-xl border border-black/8 overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
                >
                  {/* Image Slot (Uniform 4:3, ~68% card height) */}
                  <ShoeVisual
                    imageUrl={product.imageUrl}
                    alt={`${product.name} — ${product.colorway}`}
                    illustrationType={product.illustrationType}
                    className="aspect-[4/3] w-full"
                  />

                  {/* Card Body (Strict Identical Field Order) */}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      {/* 1. Quiet Unboxed Metadata */}
                      <div className="flex items-center gap-1.5 text-xs text-[#5A5A63]">
                        <span>{product.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{product.gender}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{product.colorway}</span>
                      </div>

                      {/* 2. Product Title & Brand */}
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-display text-base font-semibold text-[#111113] group-hover:text-[#1D4ED8] transition-colors">
                          {product.name}
                        </h3>
                        <span className="text-xs text-[#6B6B74] whitespace-nowrap shrink-0">
                          {product.brand}
                        </span>
                      </div>

                      {/* 3. Size Range & Stock */}
                      <p className="text-xs text-[#4A4A52] font-mono tabular-nums">
                        {minSize && maxSize
                          ? `Tallas ${formatSizeLabel(minSize, sizeSystem)} – ${formatSizeLabel(maxSize, sizeSystem)} · ${totalStock} disp.`
                          : 'Agotado temporalmente'}
                      </p>
                    </div>

                    {/* 4. Price & CTA */}
                    <div className="pt-3 border-t border-black/6 flex items-center justify-between gap-3">
                      <span className="font-display text-[15px] font-bold text-[#111113] tabular-nums">
                        {formatPrice(product.priceCents)}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectProduct(
                            product,
                            selectedSizeEu !== 'Todas' ? selectedSizeEu : undefined,
                          );
                        }}
                        className="px-4 py-2 text-xs font-semibold text-[#111113] bg-[#F2F2EE] group-hover:bg-[#111113] group-hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[38px] cursor-pointer"
                      >
                        Elegir talla
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

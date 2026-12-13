import type { AppView } from './Header.tsx';

interface FooterProps {
  onNavigate: (view: AppView, sectionId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-black/8 bg-[#F7F7F5] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <p className="font-display text-base font-bold text-[#111113]">My Portal</p>
          <p className="mt-1 text-xs text-[#5A5A63]">
            Calzado contemporáneo por tallas · Catálogo para toda clase de hormas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#5A5A63]">
          <button
            type="button"
            onClick={() => onNavigate('store', 'catalogo')}
            className="hover:text-[#111113] transition-colors cursor-pointer"
          >
            Catálogo
          </button>
          <button
            type="button"
            onClick={() => onNavigate('store', 'tallas')}
            className="hover:text-[#111113] transition-colors cursor-pointer"
          >
            Guía de tallas
          </button>
          <button
            type="button"
            onClick={() => onNavigate('orders')}
            className="hover:text-[#111113] transition-colors cursor-pointer"
          >
            Mis pedidos
          </button>
          <span className="text-[#8E8E96]">© 2026 My Portal</span>
        </div>
      </div>
    </footer>
  );
}

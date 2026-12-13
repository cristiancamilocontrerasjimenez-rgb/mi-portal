import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import type { UserPublic } from '../shared/types.ts';

export type AppView = 'store' | 'orders' | 'admin';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView, sectionId?: string) => void;
  user: UserPublic | null;
  cartCount: number;
  onOpenCart: () => void;
  onOpenAuth: (defaultTab?: 'login' | 'register' | 'admin') => void;
}

export function Header({
  activeView,
  onNavigate,
  user,
  cartCount,
  onOpenCart,
  onOpenAuth,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (view: AppView, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigate(view, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F7F7F5]/95 backdrop-blur-md border-b border-black/8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark (Single Element) */}
        <button
          type="button"
          onClick={() => handleNav('store', 'inicio')}
          className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#111113] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8] cursor-pointer"
        >
          My Portal
        </button>

        {/* Zone 2: 4-5 Concise Single-Line Navigation Links */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A4A52]"
        >
          <button
            type="button"
            onClick={() => handleNav('store', 'catalogo')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#111113] cursor-pointer ${
              activeView === 'store' ? 'text-[#111113] underline underline-offset-8 decoration-[#1D4ED8] decoration-2' : ''
            }`}
          >
            Catálogo
          </button>
          <button
            type="button"
            onClick={() => handleNav('store', 'tallas')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#111113] cursor-pointer"
          >
            Tallas
          </button>
          <button
            type="button"
            onClick={() => (user ? handleNav('orders') : onOpenAuth('login'))}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#111113] cursor-pointer ${
              activeView === 'orders' ? 'text-[#111113] underline underline-offset-8 decoration-[#1D4ED8] decoration-2' : ''
            }`}
          >
            Mis Pedidos
          </button>
          <button
            type="button"
            onClick={() =>
              user?.role === 'admin' ? handleNav('admin') : onOpenAuth('admin')
            }
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#111113] cursor-pointer ${
              activeView === 'admin' ? 'text-[#111113] underline underline-offset-8 decoration-[#1D4ED8] decoration-2' : ''
            }`}
          >
            Admin
          </button>
          <button
            type="button"
            onClick={() => (user ? handleNav('orders') : onOpenAuth('login'))}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#111113] cursor-pointer max-w-[160px] truncate"
          >
            {user ? user.name.split(' ')[0] : 'Ingresar'}
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#111113] hover:bg-[#1D4ED8] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Bolsa</span>
            <span className="font-mono tabular-nums">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-black/10 text-[#111113] hover:bg-black/5 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Panel */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-black/8 bg-[#F7F7F5] px-4 py-3 space-y-1">
          <button
            type="button"
            onClick={() => handleNav('store', 'catalogo')}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-[#111113] rounded-lg hover:bg-black/5 cursor-pointer"
          >
            Catálogo
          </button>
          <button
            type="button"
            onClick={() => handleNav('store', 'tallas')}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-[#111113] rounded-lg hover:bg-black/5 cursor-pointer"
          >
            Guía de Tallas
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              if (user) {
                handleNav('orders');
              } else {
                onOpenAuth('login');
              }
            }}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-[#111113] rounded-lg hover:bg-black/5 cursor-pointer"
          >
            Mis Pedidos
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              if (user?.role === 'admin') {
                handleNav('admin');
              } else {
                onOpenAuth('admin');
              }
            }}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-[#111113] rounded-lg hover:bg-black/5 cursor-pointer"
          >
            Panel Administrador
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              if (user) {
                handleNav('orders');
              } else {
                onOpenAuth('login');
              }
            }}
            className="w-full text-left px-3 py-2.5 text-sm font-semibold text-[#1D4ED8] rounded-lg hover:bg-black/5 cursor-pointer"
          >
            {user ? `Cuenta: ${user.name}` : 'Iniciar sesión / Registrarse'}
          </button>
        </div>
      )}
    </header>
  );
}

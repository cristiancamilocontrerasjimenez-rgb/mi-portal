import { useCallback, useEffect, useState } from 'react';
import { AdminPanel } from './components/AdminPanel.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { CatalogSection } from './components/CatalogSection.tsx';
import { CustomerOrdersPanel } from './components/CustomerOrdersPanel.tsx';
import { Footer } from './components/Footer.tsx';
import { Header, type AppView } from './components/Header.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { ProductDetailModal } from './components/ProductDetailModal.tsx';
import { SizeGuideSection } from './components/SizeGuideSection.tsx';
import type {
  AuthStatus,
  CartItem,
  Order,
  Product,
  ShoeSize,
  SizeSystem,
  UserPublic,
} from './shared/types.ts';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('store');
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState<string | null>(null);

  const [sizeSystem, setSizeSystem] = useState<SizeSystem>('EU');
  const [selectedProduct, setSelectedProduct] = useState<{
    product: Product;
    initialEu?: string;
  } | null>(null);

  // Auth state held strictly in React memory (never localStorage)
  const [user, setUser] = useState<UserPublic | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatus>({
    adminClaimed: false,
    envPasscodeConfigured: false,
  });
  const [authModal, setAuthModal] = useState<{
    open: boolean;
    defaultTab: 'login' | 'register' | 'admin';
  }>({ open: false, defaultTab: 'login' });

  // Shopping bag state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoadingProducts(true);
    setProductsError(null);
    try {
      const res = await fetch('/api/products');
      const data = (await res.json()) as { products?: Product[]; error?: string };
      if (!res.ok) {
        setProductsError(data.error ?? 'No se pudo cargar el catálogo.');
        return;
      }
      setProducts(data.products ?? []);
    } catch {
      setProductsError('No se pudo conectar con el catálogo.');
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  const fetchAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/status');
      if (res.ok) {
        const data = (await res.json()) as AuthStatus;
        setAuthStatus(data);
      }
    } catch {
      // ignore transient status fetch error
    }
  }, []);

  useEffect(() => {
    fetchProducts();
    fetchAuthStatus();
  }, [fetchProducts, fetchAuthStatus]);

  const handleNavigate = (view: AppView, sectionId?: string) => {
    if (view === 'orders' && !user) {
      setAuthModal({ open: true, defaultTab: 'login' });
      return;
    }
    if (view === 'admin' && user?.role !== 'admin') {
      setAuthModal({ open: true, defaultTab: 'admin' });
      return;
    }

    setActiveView(view);
    if (view === 'store' && sectionId) {
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAddToCart = (product: Product, size: ShoeSize) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.product.id === product.id && item.size.eu === size.eu,
      );
      if (idx !== -1) {
        const existing = prev[idx];
        const nextQty = Math.min(existing.quantity + 1, size.stock);
        return prev.map((item, i) =>
          i === idx ? { ...item, quantity: nextQty } : item,
        );
      }
      return [...prev, { product, size, quantity: 1 }];
    });
  };

  const handleUpdateCartQuantity = (
    productId: string,
    sizeEu: string,
    delta: number,
  ) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id !== productId || item.size.eu !== sizeEu) {
            return item;
          }
          const next = item.quantity + delta;
          if (next <= 0) return null;
          return { ...item, quantity: Math.min(next, item.size.stock) };
        })
        .filter((item): item is CartItem => item !== null),
    );
  };

  const handleRemoveCartItem = (productId: string, sizeEu: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.product.id === productId && item.size.eu === sizeEu),
      ),
    );
  };

  const handleOrderCreated = (_order: Order) => {
    setCart([]);
    fetchProducts();
  };

  const handleAuthSuccess = (nextUser: UserPublic, token: string) => {
    setUser(nextUser);
    setAuthToken(token);
    fetchAuthStatus();
    if (nextUser.role === 'admin' && authModal.defaultTab === 'admin') {
      setActiveView('admin');
    } else if (!cartOpen && activeView === 'store' && authModal.defaultTab === 'login') {
      setActiveView('orders');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setAuthToken(null);
    setActiveView('store');
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#111113]">
      <Header
        activeView={activeView}
        onNavigate={handleNavigate}
        user={user}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        onOpenAuth={(tab = 'login') => setAuthModal({ open: true, defaultTab: tab })}
      />

      <main className="flex-1">
        {activeView === 'orders' && user && authToken ? (
          <CustomerOrdersPanel
            user={user}
            authToken={authToken}
            onBackToStore={() => setActiveView('store')}
            onLogout={handleLogout}
            onStockChanged={fetchProducts}
          />
        ) : activeView === 'admin' && user?.role === 'admin' && authToken ? (
          <AdminPanel
            user={user}
            authToken={authToken}
            onBackToStore={() => setActiveView('store')}
            onLogout={handleLogout}
            onProductsUpdated={fetchProducts}
          />
        ) : (
          <>
            <HeroSection
              onExploreCatalog={() => handleNavigate('store', 'catalogo')}
              onOpenSizeGuide={() => handleNavigate('store', 'tallas')}
            />
            <CatalogSection
              products={products}
              loading={loadingProducts}
              error={productsError}
              sizeSystem={sizeSystem}
              onChangeSizeSystem={setSizeSystem}
              onSelectProduct={(product, initialEu) =>
                setSelectedProduct({ product, initialEu })
              }
            />
            <SizeGuideSection />
          </>
        )}
      </main>

      <Footer onNavigate={handleNavigate} />

      <ProductDetailModal
        product={selectedProduct?.product ?? null}
        initialSizeEu={selectedProduct?.initialEu}
        sizeSystem={sizeSystem}
        onChangeSizeSystem={setSizeSystem}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        user={user}
        authToken={authToken}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onOrderCreated={handleOrderCreated}
        onRequestAuth={() => {
          setCartOpen(false);
          setAuthModal({ open: true, defaultTab: 'login' });
        }}
      />

      <AuthModal
        open={authModal.open}
        defaultTab={authModal.defaultTab}
        authStatus={authStatus}
        onClose={() => setAuthModal((prev) => ({ ...prev, open: false }))}
        onAuthSuccess={handleAuthSuccess}
      />
    </div>
  );
}

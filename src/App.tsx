import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartWishlistProvider, useCartWishlist } from './context/CartWishlistContext';
import { db } from './firebase/config';
import { collection, onSnapshot, getDocs } from 'firebase/firestore';
import { seedDatabase } from './firebase/seed';
import { Product, Category } from './types';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ToastContainer from './components/ToastContainer';

// Views
import LandingView from './views/LandingView';
import CatalogView from './views/CatalogView';
import ProductDetailsView from './views/ProductDetailsView';
import CartView from './views/CartView';
import CheckoutView from './views/CheckoutView';
import BuyerDashboardView from './views/BuyerDashboardView';
import SellerDashboardView from './views/SellerDashboardView';
import AdminDashboardView from './views/AdminDashboardView';
import AuthView from './views/AuthView';
import AboutContactView from './views/AboutContactView';

// Reusable icons for Quick View Modal
import { X, Star, ShoppingBag, Heart, Sparkles, Check, Info } from 'lucide-react';

function AppContent() {
  const { user, addToast } = useAuth();
  const { addToCart, addToWishlist, wishlist } = useCartWishlist();

  // Dynamic Routing State
  const [currentView, setCurrentView] = useState<string>('landing');
  const [navExtra, setNavExtra] = useState<any>(null);

  // Firestore Data State
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [globalSearch, setGlobalSearch] = useState<string>('');

  // Quick View Modal State
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  // Handle clean navigation
  const handleNavigate = (view: string, extra?: any) => {
    setCurrentView(view);
    setNavExtra(extra || null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Run on mount: Self-heal seed check & live sync database
  useEffect(() => {
    const initDatabase = async () => {
      try {
        const prodCol = collection(db, 'products');
        const prodSnap = await getDocs(prodCol);

        if (prodSnap.empty) {
          console.log("Database empty. Launching self-healing seed script...");
          await seedDatabase();
        }
      } catch (err) {
        console.error("Error verifying initial data seeding:", err);
      }
    };

    // 1. Run seed check
    initDatabase().then(() => {
      // 2. Setup real-time listener for products
      const unsubProducts = onSnapshot(collection(db, 'products'), (snapshot) => {
        const list: Product[] = [];
        snapshot.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...docSnap.data() } as Product);
        });
        setProducts(list);
      }, (err) => {
        console.error("Products subscription error:", err);
      });

      // 3. Setup real-time listener for categories
      const unsubCategories = onSnapshot(collection(db, 'categories'), (snapshot) => {
        const list: Category[] = [];
        snapshot.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...docSnap.data() } as Category);
        });
        setCategories(list);
        setLoading(false);
      }, (err) => {
        console.error("Categories subscription error:", err);
        setLoading(false);
      });

      return () => {
        unsubProducts();
        unsubCategories();
      };
    });
  }, []);

  // Quick View interactions
  const handleQuickViewAddCart = (prod: Product) => {
    addToCart(prod, 1);
    setQuickViewProduct(null);
  };

  const handleQuickViewWishlist = (prod: Product) => {
    addToWishlist(prod);
  };

  // Render correct page viewport
  const renderView = () => {
    switch (currentView) {
      case 'landing':
        return (
          <LandingView
            products={products}
            categories={categories}
            onNavigate={handleNavigate}
            onQuickView={setQuickViewProduct}
          />
        );
      case 'products':
        return (
          <CatalogView
            products={products}
            categories={categories}
            searchVal={globalSearch}
            onSearchChange={setGlobalSearch}
            onNavigate={handleNavigate}
            onQuickView={setQuickViewProduct}
            initialCategoryFilter={navExtra?.filterCategory}
            initialSellerFilter={navExtra?.filterSellerName}
          />
        );
      case 'product-details':
        return (
          <ProductDetailsView
            productId={navExtra?.productId}
            products={products}
            onNavigate={handleNavigate}
            onQuickView={setQuickViewProduct}
          />
        );
      case 'cart':
        return <CartView onNavigate={handleNavigate} />;
      case 'checkout':
        return <CheckoutView onNavigate={handleNavigate} />;
      case 'buyer-dashboard':
        return (
          <BuyerDashboardView
            initialTab={navExtra?.tab || 'orders'}
            onNavigate={handleNavigate}
          />
        );
      case 'seller-dashboard':
        return (
          <SellerDashboardView
            onNavigate={handleNavigate}
            categories={categories}
          />
        );
      case 'admin-dashboard':
        return (
          <AdminDashboardView
            onNavigate={handleNavigate}
            onQuickView={(p) => {
              setQuickViewProduct(p);
              handleNavigate('products'); // Return to search contexts
            }}
          />
        );
      case 'login':
        return <AuthView onNavigate={handleNavigate} initialTab="login" />;
      case 'signup':
        return <AuthView onNavigate={handleNavigate} initialTab="signup" />;
      case 'about':
        return <AboutContactView />;
      default:
        return (
          <LandingView
            products={products}
            categories={categories}
            onNavigate={handleNavigate}
            onQuickView={setQuickViewProduct}
          />
        );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-neutral-950 flex flex-col justify-center items-center gap-4" id="app-loader">
        <div className="w-12 h-12 border-4 border-amber-600/35 border-t-amber-600 rounded-full animate-spin" />
        <p className="text-xs font-bold text-neutral-500 uppercase tracking-widest font-mono">
          Loading Craftify Guild...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-white dark:bg-neutral-950 text-neutral-800 dark:text-neutral-100 transition-colors duration-300">
      {/* Navbar fixture */}
      <Navbar 
        onNavigate={handleNavigate} 
        currentView={currentView} 
        onSearchChange={setGlobalSearch}
        searchVal={globalSearch}
      />

      {/* Main viewport */}
      <div className="flex-grow pt-24" id="primary-app-viewport">
        {renderView()}
      </div>

      {/* Footer fixture */}
      <Footer onNavigate={handleNavigate} />

      {/* Toast Notification Mount */}
      <ToastContainer />

      {/* GLOBAL PREMIUM QUICK VIEW MODAL */}
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-all" id="quick-view-overlay">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-850 rounded-[36px] w-full max-w-3xl max-h-[85vh] overflow-y-auto shadow-2xl p-6 sm:p-8 relative grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Close trigger */}
            <button
              onClick={() => setQuickViewProduct(null)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-neutral-50 dark:hover:bg-neutral-850 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-100 transition-colors z-10"
              id="quick-view-close"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Left Image portion */}
            <div className="space-y-4">
              <div className="aspect-square bg-neutral-50 dark:bg-neutral-950 rounded-[28px] overflow-hidden border border-neutral-100 dark:border-neutral-850 relative">
                <img
                  src={quickViewProduct.images[0]}
                  alt={quickViewProduct.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                {quickViewProduct.discount > 0 && (
                  <span className="absolute top-4 left-4 bg-amber-600 text-white text-[9px] font-bold px-2.5 py-1.5 rounded-full uppercase tracking-widest shadow-sm">
                    {quickViewProduct.discount}% OFF
                  </span>
                )}
              </div>
            </div>

            {/* Right Information portion */}
            <div className="flex flex-col justify-between py-2 space-y-4 font-sans">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/30 text-amber-600 text-[9px] font-bold uppercase tracking-wider font-mono">
                    {quickViewProduct.category}
                  </span>
                  
                  {quickViewProduct.customization && (
                    <span className="text-[10px] text-amber-600 dark:text-amber-500 font-bold font-mono uppercase tracking-wider flex items-center gap-0.5">
                      <Sparkles className="w-3 h-3" />
                      Customizable
                    </span>
                  )}
                </div>

                <h3 className="text-xl font-bold text-neutral-900 dark:text-white font-sans leading-tight">
                  {quickViewProduct.title}
                </h3>

                {/* Ratings */}
                <div className="flex items-center gap-1.5">
                  <span className="flex text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-current" />
                  </span>
                  <span className="text-xs font-bold font-mono text-neutral-800 dark:text-neutral-200">
                    {quickViewProduct.averageRating.toFixed(1)} / 5.0
                  </span>
                  <span className="text-[10px] text-neutral-450 dark:text-neutral-500 font-mono">
                    ({quickViewProduct.reviewsCount} stories)
                  </span>
                </div>

                {/* Pricing */}
                <div className="pt-2">
                  {quickViewProduct.discount > 0 ? (
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-black text-neutral-950 dark:text-white font-mono">
                        ${(quickViewProduct.price * (1 - quickViewProduct.discount / 100)).toFixed(2)}
                      </span>
                      <span className="text-xs text-neutral-400 line-through font-mono">
                        ${quickViewProduct.price.toFixed(2)}
                      </span>
                    </div>
                  ) : (
                    <span className="text-2xl font-black text-neutral-950 dark:text-white font-mono">
                      ${quickViewProduct.price.toFixed(2)}
                    </span>
                  )}
                </div>

                {/* Micro description */}
                <p className="text-xs text-neutral-550 dark:text-neutral-400 leading-relaxed line-clamp-4 pt-1 font-light">
                  {quickViewProduct.description}
                </p>
              </div>

              {/* Actions CTAs */}
              <div className="space-y-3 pt-2">
                <div className="flex gap-2.5">
                  <button
                    onClick={() => handleQuickViewAddCart(quickViewProduct)}
                    disabled={quickViewProduct.stock <= 0}
                    className="flex-1 py-3 bg-amber-600 hover:bg-amber-700 disabled:bg-neutral-200 text-white font-bold text-xs rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center gap-1.5"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Add to Basket
                  </button>

                  <button
                    onClick={() => handleQuickViewWishlist(quickViewProduct)}
                    className={`p-3 rounded-xl border flex items-center justify-center active:scale-95 transition-all ${
                      wishlist.some(item => item.productId === quickViewProduct.id)
                        ? 'border-rose-100 bg-rose-50 text-rose-500 dark:border-rose-900/40 dark:bg-rose-950/20'
                        : 'border-neutral-200 dark:border-neutral-800 text-neutral-400 hover:text-rose-500'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${wishlist.some(item => item.productId === quickViewProduct.id) ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <button
                  onClick={() => {
                    handleNavigate('product-details', { productId: quickViewProduct.id });
                    setQuickViewProduct(null);
                  }}
                  className="w-full py-2.5 bg-neutral-50 hover:bg-neutral-100 dark:bg-neutral-850 dark:hover:bg-neutral-800 border border-neutral-100 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 text-[10px] font-bold rounded-xl flex items-center justify-center gap-1 transition-all"
                >
                  <Info className="w-3.5 h-3.5" />
                  View Full Artisan Story Page &rarr;
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartWishlistProvider>
        <AppContent />
      </CartWishlistProvider>
    </AuthProvider>
  );
}

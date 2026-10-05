import { useState, useEffect } from 'react';
import { Product, UserProfile } from '../types';
import { useCartWishlist } from '../context/CartWishlistContext';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase/config';
import { doc, getDoc, collection, getDocs, query, where } from 'firebase/firestore';
import { ArrowLeft, Star, ShoppingBag, Heart, ShieldAlert, BadgeCheck, Truck, Scale, Sparkles } from 'lucide-react';
import ReviewSection from '../components/ReviewSection';
import ProductCard from '../components/ProductCard';

interface ProductDetailsViewProps {
  productId: string;
  products: Product[];
  onNavigate: (view: string, extra?: any) => void;
  onQuickView: (product: Product) => void;
}

export default function ProductDetailsView({
  productId,
  products,
  onNavigate,
  onQuickView
}: ProductDetailsViewProps) {
  const { addToCart, addToWishlist, wishlist } = useCartWishlist();
  const { addToast } = useAuth();
  
  const [product, setProduct] = useState<Product | null>(null);
  const [sellerProfile, setSellerProfile] = useState<UserProfile | null>(null);
  const [activeImage, setActiveImage] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [reviewsVersion, setReviewsVersion] = useState(0);

  // Load product details
  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const docRef = doc(db, 'products', productId);
        const snapshot = await getDoc(docRef);
        if (snapshot.exists()) {
          const prodData = { id: snapshot.id, ...snapshot.data() } as Product;
          setProduct(prodData);
          if (prodData.images && prodData.images.length > 0) {
            setActiveImage(prodData.images[0]);
          }

          // Fetch Seller Profile details
          const sellerRef = doc(db, 'users', prodData.sellerId);
          const sellerSnap = await getDoc(sellerRef);
          if (sellerSnap.exists()) {
            setSellerProfile(sellerSnap.data() as UserProfile);
          }
        } else {
          // Fallback from memory array
          const memoryProd = products.find((p) => p.id === productId);
          if (memoryProd) {
            setProduct(memoryProd);
            if (memoryProd.images && memoryProd.images.length > 0) {
              setActiveImage(memoryProd.images[0]);
            }
          }
        }
      } catch (error) {
        console.error("Error fetching product details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId, products]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-20 space-y-12 animate-pulse" id="product-details-loading">
        <div className="h-6 w-24 bg-neutral-100 dark:bg-neutral-850 rounded-md" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="aspect-square bg-neutral-100 dark:bg-neutral-850 rounded-[32px]" />
          <div className="space-y-6">
            <div className="h-10 bg-neutral-150 dark:bg-neutral-800 rounded-xl w-3/4" />
            <div className="h-4 bg-neutral-100 dark:bg-neutral-850 rounded-md w-1/4" />
            <div className="h-24 bg-neutral-100 dark:bg-neutral-850 rounded-2xl" />
            <div className="h-12 bg-neutral-150 dark:bg-neutral-800 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-24 text-center space-y-4" id="product-details-error">
        <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold text-neutral-800 dark:text-neutral-200">Product not found</h2>
        <p className="text-xs text-neutral-500">The handmade item you are looking for does not exist or has been removed.</p>
        <button
          onClick={() => onNavigate('products')}
          className="mt-4 px-5 py-2.5 bg-neutral-950 dark:bg-white dark:text-neutral-950 text-white text-xs font-bold rounded-xl"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  const finalPrice = product.discount > 0 ? product.price * (1 - product.discount / 100) : product.price;
  const isWishlisted = wishlist.some((item) => item.productId === product.id);

  const handleAddToCart = () => {
    addToCart(product, 1);
  };

  const handleBuyNow = () => {
    addToCart(product, 1);
    onNavigate('cart');
  };

  const handleWishlistToggle = () => {
    addToWishlist(product);
  };

  // Get up to 3 related products (same category, exclude current)
  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id && p.status === 'approved')
    .slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-16" id="product-details-view">
      {/* Breadcrumb back */}
      <div>
        <button
          onClick={() => onNavigate('products')}
          className="flex items-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 transition-colors font-mono uppercase tracking-widest"
          id="product-details-back-btn"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to crafts
        </button>
      </div>

      {/* Main Grid: Images & Metadata */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Gallery Column */}
        <div className="space-y-4" id="product-details-gallery">
          {/* Main Display Image */}
          <div className="aspect-square rounded-[32px] overflow-hidden border border-neutral-100 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-950 relative">
            <img
              src={activeImage}
              alt={product.title}
              className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
              referrerPolicy="no-referrer"
            />
            {product.discount > 0 && (
              <span className="absolute top-6 left-6 bg-amber-600 text-white text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-widest shadow-sm">
                {product.discount}% OFF
              </span>
            )}
          </div>

          {/* Thumbnails list */}
          {product.images && product.images.length > 1 && (
            <div className="flex gap-4 overflow-x-auto pb-1" id="product-gallery-thumbnails">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(img)}
                  className={`w-20 aspect-square rounded-2xl overflow-hidden bg-neutral-50 dark:bg-neutral-950 border-2 transition-all ${
                    activeImage === img
                      ? 'border-amber-600 scale-95'
                      : 'border-neutral-100 dark:border-neutral-900 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info Column */}
        <div className="space-y-8" id="product-details-info">
          {/* Category, Ratings & In stock */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 text-[10px] font-bold uppercase tracking-wider font-mono">
                {product.category}
              </span>
              
              {product.stock > 0 ? (
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold font-mono uppercase tracking-wider flex items-center gap-1">
                  <BadgeCheck className="w-4 h-4" />
                  In Stock ({product.stock} units)
                </span>
              ) : (
                <span className="text-[11px] text-rose-500 font-bold font-mono uppercase tracking-wider">
                  Sold Out
                </span>
              )}

              {product.customization && (
                <span className="text-[11px] text-amber-600 dark:text-amber-500 font-bold font-mono uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  Customizable
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-5xl font-normal italic font-display text-neutral-900 dark:text-white leading-tight">
              {product.title}
            </h1>

            {/* Ratings Summary */}
            <div className="flex items-center gap-2">
              <div className="flex text-amber-500">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.floor(product.averageRating)
                        ? 'fill-current'
                        : 'text-neutral-200 dark:text-neutral-800'
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200 font-mono">
                {product.averageRating.toFixed(1)} / 5.0
              </span>
              <span className="text-neutral-300 dark:text-neutral-750 font-sans">|</span>
              <span className="text-xs text-neutral-500 dark:text-neutral-400 hover:underline cursor-pointer">
                {product.reviewsCount} customer stories
              </span>
            </div>
          </div>

          {/* Pricing */}
          <div className="p-6 bg-neutral-50 dark:bg-neutral-900/40 border border-neutral-100 dark:border-neutral-900 rounded-[28px] space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 dark:text-neutral-500 font-mono block">
              Investment Price
            </span>
            <div className="flex items-baseline gap-3">
              {product.discount > 0 ? (
                <>
                  <span className="text-3xl font-black text-neutral-900 dark:text-white font-mono">
                    ${finalPrice.toFixed(2)}
                  </span>
                  <span className="text-sm text-neutral-400 line-through font-mono">
                    ${product.price.toFixed(2)}
                  </span>
                  <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold">
                    You save ${(product.price - finalPrice).toFixed(2)} ({product.discount}%)
                  </span>
                </>
              ) : (
                <span className="text-3xl font-black text-neutral-900 dark:text-white font-mono">
                  ${product.price.toFixed(2)}
                </span>
              )}
            </div>
            <p className="text-[11px] text-neutral-450 dark:text-neutral-500 leading-relaxed font-sans pt-1">
              Federal taxes and shipping calculated at checkout. Backed by the Craftify 100% Artisan Authenticity guarantee.
            </p>
          </div>

          {/* Core Description */}
          <div className="space-y-3 font-sans">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-450 dark:text-neutral-500 font-mono">
              The Story & Description
            </h3>
            <p className="text-sm text-neutral-650 dark:text-neutral-350 leading-relaxed font-light whitespace-pre-wrap">
              {product.description}
            </p>
          </div>

          {/* Product Specifications Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-b border-neutral-100 dark:border-neutral-900 py-6">
            {[
              { icon: <Truck className="w-4 h-4 text-neutral-400" />, label: 'Delivery Estimate', val: product.estimatedDelivery },
              { icon: <Scale className="w-4 h-4 text-neutral-400" />, label: 'Dimensions', val: product.dimensions || 'Unique sizing' },
              { icon: <Sparkles className="w-4 h-4 text-neutral-400" />, label: 'Materials', val: product.materials?.join(', ') || 'Natural organic fibers' },
              { icon: <BadgeCheck className="w-4 h-4 text-neutral-400" />, label: 'Custom Initialing', val: product.customization ? 'Available upon request' : 'Standard design' }
            ].map((spec, i) => (
              <div key={i} className="flex gap-2.5 items-start">
                <div className="mt-0.5">{spec.icon}</div>
                <div>
                  <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider block font-mono">{spec.label}</span>
                  <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-200">{spec.val}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Action buttons (Buy Now, Add Cart, Add Wishlist) */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={handleBuyNow}
              disabled={product.stock <= 0}
              className="flex-1 px-6 py-4 bg-amber-600 hover:bg-amber-700 disabled:bg-neutral-200 dark:disabled:bg-neutral-800 disabled:text-neutral-450 dark:disabled:text-neutral-550 text-white font-bold text-sm rounded-2xl shadow-lg hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
              id="details-buy-now-btn"
            >
              <ShoppingBag className="w-4 h-4" />
              Buy Now
            </button>
            <button
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
              className="flex-1 px-6 py-4 bg-neutral-950 dark:bg-white dark:text-neutral-950 hover:opacity-90 disabled:bg-neutral-250 disabled:text-neutral-400 text-white font-bold text-sm rounded-2xl border border-neutral-200 dark:border-neutral-800 flex items-center justify-center gap-2 active:scale-95 transition-all"
              id="details-add-cart-btn"
            >
              Add to Basket
            </button>
            <button
              onClick={handleWishlistToggle}
              className={`p-4 rounded-2xl border text-neutral-500 hover:text-rose-500 transition-all active:scale-95 ${
                isWishlisted 
                  ? 'bg-rose-50 border-rose-100 text-rose-500 dark:bg-rose-950/20 dark:border-rose-900/50' 
                  : 'bg-white border-neutral-200 dark:bg-neutral-950 dark:border-neutral-800'
              }`}
              title="Add to Wishlist"
              id="details-wishlist-toggle"
            >
              <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Seller / Artisan card section */}
          {sellerProfile && (
            <div className="p-6 border border-neutral-100 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-900/20 rounded-[32px] flex flex-col sm:flex-row items-center sm:items-start gap-5">
              <img
                src={sellerProfile.profilePic || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80'}
                alt={sellerProfile.fullName}
                className="w-16 h-16 rounded-2xl object-cover border border-neutral-100 dark:border-neutral-800 shadow-sm"
              />
              <div className="flex-1 text-center sm:text-left space-y-1.5">
                <span className="text-[9px] font-bold uppercase tracking-widest text-amber-600 dark:text-amber-500 font-mono">Meet the Artisan Maker</span>
                <h4 className="text-sm font-bold text-neutral-900 dark:text-white">
                  {sellerProfile.fullName}
                </h4>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed font-sans font-light">
                  {sellerProfile.bio || 'Professional craft artisan dedicated to traditional designs and local materials.'}
                </p>
                <button
                  onClick={() => onNavigate('products', { filterSellerName: sellerProfile.fullName })}
                  className="text-xs font-bold text-amber-600 dark:text-amber-500 hover:underline pt-1.5 block mx-auto sm:mx-0 font-mono"
                >
                  Browse all crafts by {sellerProfile.fullName.split(' ')[0]} &rarr;
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Products Grid */}
      {relatedProducts.length > 0 && (
        <section className="pt-12 border-t border-neutral-100 dark:border-neutral-900 space-y-8" id="related-products-section">
          <div>
            <h2 className="text-xl font-bold text-neutral-900 dark:text-white font-sans">
              More from the {product.category} Collection
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-450 mt-1">
              Explore similar authentic handmade items from our trusted artisan partners.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {relatedProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onViewDetails={(pid) => onNavigate('product-details', { productId: pid })}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        </section>
      )}

      {/* Review Section */}
      <ReviewSection
        productId={product.id}
        onReviewAdded={() => setReviewsVersion((v) => v + 1)}
      />
    </div>
  );
}

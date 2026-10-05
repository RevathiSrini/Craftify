import React, { useState } from 'react';
import { Product } from '../types';
import { useCartWishlist } from '../context/CartWishlistContext';
import { useAuth } from '../context/AuthContext';
import { Heart, Star, ShoppingCart, Eye } from 'lucide-react';
import { motion } from 'motion/react';

interface ProductCardProps {
  key?: any;
  product: Product;
  onViewDetails: (productId: string) => void;
  onQuickView: (product: Product) => void;
}

export default function ProductCard({ product, onViewDetails, onQuickView }: ProductCardProps) {
  const { addToCart, addToWishlist, wishlist, removeFromWishlist } = useCartWishlist();
  const { user } = useAuth();
  const [hovered, setHovered] = useState(false);

  const finalPrice = product.discount > 0 ? product.price * (1 - product.discount / 100) : product.price;
  const isWishlisted = wishlist.some((item) => item.productId === product.id);

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isWishlisted) {
      const wishItem = wishlist.find((item) => item.productId === product.id);
      if (wishItem) removeFromWishlist(wishItem.id);
    } else {
      addToWishlist(product);
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product, 1);
  };

  return (
    <motion.div
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group relative bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-900 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
      id={`product-card-${product.id}`}
    >
      {/* Image Gallery Container */}
      <div 
        onClick={() => onViewDetails(product.id)}
        className="relative aspect-square overflow-hidden bg-neutral-50 dark:bg-neutral-950 cursor-pointer"
      >
        <img
          src={hovered && product.images[1] ? product.images[1] : product.images[0]}
          alt={product.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-105"
        />

        {/* Hover overlay with Quick View option */}
        <div className="absolute inset-0 bg-black/10 dark:bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(product);
            }}
            className="p-3 bg-white/90 dark:bg-neutral-900/90 text-neutral-800 dark:text-neutral-100 rounded-full shadow-lg hover:bg-white hover:scale-110 active:scale-95 transition-all duration-200"
            title="Quick View"
            id={`quick-view-btn-${product.id}`}
          >
            <Eye className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Discount Badge */}
        {product.discount > 0 && (
          <span className="absolute top-4 left-4 bg-amber-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm font-sans">
            {product.discount}% OFF
          </span>
        )}

        {/* Wishlist Button */}
        <button
          onClick={handleWishlistClick}
          className="absolute top-4 right-4 p-2.5 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md rounded-full text-neutral-500 hover:text-rose-500 shadow-sm transition-all duration-200"
          aria-label="Add to Wishlist"
          id={`wishlist-btn-${product.id}`}
        >
          <Heart 
            className={`w-4 h-4 transition-all duration-200 ${
              isWishlisted ? 'fill-rose-500 text-rose-500 scale-110' : 'text-neutral-500 dark:text-neutral-400'
            }`} 
          />
        </button>

        {/* Stock status indicator */}
        {product.stock <= 0 && (
          <div className="absolute inset-0 bg-white/60 dark:bg-neutral-950/60 flex items-center justify-center">
            <span className="px-4 py-2 bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 text-xs font-bold uppercase tracking-widest rounded-full shadow-md font-mono">
              Sold Out
            </span>
          </div>
        )}
      </div>

      {/* Product Information */}
      <div className="p-5 flex flex-col flex-1" id={`product-info-${product.id}`}>
        {/* Category & Seller */}
        <div className="flex justify-between items-center text-[10px] font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-widest font-mono">
          <span>{product.category}</span>
          <span className="hover:text-amber-600 dark:hover:text-amber-500 cursor-pointer">by {product.sellerName}</span>
        </div>

        {/* Title */}
        <h3 
          onClick={() => onViewDetails(product.id)}
          className="text-base font-medium italic font-display text-neutral-800 dark:text-neutral-100 hover:text-amber-600 dark:hover:text-amber-500 transition-colors mt-2 cursor-pointer leading-snug line-clamp-2 flex-1"
        >
          {product.title}
        </h3>

        {/* Rating and Reviews */}
        <div className="flex items-center gap-1.5 mt-2.5">
          <div className="flex text-amber-500">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`w-3 h-3 ${
                  i < Math.floor(product.averageRating)
                    ? 'fill-current'
                    : 'text-neutral-200 dark:text-neutral-800'
                }`}
              />
            ))}
          </div>
          <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400 font-mono">
            {product.averageRating.toFixed(1)} ({product.reviewsCount})
          </span>
        </div>

        {/* Pricing and Action Button */}
        <div className="flex justify-between items-center mt-4 pt-3 border-t border-neutral-50 dark:border-neutral-850/50">
          <div className="flex flex-col">
            {product.discount > 0 ? (
              <div className="flex items-baseline gap-2">
                <span className="text-base font-bold text-neutral-900 dark:text-white font-mono">
                  ${finalPrice.toFixed(2)}
                </span>
                <span className="text-xs text-neutral-450 dark:text-neutral-500 line-through font-mono">
                  ${product.price.toFixed(2)}
                </span>
              </div>
            ) : (
              <span className="text-base font-bold text-neutral-900 dark:text-white font-mono">
                ${product.price.toFixed(2)}
              </span>
            )}
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5 font-mono">
              {product.estimatedDelivery} delivery
            </span>
          </div>

          {/* Add to Cart Button */}
          <button
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
            className="flex items-center gap-1.5 px-4 py-2 bg-neutral-950 hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-100 disabled:bg-neutral-200 dark:disabled:bg-neutral-800 disabled:text-neutral-400 dark:disabled:text-neutral-500 text-white text-xs font-bold rounded-xl shadow-md transition-all duration-250 active:scale-95"
            title="Add to Cart"
            id={`add-to-cart-btn-${product.id}`}
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            Add
          </button>
        </div>
      </div>
    </motion.div>
  );
}

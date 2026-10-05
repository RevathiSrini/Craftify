import React, { useState } from 'react';
import { useCartWishlist } from '../context/CartWishlistContext';
import { useAuth } from '../context/AuthContext';
import { Trash2, Heart, ShoppingBag, ArrowRight, ShieldCheck, Percent } from 'lucide-react';

interface CartViewProps {
  onNavigate: (view: string) => void;
}

export default function CartView({ onNavigate }: CartViewProps) {
  const { user, addToast } = useAuth();
  const { 
    cart, 
    removeFromCart, 
    updateCartQuantity, 
    moveToWishlist, 
    cartSubtotal, 
    cartShipping, 
    cartTaxes, 
    cartTotal 
  } = useCartWishlist();

  const [couponCode, setCouponCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState('');

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCoupon = couponCode.trim().toUpperCase();
    if (cleanCoupon === 'HANDMADE10') {
      setDiscountPercent(10);
      setAppliedCoupon('HANDMADE10');
      addToast("Coupon Applied", "10% discount has been applied to your order!", "success");
    } else if (cleanCoupon === 'ARTISAN20') {
      setDiscountPercent(20);
      setAppliedCoupon('ARTISAN20');
      addToast("Coupon Applied", "20% discount has been applied to your order!", "success");
    } else {
      addToast("Invalid Coupon", "This coupon code is not active or invalid.", "error");
    }
    setCouponCode('');
  };

  const calculatedDiscount = cartSubtotal * (discountPercent / 100);
  const finalCartTotal = Math.max(0, cartSubtotal - calculatedDiscount + cartShipping + cartTaxes);

  const handleCheckoutClick = () => {
    if (!user) {
      addToast("Account Required", "Please log in or register to complete your handmade purchase.", "info");
      onNavigate('login');
      return;
    }
    onNavigate('checkout');
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-20 text-center space-y-6" id="cart-view-empty">
        <div className="w-20 h-20 bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-500 rounded-full flex items-center justify-center mx-auto shadow-sm">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-xl font-bold text-neutral-800 dark:text-neutral-200 font-sans">
            Your Basket is Empty
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-450 max-w-sm mx-auto leading-relaxed">
            Support organic global craftsmanship by exploring our curated artisan catalog and adding some items.
          </p>
        </div>
        <button
          onClick={() => onNavigate('products')}
          className="px-6 py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-md transition-all"
          id="cart-empty-explore-btn"
        >
          Browse Unique Crafts
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8" id="cart-view">
      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-white font-sans">
        Your Shopping Basket
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart items list table */}
        <div className="lg:col-span-2 space-y-4" id="cart-items-column">
          {cart.map((item) => (
            <div
              key={item.id}
              className="p-5 border border-neutral-100 dark:border-neutral-900 bg-white dark:bg-neutral-900 rounded-3xl shadow-sm flex flex-col sm:flex-row items-center sm:items-start gap-4 transition-all"
              id={`cart-item-row-${item.id}`}
            >
              <img
                src={item.image}
                alt={item.title}
                className="w-24 aspect-square rounded-2xl object-cover border border-neutral-50 dark:border-neutral-850 bg-neutral-50"
                referrerPolicy="no-referrer"
              />
              
              <div className="flex-1 text-center sm:text-left space-y-2">
                <div>
                  <h3 className="text-sm font-semibold text-neutral-800 dark:text-neutral-100 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-[10px] font-mono text-neutral-400 mt-0.5">
                    Artisan ID: {item.sellerId}
                  </p>
                </div>

                {/* Pricing / quantity and actions */}
                <div className="flex flex-wrap items-center justify-center sm:justify-between gap-4 pt-2">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                      className="w-7 h-7 bg-neutral-50 hover:bg-neutral-100 dark:bg-neutral-850 dark:hover:bg-neutral-800 border border-neutral-150 dark:border-neutral-800 rounded-lg font-bold text-xs flex items-center justify-center text-neutral-600 dark:text-neutral-300"
                    >
                      -
                    </button>
                    <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200 font-mono">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                      className="w-7 h-7 bg-neutral-50 hover:bg-neutral-100 dark:bg-neutral-850 dark:hover:bg-neutral-800 border border-neutral-150 dark:border-neutral-800 rounded-lg font-bold text-xs flex items-center justify-center text-neutral-600 dark:text-neutral-300"
                    >
                      +
                    </button>
                  </div>

                  <div className="flex items-center gap-4">
                    {/* Move to wishlist */}
                    <button
                      onClick={() => moveToWishlist(item)}
                      className="text-[11px] font-semibold text-neutral-400 hover:text-rose-500 flex items-center gap-1 font-sans transition-colors"
                      id={`cart-item-wishlist-btn-${item.id}`}
                    >
                      <Heart className="w-3.5 h-3.5" />
                      Save to Wishlist
                    </button>
                    
                    {/* Delete item */}
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-[11px] font-semibold text-neutral-450 hover:text-rose-500 flex items-center gap-1 font-sans transition-colors"
                      id={`cart-item-delete-btn-${item.id}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>

              {/* Price calculation block */}
              <div className="text-right sm:self-center">
                <span className="text-sm font-bold text-neutral-900 dark:text-white font-mono block">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
                <span className="text-[10px] text-neutral-400 font-mono block mt-0.5">
                  ${item.price.toFixed(2)} each
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary Sidebar Column */}
        <div className="space-y-6" id="cart-summary-column">
          <div className="p-6 border border-neutral-100 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-900/40 rounded-[32px] space-y-6">
            <h3 className="text-base font-bold text-neutral-900 dark:text-white font-sans">
              Summary Details
            </h3>

            {/* Calculations lines */}
            <div className="space-y-3 border-b border-neutral-150 dark:border-neutral-850 pb-4">
              <div className="flex justify-between text-xs text-neutral-550 dark:text-neutral-400 font-sans">
                <span>Items Subtotal</span>
                <span className="font-semibold font-mono text-neutral-800 dark:text-neutral-100">
                  ${cartSubtotal.toFixed(2)}
                </span>
              </div>
              
              {discountPercent > 0 && (
                <div className="flex justify-between text-xs text-emerald-600 dark:text-emerald-400 font-sans">
                  <span>Coupon Discount ({appliedCoupon})</span>
                  <span className="font-semibold font-mono">
                    -${calculatedDiscount.toFixed(2)}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-xs text-neutral-550 dark:text-neutral-400 font-sans">
                <span>Standard Shipping</span>
                <span className="font-semibold font-mono text-neutral-800 dark:text-neutral-100">
                  {cartShipping === 0 ? 'FREE' : `$${cartShipping.toFixed(2)}`}
                </span>
              </div>

              <div className="flex justify-between text-xs text-neutral-550 dark:text-neutral-400 font-sans">
                <span>Sales Taxes (8%)</span>
                <span className="font-semibold font-mono text-neutral-800 dark:text-neutral-100">
                  ${cartTaxes.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Total */}
            <div className="flex justify-between items-center font-sans">
              <span className="text-sm font-bold text-neutral-950 dark:text-white">Order Total</span>
              <span className="text-xl font-black text-neutral-950 dark:text-white font-mono">
                ${finalCartTotal.toFixed(2)}
              </span>
            </div>

            {/* Coupon Code input form */}
            <form onSubmit={handleApplyCoupon} className="flex gap-2" id="coupon-form">
              <input
                type="text"
                placeholder="PROMO CODE"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                className="flex-1 bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-800 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 font-mono"
                id="coupon-input"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-neutral-950 dark:bg-white dark:text-neutral-950 text-white text-xs font-bold rounded-xl shadow-sm flex items-center gap-1"
                id="coupon-apply-btn"
              >
                <Percent className="w-3.5 h-3.5" />
                Apply
              </button>
            </form>

            {/* Hint for promo code */}
            {!appliedCoupon && (
              <p className="text-[10px] text-neutral-450 dark:text-neutral-500 leading-relaxed font-sans">
                Try using code <span className="font-bold text-amber-600 font-mono">HANDMADE10</span> or <span className="font-bold text-amber-600 font-mono">ARTISAN20</span> for a custom workspace discount!
              </p>
            )}

            {/* Checkout Action CTA */}
            <button
              onClick={handleCheckoutClick}
              className="w-full py-3.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95"
              id="checkout-cta-btn"
            >
              Proceed to Shipping
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Secure transaction box */}
          <div className="p-4 border border-emerald-100 dark:border-emerald-950/40 bg-emerald-50/40 dark:bg-emerald-950/10 rounded-2xl flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-emerald-800 dark:text-emerald-300">Artisan Escrow Protection</h4>
              <p className="text-[10px] text-emerald-700 dark:text-emerald-400 leading-relaxed mt-0.5">
                Your payment is held securely in escrow and is only released to the artisan workshop once you confirm delivery and product satisfaction.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

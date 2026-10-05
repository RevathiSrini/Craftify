import React, { useState } from 'react';
import { useCartWishlist } from '../context/CartWishlistContext';
import { useAuth } from '../context/AuthContext';
import { collection, addDoc, doc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../firebase/config';
import { CreditCard, Truck, ArrowLeft, CheckCircle, ShieldCheck, RefreshCw } from 'lucide-react';
import { Order } from '../types';

interface CheckoutViewProps {
  onNavigate: (view: string, extra?: any) => void;
}

export default function CheckoutView({ onNavigate }: CheckoutViewProps) {
  const { user, addToast } = useAuth();
  const { cart, cartSubtotal, cartShipping, cartTaxes, cartTotal, clearCart } = useCartWishlist();

  // Inputs State
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [deliveryInstructions, setDeliveryInstructions] = useState('');
  
  // Fake Payment details
  const [cardNumber, setCardNumber] = useState('4111 2222 3333 4444');
  const [expiry, setExpiry] = useState('12/28');
  const [cvv, setCvv] = useState('123');

  // Logic states
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState('');

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!address.trim()) {
      addToast("Required Field", "Please supply a valid shipping address.", "error");
      return;
    }
    if (!phone.trim()) {
      addToast("Required Field", "Please supply a contact phone number.", "error");
      return;
    }

    setProcessing(true);
    try {
      // Simulate credit card processing latency
      await new Promise((resolve) => setTimeout(resolve, 2500));

      const orderId = 'ord_' + Math.random().toString(36).substring(2, 9);
      
      // Create Firestore Order object
      const newOrder: Omit<Order, 'id'> = {
        buyerId: user.uid,
        buyerName: user.fullName,
        items: cart,
        subtotal: cartSubtotal,
        shipping: cartShipping,
        taxes: cartTaxes,
        discount: 0, // Simplified discount for final order save
        total: cartTotal,
        shippingAddress: address,
        contactPhone: phone,
        deliveryInstructions: deliveryInstructions || undefined,
        status: 'pending',
        createdAt: new Date().toISOString(),
        sellerId: cart[0]?.sellerId || 'unknown' // Map primary seller for simplicity
      };

      // Write Order to Firestore
      const docRef = await addDoc(collection(db, 'orders'), newOrder);
      setPlacedOrderId(docRef.id);

      // Decrement inventory/stock for purchased items in Firestore
      for (const item of cart) {
        try {
          const productRef = doc(db, 'products', item.productId);
          await updateDoc(productRef, {
            stock: increment(-item.quantity)
          });
        } catch (err) {
          console.error("Could not decrement stock for product:", item.productId, err);
        }
      }

      // Add a notification for the user
      await addDoc(collection(db, 'notifications'), {
        userId: user.uid,
        title: "Order Placed Successfully",
        message: `Your payment was processed. Order reference: ${docRef.id}. Elena & artisans are packing!`,
        read: false,
        type: 'order',
        createdAt: new Date().toISOString()
      });

      // Clear the cart
      await clearCart();
      setSuccess(true);
      addToast("Order Complete!", "Successfully processed payment for handmade goods.", "success");
    } catch (error: any) {
      addToast("Transaction Failed", error.message || "Failed to process payment.", "error");
    } finally {
      setProcessing(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-xl mx-auto px-6 py-20 text-center space-y-8" id="checkout-success">
        <div className="w-20 h-20 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-sm animate-bounce">
          <CheckCircle className="w-12 h-12" />
        </div>
        <div className="space-y-3">
          <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-white font-sans leading-tight">
            Order Processed Successfully!
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 font-sans max-w-sm mx-auto leading-relaxed">
            Thank you for supporting artisan creators! Your order has been registered, and a notification was sent. The master crafters are now preparing your hand-packed box.
          </p>
          <div className="bg-neutral-50 dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-850 p-4 rounded-2xl inline-block mt-4 font-mono text-xs text-neutral-600 dark:text-neutral-300">
            Order Reference: <span className="font-bold text-amber-600">{placedOrderId}</span>
          </div>
        </div>

        <div className="flex justify-center gap-4 pt-4">
          <button
            onClick={() => onNavigate('buyer-dashboard', { tab: 'orders' })}
            className="px-6 py-3 bg-neutral-950 hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 text-white text-xs font-bold rounded-xl shadow-md transition-all"
            id="checkout-success-orders-btn"
          >
            Track Order Status
          </button>
          <button
            onClick={() => onNavigate('products')}
            className="px-6 py-3 border border-neutral-200 dark:border-neutral-850 text-xs font-bold rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-900"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8" id="checkout-view">
      <div>
        <button
          onClick={() => onNavigate('cart')}
          className="flex items-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-neutral-800 transition-colors font-mono uppercase tracking-widest"
          id="checkout-back-btn"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Basket
        </button>
      </div>

      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-white font-sans">
        Shipping & Payment Details
      </h1>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="checkout-form">
        {/* Left Column: Coordinates details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Shipping Coordinates box */}
          <div className="p-6 border border-neutral-100 dark:border-neutral-900 bg-white dark:bg-neutral-900 rounded-[32px] shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-neutral-900 dark:text-white font-mono uppercase tracking-wider flex items-center gap-2">
              <Truck className="w-4.5 h-4.5 text-neutral-450" />
              1. Delivery Coordinates
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono">Recipient Name</label>
                <input
                  type="text"
                  required
                  placeholder="Full recipient name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-2.5 px-3 text-xs focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono">Contact Phone</label>
                <input
                  type="tel"
                  required
                  placeholder="+1 (555) 000-0000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-2.5 px-3 text-xs focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono">Full Physical Address</label>
              <textarea
                required
                rows={3}
                placeholder="123 Artisan Valley, Portland, OR 97201"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl p-3 text-xs focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono">Delivery Instructions (Optional)</label>
              <input
                type="text"
                placeholder="Leave on porch, ring doorbell, etc."
                value={deliveryInstructions}
                onChange={(e) => setDeliveryInstructions(e.target.value)}
                className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-2.5 px-3 text-xs focus:outline-none"
              />
            </div>
          </div>

          {/* Payment Card Box */}
          <div className="p-6 border border-neutral-100 dark:border-neutral-900 bg-white dark:bg-neutral-900 rounded-[32px] shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-neutral-900 dark:text-white font-mono uppercase tracking-wider flex items-center gap-2">
              <CreditCard className="w-4.5 h-4.5 text-neutral-450" />
              2. Secured Payment Processor
            </h3>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono">Credit Card Number</label>
              <input
                type="text"
                required
                placeholder="xxxx xxxx xxxx xxxx"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-2.5 px-3 text-xs focus:outline-none font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono">Expiration Date</label>
                <input
                  type="text"
                  required
                  placeholder="MM/YY"
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-2.5 px-3 text-xs focus:outline-none font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono">Security CVV Code</label>
                <input
                  type="password"
                  required
                  maxLength={4}
                  placeholder="xxx"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-2.5 px-3 text-xs focus:outline-none font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Order Confirmation details */}
        <div className="space-y-6" id="checkout-order-review-column">
          <div className="p-6 border border-neutral-100 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-900/40 rounded-[32px] space-y-6">
            <h3 className="text-base font-bold text-neutral-900 dark:text-white font-sans">Order Summary</h3>

            {/* Micro items summary list */}
            <div className="space-y-3 max-h-40 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={item.id} className="flex gap-3 justify-between items-center text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-amber-600 font-mono">{item.quantity}x</span>
                    <span className="text-neutral-700 dark:text-neutral-300 truncate max-w-[140px]">{item.title}</span>
                  </div>
                  <span className="font-bold font-mono text-neutral-900 dark:text-white">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            {/* Math lines */}
            <div className="space-y-2 border-t border-b border-neutral-150 dark:border-neutral-850 py-4 text-xs space-y-2.5">
              <div className="flex justify-between text-neutral-500">
                <span>Subtotal</span>
                <span className="font-semibold font-mono text-neutral-800 dark:text-neutral-100">${cartSubtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-neutral-500">
                <span>Shipping</span>
                <span className="font-semibold font-mono text-neutral-800 dark:text-neutral-100">{cartShipping === 0 ? 'FREE' : `$${cartShipping.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between text-neutral-500">
                <span>Taxes</span>
                <span className="font-semibold font-mono text-neutral-800 dark:text-neutral-100">${cartTaxes.toFixed(2)}</span>
              </div>
            </div>

            {/* Total */}
            <div className="flex justify-between items-center font-sans">
              <span className="text-sm font-bold text-neutral-950 dark:text-white">Amount Charged</span>
              <span className="text-xl font-black text-neutral-950 dark:text-white font-mono">${cartTotal.toFixed(2)}</span>
            </div>

            {/* Pay Button */}
            <button
              type="submit"
              disabled={processing}
              className="w-full py-4 bg-amber-600 hover:bg-amber-700 disabled:bg-neutral-250 dark:disabled:bg-neutral-800 text-white font-bold text-sm rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-95"
              id="checkout-payment-btn"
            >
              {processing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Securing Connection...
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4.5 h-4.5" />
                  Confirm & Pay ${cartTotal.toFixed(2)}
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

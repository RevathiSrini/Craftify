import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCartWishlist } from '../context/CartWishlistContext';
import { db } from '../firebase/config';
import { collection, query, where, getDocs, updateDoc, doc, deleteDoc, arrayUnion } from 'firebase/firestore';
import { 
  ShoppingBag, 
  Heart, 
  Settings as SettingsIcon, 
  Trash2, 
  BadgeAlert, 
  ArrowRight, 
  CheckCircle, 
  Clock, 
  ShieldAlert,
  Loader2,
  Download
} from 'lucide-react';
import { Order } from '../types';

interface BuyerDashboardViewProps {
  initialTab?: string;
  onNavigate: (view: string, extra?: any) => void;
}

export default function BuyerDashboardView({ initialTab = 'orders', onNavigate }: BuyerDashboardViewProps) {
  const { user, updateProfileDetails, deleteUserAccount, addToast } = useAuth();
  const { wishlist, removeFromWishlist, moveToCart } = useCartWishlist();
  
  const [activeTab, setActiveTab] = useState<string>(initialTab);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  // Settings form states
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [profilePic, setProfilePic] = useState(user?.profilePic || '');
  const [submittingSettings, setSubmittingSettings] = useState(false);

  // Delete account safety state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');

  // Sync tab with props
  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Load orders from Firestore
  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) return;
      setOrdersLoading(true);
      try {
        const ordersCol = collection(db, 'orders');
        const q = query(ordersCol, where('buyerId', '==', user.uid));
        const snapshot = await getDocs(q);
        const fetchedOrders: Order[] = [];
        snapshot.forEach((docSnap) => {
          fetchedOrders.push({ id: docSnap.id, ...docSnap.data() } as Order);
        });
        
        // Sort orders by date descending
        fetchedOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setOrders(fetchedOrders);
      } catch (error) {
        console.error("Error loading orders:", error);
      } finally {
        setOrdersLoading(false);
      }
    };

    fetchOrders();
  }, [user]);

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingSettings(true);
    try {
      await updateProfileDetails({
        fullName,
        phone,
        address,
        bio,
        profilePic
      });
    } catch (error: any) {
      // already toasted
    } finally {
      setSubmittingSettings(false);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    const orderRef = doc(db, 'orders', orderId);
    try {
      await updateDoc(orderRef, { status: 'cancelled' });
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: 'cancelled' } : o))
      );
      addToast("Order Cancelled", "The order was cancelled and refunds initiated.", "success");
    } catch (error) {
      addToast("Error", "Could not cancel order.", "error");
    }
  };

  const handleDownloadInvoice = (order: Order) => {
    // Generate simple simulated text invoice
    const content = `
========================================
CRAFTIFY HANDMADE INVOICE
========================================
Order ID: ${order.id}
Date: ${new Date(order.createdAt).toLocaleString()}
Buyer Name: ${order.buyerName}
Shipping Address: ${order.shippingAddress}

ITEMS PURCHASED:
${order.items.map((it) => `- ${it.title} (x${it.quantity}) @ $${it.price.toFixed(2)}`).join('\n')}

----------------------------------------
Subtotal: $${order.subtotal.toFixed(2)}
Shipping: $${order.shipping.toFixed(2)}
Taxes (8%): $${order.taxes.toFixed(2)}
========================================
TOTAL PAID: $${order.total.toFixed(2)}
========================================
Thank you for supporting independent artisans!
    `;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `craftify_invoice_${order.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    addToast("Invoice Downloaded", "Invoice plain text file saved to device.", "success");
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deletePassword) {
      addToast("Security Verification", "You must supply your password to verify ownership.", "error");
      return;
    }
    try {
      await deleteUserAccount(deletePassword);
    } catch (err) {
      // already toasted
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6" id="buyer-dashboard">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left Sidebar Menu */}
        <aside className="w-full lg:w-64 flex flex-col gap-1.5" id="buyer-sidebar">
          {/* Mini header profile card */}
          <div className="p-5 border border-neutral-100 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-900/40 rounded-3xl mb-4 space-y-3">
            <img
              src={user?.profilePic || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
              alt={user?.fullName}
              className="w-12 h-12 rounded-2xl object-cover border border-neutral-100 dark:border-neutral-800"
            />
            <div>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white truncate">{user?.fullName}</h3>
              <p className="text-[10px] text-neutral-450 dark:text-neutral-500 font-mono tracking-wider truncate uppercase mt-0.5">{user?.role} Profile</p>
            </div>
          </div>

          {[
            { id: 'orders', label: 'My Orders', icon: <ShoppingBag className="w-4 h-4" /> },
            { id: 'wishlist', label: 'My Wishlist', icon: <Heart className="w-4 h-4" /> },
            { id: 'settings', label: 'Profile Settings', icon: <SettingsIcon className="w-4 h-4" /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl text-xs font-semibold text-left transition-all ${
                activeTab === tab.id
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-600/10'
                  : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-900'
              }`}
              id={`buyer-tab-${tab.id}`}
            >
              {tab.icon}
              {tab.label}
              {tab.id === 'wishlist' && wishlist.length > 0 && (
                <span className={`ml-auto text-[9px] px-1.5 py-0.5 font-bold rounded-full ${activeTab === 'wishlist' ? 'bg-white text-amber-600' : 'bg-rose-100 text-rose-600'}`}>
                  {wishlist.length}
                </span>
              )}
            </button>
          ))}
        </aside>

        {/* Right Tab Content area */}
        <main className="flex-1" id="buyer-content-area">
          {/* ORDERS TAB */}
          {activeTab === 'orders' && (
            <div className="space-y-6" id="buyer-orders-tab">
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-neutral-900 dark:text-white font-sans">Purchases & Orders</h2>
                <p className="text-xs text-neutral-450 dark:text-neutral-500 font-sans">Review your order history, track live shipments, and access custom invoices.</p>
              </div>

              {ordersLoading ? (
                <div className="flex justify-center items-center py-20">
                  <Loader2 className="w-8 h-8 text-amber-600 animate-spin" />
                </div>
              ) : orders.length === 0 ? (
                <div className="text-center py-16 bg-neutral-50 dark:bg-neutral-900/40 rounded-3xl border border-dashed border-neutral-200 dark:border-neutral-850">
                  <ShoppingBag className="w-8 h-8 text-neutral-300 mx-auto mb-3" />
                  <h4 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">No purchases found</h4>
                  <p className="text-xs text-neutral-500 dark:text-neutral-450 mt-1 max-w-xs mx-auto">You haven't bought any unique handmade creations yet.</p>
                  <button
                    onClick={() => onNavigate('products')}
                    className="mt-5 px-5 py-2.5 bg-amber-600 text-white text-xs font-bold rounded-xl"
                  >
                    Browse Handmade Products
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="border border-neutral-100 dark:border-neutral-900 bg-white dark:bg-neutral-900 rounded-3xl overflow-hidden shadow-sm"
                      id={`buyer-order-card-${order.id}`}
                    >
                      {/* Card Header stats */}
                      <div className="p-5 bg-neutral-50 dark:bg-neutral-950/60 border-b border-neutral-100 dark:border-neutral-900 flex flex-wrap justify-between items-center gap-4">
                        <div className="flex flex-wrap gap-x-6 gap-y-1.5 text-xs">
                          <div>
                            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider font-mono block">Order Reference</span>
                            <span className="font-bold text-neutral-800 dark:text-neutral-200 font-mono">{order.id}</span>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider font-mono block">Placed On</span>
                            <span className="font-semibold text-neutral-700 dark:text-neutral-350">{new Date(order.createdAt).toLocaleDateString()}</span>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider font-mono block">Total Investment</span>
                            <span className="font-bold text-neutral-800 dark:text-neutral-200 font-mono">${order.total.toFixed(2)}</span>
                          </div>
                        </div>

                        {/* Status block */}
                        <div className="flex items-center gap-3">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold font-mono uppercase tracking-wider ${
                            order.status === 'delivered' ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400' :
                            order.status === 'cancelled' ? 'bg-rose-50 dark:bg-rose-950/20 text-rose-500' :
                            'bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400'
                          }`}>
                            {order.status === 'delivered' && <CheckCircle className="w-3 h-3" />}
                            {order.status === 'pending' && <Clock className="w-3 h-3 animate-pulse" />}
                            {order.status}
                          </span>

                          <button
                            onClick={() => handleDownloadInvoice(order)}
                            className="p-2 text-neutral-450 hover:text-amber-600 dark:hover:text-amber-400 rounded-lg hover:bg-white dark:hover:bg-neutral-850 shadow-sm border border-neutral-150 dark:border-neutral-800 transition-all"
                            title="Download Invoice File"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Items loop */}
                      <div className="p-5 divide-y divide-neutral-50 dark:divide-neutral-850">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="py-4 flex gap-4 items-center justify-between">
                            <div className="flex gap-4 items-center">
                              <img
                                src={item.image}
                                alt={item.title}
                                className="w-12 h-12 rounded-xl object-cover"
                                referrerPolicy="no-referrer"
                              />
                              <div>
                                <h4 className="text-xs font-bold text-neutral-800 dark:text-neutral-200 leading-snug line-clamp-1">{item.title}</h4>
                                <p className="text-[10px] text-neutral-450 font-mono mt-0.5">Quantity: {item.quantity} x ${item.price.toFixed(2)}</p>
                              </div>
                            </div>

                            <button
                              onClick={() => onNavigate('product-details', { productId: item.productId })}
                              className="text-[10px] font-bold text-amber-600 hover:underline font-mono"
                            >
                              Details & Review &rarr;
                            </button>
                          </div>
                        ))}
                      </div>

                      {/* Footer cancellation */}
                      {order.status === 'pending' && (
                        <div className="px-5 py-3.5 bg-neutral-50 dark:bg-neutral-950 border-t border-neutral-100 dark:border-neutral-900 flex justify-end">
                          <button
                            onClick={() => handleCancelOrder(order.id)}
                            className="px-3.5 py-1.5 border border-rose-200 hover:bg-rose-50 dark:border-rose-950/20 dark:hover:bg-rose-950/10 rounded-xl text-[10px] font-bold text-rose-600 transition-all"
                          >
                            Cancel Shipment
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* WISHLIST TAB */}
          {activeTab === 'wishlist' && (
            <div className="space-y-6" id="buyer-wishlist-tab">
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-neutral-900 dark:text-white font-sans">Saved Creations</h2>
                <p className="text-xs text-neutral-450 dark:text-neutral-500 font-sans">Access products you saved, and transfer them directly to your shopping basket with a single click.</p>
              </div>

              {wishlist.length === 0 ? (
                <div className="text-center py-16 bg-neutral-50 dark:bg-neutral-900/40 rounded-3xl border border-dashed border-neutral-200 dark:border-neutral-850">
                  <Heart className="w-8 h-8 text-neutral-300 mx-auto mb-3" />
                  <h4 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">Your wishlist is empty</h4>
                  <p className="text-xs text-neutral-500 dark:text-neutral-450 mt-1">Discover serialized works packed with heritage.</p>
                  <button
                    onClick={() => onNavigate('products')}
                    className="mt-5 px-5 py-2.5 bg-amber-600 text-white text-xs font-bold rounded-xl animate-pulse"
                  >
                    Explore Handmades
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="wishlist-grid">
                  {wishlist.map((item) => (
                    <div
                      key={item.id}
                      className="border border-neutral-100 dark:border-neutral-900 bg-white dark:bg-neutral-900 rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between"
                      id={`wishlist-card-${item.id}`}
                    >
                      <div className="aspect-square bg-neutral-50 dark:bg-neutral-950 overflow-hidden relative">
                        <img src={item.image} alt={item.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        <button
                          onClick={() => removeFromWishlist(item.id)}
                          className="absolute top-3 right-3 p-2 bg-white/80 dark:bg-neutral-900/80 rounded-full text-rose-500 shadow-sm"
                          id={`wishlist-card-delete-${item.id}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="p-4 flex flex-col flex-1 gap-3 justify-between">
                        <h4 className="text-xs font-bold text-neutral-800 dark:text-neutral-250 leading-snug line-clamp-2">{item.title}</h4>
                        
                        <div className="flex items-center justify-between border-t border-neutral-50 dark:border-neutral-850/50 pt-3">
                          <span className="text-xs font-bold font-mono text-neutral-900 dark:text-white">${item.price.toFixed(2)}</span>
                          
                          <button
                            onClick={() => moveToCart(item)}
                            className="px-3.5 py-1.5 bg-neutral-950 hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 text-[10px] font-bold rounded-lg flex items-center gap-1 shadow-sm transition-all active:scale-95"
                          >
                            Move to Basket
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SETTINGS TAB */}
          {activeTab === 'settings' && (
            <div className="space-y-8" id="buyer-settings-tab">
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-neutral-900 dark:text-white font-sans">Profile Coordinates</h2>
                <p className="text-xs text-neutral-450 dark:text-neutral-500 font-sans">Manage your personal delivery coordinates, billing bio, and profile credentials securely.</p>
              </div>

              {/* Profile Details Edit Form */}
              <form onSubmit={handleUpdateSettings} className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-900 p-6 rounded-3xl shadow-sm space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono">Full Name</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-2.5 px-3 text-xs text-neutral-800 dark:text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono">Phone Number</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-2.5 px-3 text-xs text-neutral-800 dark:text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono">Profile Image URL</label>
                  <input
                    type="url"
                    value={profilePic}
                    onChange={(e) => setProfilePic(e.target.value)}
                    className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-2.5 px-3 text-xs text-neutral-800 dark:text-white focus:outline-none font-mono"
                    placeholder="Provide a photo link"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono">Biography / About</label>
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl p-3 text-xs text-neutral-800 dark:text-white focus:outline-none"
                    placeholder="Short description about yourself..."
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono">Default Shipping Address</label>
                  <textarea
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl p-3 text-xs text-neutral-800 dark:text-white focus:outline-none"
                    placeholder="Default shipping address for rapid checkout..."
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={submittingSettings}
                    className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-md transition-all disabled:opacity-50"
                  >
                    {submittingSettings ? 'Saving...' : 'Update Settings'}
                  </button>
                </div>
              </form>

              {/* Extreme Safety: Account Deletion */}
              <div className="p-6 bg-rose-50/40 dark:bg-rose-950/10 border border-rose-100 dark:border-rose-950/40 rounded-3xl space-y-4">
                <div className="flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 text-rose-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <h3 className="text-sm font-bold text-rose-800 dark:text-rose-450">Danger Zone: Delete Account</h3>
                    <p className="text-xs text-rose-600 dark:text-rose-400/80 leading-relaxed mt-0.5">
                      Closing your account will permanently wipe your profile, active listings, order receipts, and wishlist registries. This cannot be undone.
                    </p>
                  </div>
                </div>

                {!showDeleteConfirm ? (
                  <button
                    onClick={() => setShowDeleteConfirm(true)}
                    className="px-4 py-2 border border-rose-200 hover:bg-rose-50 dark:border-rose-950/20 text-xs font-bold text-rose-600 rounded-xl transition-all"
                  >
                    Delete My Craftify Account
                  </button>
                ) : (
                  <form onSubmit={handleDeleteAccount} className="space-y-3 pt-2">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-rose-600 uppercase tracking-widest font-mono block">Confirm Password to Reauthenticate</label>
                      <input
                        type="password"
                        required
                        value={deletePassword}
                        onChange={(e) => setDeletePassword(e.target.value)}
                        placeholder="Your account password"
                        className="max-w-sm w-full bg-white dark:bg-neutral-950 border border-rose-200 dark:border-rose-950/50 rounded-xl py-2 px-3 text-xs focus:outline-none text-rose-700 focus:ring-1 focus:ring-rose-500"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="px-4 py-2 bg-rose-600 hover:bg-rose-750 text-white text-xs font-bold rounded-xl shadow-sm"
                      >
                        Confirm Permanent Erasure
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowDeleteConfirm(false);
                          setDeletePassword('');
                        }}
                        className="px-4 py-2 border border-neutral-200 text-xs font-semibold rounded-xl"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

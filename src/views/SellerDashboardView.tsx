import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase/config';
import { collection, query, where, getDocs, addDoc, updateDoc, deleteDoc, doc, getDoc } from 'firebase/firestore';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { 
  Plus, Edit, Trash2, ShoppingBag, DollarSign, Store, Star, Clock, 
  Upload, Tag, ListFilter, ArrowRight, Check, X, Eye, Loader2 
} from 'lucide-react';
import { Product, Order, Category, UserProfile } from '../types';

interface SellerDashboardViewProps {
  onNavigate: (view: string, extra?: any) => void;
  categories: Category[];
}

export default function SellerDashboardView({ onNavigate, categories }: SellerDashboardViewProps) {
  const { user, addToast } = useAuth();
  const [activeTab, setActiveTab] = useState<'analytics' | 'products' | 'orders'>('analytics');
  
  // Loading & data states
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  // Product Modals
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form states for Product
  const [pTitle, setPTitle] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pPrice, setPPrice] = useState(0);
  const [pDiscount, setPDiscount] = useState(0);
  const [pStock, setPStock] = useState(1);
  const [pCategory, setPCategory] = useState(categories[0]?.name || 'Ceramic Artistry');
  const [pMaterials, setPMaterials] = useState('');
  const [pColors, setPColors] = useState('');
  const [pDimensions, setPDimensions] = useState('');
  const [pEstimated, setPEstimated] = useState('3-5 business days');
  const [pImages, setPImages] = useState('');
  const [pTags, setPTags] = useState('');
  const [pCustom, setPCustom] = useState(true);
  const [submittingProduct, setSubmittingProduct] = useState(false);

  // Fetch products and orders
  const fetchData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // 1. Fetch products owned by this seller
      const productsCol = collection(db, 'products');
      const productsQ = query(productsCol, where('sellerId', '==', user.uid));
      const productsSnap = await getDocs(productsQ);
      const fetchedProds: Product[] = [];
      productsSnap.forEach((docSnap) => {
        fetchedProds.push({ id: docSnap.id, ...docSnap.data() } as Product);
      });
      setProducts(fetchedProds);

      // 2. Fetch all orders (we check client-side if the order has any items from this seller)
      const ordersCol = collection(db, 'orders');
      const ordersSnap = await getDocs(ordersCol);
      const fetchedOrders: Order[] = [];
      ordersSnap.forEach((docSnap) => {
        const orderData = docSnap.data() as Order;
        // Verify if any cartItem matches sellerId
        if (orderData.items.some((item) => item.sellerId === user.uid)) {
          fetchedOrders.push({ id: docSnap.id, ...orderData } as Order);
        }
      });
      
      fetchedOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setOrders(fetchedOrders);
    } catch (error) {
      console.error("Error fetching seller dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  // Calculations for KPIs
  const totalRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, order) => {
      // sum up ONLY items from this seller
      const sellerItemsTotal = order.items
        .filter((it) => it.sellerId === user?.uid)
        .reduce((s, item) => s + item.price * item.quantity, 0);
      return sum + sellerItemsTotal;
    }, 0);

  const pendingOrdersCount = orders.filter((o) => o.status === 'pending' || o.status === 'processing').length;
  const completedOrdersCount = orders.filter((o) => o.status === 'delivered').length;
  const activeListingsCount = products.filter((p) => p.status === 'approved').length;

  const averageRating = products.length > 0 
    ? products.reduce((sum, p) => sum + p.averageRating, 0) / products.length 
    : 5.0;

  // Prepare recharts analytical series
  const salesHistory = [
    { date: 'June 01', sales: 4, revenue: 140 },
    { date: 'June 10', sales: 7, revenue: 290 },
    { date: 'June 20', sales: 12, revenue: 580 },
    { date: 'June 30', sales: 15, revenue: 790 },
    { date: 'July 10', sales: products.length + 3, revenue: totalRevenue > 0 ? totalRevenue : 350 }
  ];

  const handleOpenProductModal = (productToEdit?: Product) => {
    if (productToEdit) {
      setEditingProduct(productToEdit);
      setPTitle(productToEdit.title);
      setPDesc(productToEdit.description);
      setPPrice(productToEdit.price);
      setPDiscount(productToEdit.discount);
      setPStock(productToEdit.stock);
      setPCategory(productToEdit.category);
      setPMaterials(productToEdit.materials?.join(', ') || '');
      setPColors(productToEdit.colors?.join(', ') || '');
      setPDimensions(productToEdit.dimensions || '');
      setPEstimated(productToEdit.estimatedDelivery || '3-5 business days');
      setPImages(productToEdit.images?.join('\n') || '');
      setPTags(productToEdit.tags?.join(', ') || '');
      setPCustom(productToEdit.customization || false);
    } else {
      setEditingProduct(null);
      setPTitle('');
      setPDesc('');
      setPPrice(25);
      setPDiscount(0);
      setPStock(10);
      setPCategory(categories[0]?.name || 'Ceramic Artistry');
      setPMaterials('');
      setPColors('');
      setPDimensions('');
      setPEstimated('3-5 business days');
      setPImages('');
      setPTags('');
      setPCustom(true);
    }
    setShowProductModal(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!pTitle.trim() || !pDesc.trim() || !pImages.trim()) {
      addToast("Required Fields", "Please supply product title, description, and at least one image URL.", "error");
      return;
    }

    setSubmittingProduct(true);
    const splitImages = pImages.split('\n').map((url) => url.trim()).filter((url) => url !== '');
    const splitMaterials = pMaterials.split(',').map((m) => m.trim()).filter((m) => m !== '');
    const splitColors = pColors.split(',').map((c) => c.trim()).filter((c) => c !== '');
    const splitTags = pTags.split(',').map((t) => t.trim()).filter((t) => t !== '');

    const newProductData = {
      title: pTitle,
      description: pDesc,
      price: Number(pPrice),
      discount: Number(pDiscount),
      stock: Number(pStock),
      category: pCategory,
      materials: splitMaterials,
      colors: splitColors,
      dimensions: pDimensions,
      estimatedDelivery: pEstimated,
      images: splitImages,
      tags: splitTags,
      customization: pCustom,
      sellerId: user.uid,
      sellerName: user.fullName,
      status: 'pending' as const, // Always goes to pending for moderation approval!
      averageRating: editingProduct ? editingProduct.averageRating : 5.0,
      reviewsCount: editingProduct ? editingProduct.reviewsCount : 0,
      createdAt: editingProduct ? editingProduct.createdAt : new Date().toISOString()
    };

    try {
      if (editingProduct) {
        const productRef = doc(db, 'products', editingProduct.id);
        await updateDoc(productRef, newProductData);
        addToast("Product Saved", `"${pTitle}" details were updated and submitted for admin review.`, "success");
      } else {
        const docRef = await addDoc(collection(db, 'products'), newProductData);
        
        // Notify admin about pending product
        await addDoc(collection(db, 'notifications'), {
          userId: 'admin_user', // Target platform administration
          title: "New Craft Pending Approval",
          message: `${user.fullName} listed "${pTitle}". Check moderation queue.`,
          read: false,
          type: 'moderation',
          createdAt: new Date().toISOString()
        });
      }

      setShowProductModal(false);
      fetchData();
    } catch (error) {
      addToast("Error Saving Product", "Could not synchronize listing details with database.", "error");
    } finally {
      setSubmittingProduct(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (confirm("Are you sure you want to permanently delete this listing?")) {
      try {
        await deleteDoc(doc(db, 'products', productId));
        addToast("Listing Deleted", "Handmade product has been removed.", "info");
        setProducts((prev) => prev.filter((p) => p.id !== productId));
      } catch (error) {
        addToast("Error", "Could not delete product.", "error");
      }
    }
  };

  const handleDispatchOrder = async (orderId: string, currentStatus: string) => {
    let nextStatus: 'processing' | 'shipped' | 'delivered' = 'processing';
    if (currentStatus === 'pending') nextStatus = 'processing';
    else if (currentStatus === 'processing') nextStatus = 'shipped';
    else if (currentStatus === 'shipped') nextStatus = 'delivered';

    try {
      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, { status: nextStatus });
      
      // Update local state
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
      );

      // Notify buyer about shipment update
      const orderDoc = orders.find(o => o.id === orderId);
      if (orderDoc) {
        await addDoc(collection(db, 'notifications'), {
          userId: orderDoc.buyerId,
          title: `Shipment Update: ${nextStatus.toUpperCase()}`,
          message: `Your handmade package has transitioned to: ${nextStatus}. Thanks to ${user?.fullName}!`,
          read: false,
          type: 'order',
          createdAt: new Date().toISOString()
        });
      }

      addToast("Order Dispatched", `Shipment updated to ${nextStatus.toUpperCase()}.`, "success");
    } catch (error) {
      addToast("Error", "Could not dispatch shipment.", "error");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-32" id="seller-loading">
        <Loader2 className="w-10 h-10 text-amber-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8" id="seller-dashboard">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-white font-sans flex items-center gap-2">
            <Store className="w-8 h-8 text-amber-600 dark:text-amber-500" />
            Artisan Creative Center
          </h1>
          <p className="text-xs text-neutral-500 dark:text-neutral-450 mt-1">
            Manage your creative storefront, monitor direct revenues, and arrange delivery boxes.
          </p>
        </div>

        <button
          onClick={() => handleOpenProductModal()}
          className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-sm flex items-center gap-1.5 hover:scale-[1.02] transition-all"
          id="add-new-listing-btn"
        >
          <Plus className="w-4.5 h-4.5" />
          List New Craft
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-neutral-100 dark:border-neutral-900">
        {[
          { id: 'analytics', label: 'Bento Analytics' },
          { id: 'products', label: 'My Storefront Listings' },
          { id: 'orders', label: 'Incoming Handpacks' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-5 py-3 text-xs font-bold transition-all border-b-2 -mb-px ${
              activeTab === tab.id
                ? 'border-amber-600 text-amber-600 dark:text-amber-500 font-bold'
                : 'border-transparent text-neutral-500 hover:text-neutral-750'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 1. ANALYTICS TAB */}
      {activeTab === 'analytics' && (
        <div className="space-y-8 animate-fadeIn" id="seller-analytics-tab">
          {/* Bento Grid KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* KPI 1 */}
            <div className="p-6 bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-900 rounded-3xl shadow-sm flex items-center gap-5">
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-2xl">
                <DollarSign className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono block">Direct Revenue</span>
                <span className="text-xl font-bold text-neutral-900 dark:text-white font-mono">${totalRevenue.toFixed(2)}</span>
              </div>
            </div>

            {/* KPI 2 */}
            <div className="p-6 bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-900 rounded-3xl shadow-sm flex items-center gap-5">
              <div className="p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 rounded-2xl">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono block">Pending Shipments</span>
                <span className="text-xl font-bold text-neutral-900 dark:text-white font-mono">{pendingOrdersCount} boxes</span>
              </div>
            </div>

            {/* KPI 3 */}
            <div className="p-6 bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-900 rounded-3xl shadow-sm flex items-center gap-5">
              <div className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-500 rounded-2xl">
                <Store className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono block">Live Listings</span>
                <span className="text-xl font-bold text-neutral-900 dark:text-white font-mono">{activeListingsCount} crafts</span>
              </div>
            </div>

            {/* KPI 4 */}
            <div className="p-6 bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-900 rounded-3xl shadow-sm flex items-center gap-5">
              <div className="p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-500 rounded-2xl">
                <Star className="w-6 h-6 fill-current" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono block">Platform Rating</span>
                <span className="text-xl font-bold text-neutral-900 dark:text-white font-mono">{averageRating.toFixed(1)} / 5.0</span>
              </div>
            </div>
          </div>

          {/* Revenue Chart Area */}
          <div className="p-6 bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-900 rounded-[32px] shadow-sm">
            <h3 className="text-sm font-bold text-neutral-800 dark:text-neutral-200 uppercase tracking-widest font-mono mb-6">
              Studio Revenue Trend
            </h3>
            <div className="h-80 w-full" id="revenue-chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesHistory} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#d97706" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#d97706" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" className="dark:stroke-neutral-800" />
                  <XAxis dataKey="date" stroke="#9ca3af" fontSize={10} fontStyle="italic" />
                  <YAxis stroke="#9ca3af" fontSize={10} />
                  <Tooltip />
                  <Area type="monotone" dataKey="revenue" stroke="#d97706" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRevenue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* 2. PRODUCTS LISTINGS TAB */}
      {activeTab === 'products' && (
        <div className="space-y-6 animate-fadeIn" id="seller-products-tab">
          {products.length === 0 ? (
            <div className="text-center py-16 bg-neutral-50 dark:bg-neutral-900/40 rounded-3xl border border-dashed border-neutral-200 dark:border-neutral-850">
              <Store className="w-8 h-8 text-neutral-300 mx-auto mb-3" />
              <h4 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">No products listed</h4>
              <p className="text-xs text-neutral-500 dark:text-neutral-450 mt-1">Get started by uploading details about your first artisan design!</p>
              <button
                onClick={() => handleOpenProductModal()}
                className="mt-5 px-5 py-2.5 bg-amber-600 text-white text-xs font-bold rounded-xl"
              >
                Create Listing
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="seller-inventory-grid">
              {products.map((prod) => (
                <div
                  key={prod.id}
                  className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-900 rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between"
                  id={`seller-product-item-${prod.id}`}
                >
                  <div className="aspect-video bg-neutral-50 dark:bg-neutral-950 overflow-hidden relative">
                    <img src={prod.images[0]} alt={prod.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    
                    {/* Status badge */}
                    <span className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest font-mono shadow-sm ${
                      prod.status === 'approved' ? 'bg-emerald-600 text-white' :
                      prod.status === 'rejected' ? 'bg-rose-500 text-white' :
                      'bg-amber-500 text-white'
                    }`}>
                      {prod.status}
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider font-mono">{prod.category}</span>
                      <h4 className="text-sm font-bold text-neutral-800 dark:text-neutral-150 leading-snug line-clamp-2">{prod.title}</h4>
                      <p className="text-xs font-bold text-neutral-900 dark:text-white font-mono">${prod.price.toFixed(2)}</p>
                    </div>

                    <div className="flex items-center justify-between border-t border-neutral-50 dark:border-neutral-850/50 pt-3 text-xs">
                      <span className="text-[11px] font-semibold text-neutral-450 font-mono">Stock: {prod.stock} left</span>
                      
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleOpenProductModal(prod)}
                          className="p-1.5 hover:text-amber-600 dark:hover:text-amber-400"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(prod.id)}
                          className="p-1.5 hover:text-rose-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. INCOMING ORDERS TAB */}
      {activeTab === 'orders' && (
        <div className="space-y-6 animate-fadeIn" id="seller-orders-tab">
          {orders.length === 0 ? (
            <div className="text-center py-16 bg-neutral-50 dark:bg-neutral-900/40 rounded-3xl border border-dashed border-neutral-200 dark:border-neutral-850">
              <ShoppingBag className="w-8 h-8 text-neutral-300 mx-auto mb-3" />
              <h4 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">No incoming orders yet</h4>
              <p className="text-xs text-neutral-500 dark:text-neutral-450 mt-1">Once buyers purchase your creations, they will appear here for packing.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((order) => {
                const myItems = order.items.filter((it) => it.sellerId === user?.uid);
                const isCancellable = order.status === 'cancelled';
                
                return (
                  <div
                    key={order.id}
                    className="border border-neutral-100 dark:border-neutral-900 bg-white dark:bg-neutral-900 rounded-3xl overflow-hidden shadow-sm"
                    id={`seller-order-card-${order.id}`}
                  >
                    <div className="p-5 bg-neutral-50 dark:bg-neutral-950/60 border-b border-neutral-100 dark:border-neutral-900 flex justify-between items-center flex-wrap gap-4 text-xs">
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono block">Order Reference</span>
                        <span className="font-bold text-neutral-800 dark:text-white font-mono">{order.id}</span>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono block">Recipient Address</span>
                        <span className="font-semibold text-neutral-600 dark:text-neutral-300 line-clamp-1 max-w-sm">{order.shippingAddress}</span>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold font-mono uppercase tracking-widest ${
                          order.status === 'delivered' ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600' :
                          order.status === 'cancelled' ? 'bg-rose-50 text-rose-500' :
                          'bg-amber-50 text-amber-600'
                        }`}>
                          {order.status}
                        </span>

                        {!isCancellable && order.status !== 'delivered' && (
                          <button
                            onClick={() => handleDispatchOrder(order.id, order.status)}
                            className="px-4 py-1.5 bg-neutral-950 hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 text-[10px] font-bold rounded-xl flex items-center gap-1 shadow-sm active:scale-95 transition-all"
                          >
                            <Check className="w-3.5 h-3.5" />
                            {order.status === 'pending' ? 'Dispatch Box' : order.status === 'processing' ? 'Mark Shipped' : 'Mark Delivered'}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="p-5 divide-y divide-neutral-50 dark:divide-neutral-850">
                      {myItems.map((item, idx) => (
                        <div key={idx} className="py-4 flex justify-between items-center gap-4 text-xs">
                          <div className="flex items-center gap-4">
                            <img src={item.image} alt={item.title} className="w-12 h-12 rounded-xl object-cover" />
                            <div>
                              <h4 className="font-bold text-neutral-800 dark:text-neutral-200 leading-snug line-clamp-1">{item.title}</h4>
                              <p className="text-[10px] text-neutral-400 font-mono mt-0.5">Quantity: {item.quantity} units</p>
                            </div>
                          </div>
                          
                          <span className="font-bold font-mono text-neutral-900 dark:text-white">${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* PRODUCT CREATION/EDIT MODAL */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto" id="product-creation-modal">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-850 rounded-[32px] w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 sm:p-8 space-y-6">
            <div className="flex justify-between items-center border-b border-neutral-150 dark:border-neutral-800 pb-4">
              <h3 className="text-base font-bold text-neutral-900 dark:text-white font-sans flex items-center gap-2">
                <Store className="w-5 h-5 text-amber-600" />
                {editingProduct ? 'Edit Handmade Listing' : 'List New Artisan Craft'}
              </h3>
              <button onClick={() => setShowProductModal(false)} className="p-1">
                <X className="w-5 h-5 text-neutral-400" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4" id="modal-product-form">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono block">Product Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Speckled Oatmeal Hand-Thrown Teacup"
                  value={pTitle}
                  onChange={(e) => setPTitle(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-2.5 px-3 text-xs focus:outline-none text-neutral-800 dark:text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono block">Detailed Story & Description</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Tell buyers the story behind this creation... where did you source the clay/timber? How long was it kiln-fired/handstitched? What does the texture feel like?"
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl p-3 text-xs focus:outline-none text-neutral-800 dark:text-white font-sans"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono block">Price ($ USD)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={pPrice}
                    onChange={(e) => setPPrice(Number(e.target.value))}
                    className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-2.5 px-3 text-xs focus:outline-none text-neutral-800 dark:text-white font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono block">Discount Percentage (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={99}
                    value={pDiscount}
                    onChange={(e) => setPDiscount(Number(e.target.value))}
                    className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-2.5 px-3 text-xs focus:outline-none text-neutral-800 dark:text-white font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono block">Inventory Stock Quantity</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={pStock}
                    onChange={(e) => setPStock(Number(e.target.value))}
                    className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-2.5 px-3 text-xs focus:outline-none text-neutral-800 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono block">Craft Category</label>
                  <select
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value)}
                    className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl p-2.5 text-xs text-neutral-850 dark:text-neutral-200 focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono block">Delivery Estimate</label>
                  <input
                    type="text"
                    required
                    value={pEstimated}
                    onChange={(e) => setPEstimated(e.target.value)}
                    className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-2.5 px-3 text-xs focus:outline-none text-neutral-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono block">Materials Used (Comma split)</label>
                  <input
                    type="text"
                    placeholder="e.g. Speckel clay, Lead-free glaze"
                    value={pMaterials}
                    onChange={(e) => setPMaterials(e.target.value)}
                    className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-2.5 px-3 text-xs focus:outline-none text-neutral-800 dark:text-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono block">Dimensions (Size info)</label>
                  <input
                    type="text"
                    placeholder="e.g. 3.2'' Diameter x 3.0'' Height"
                    value={pDimensions}
                    onChange={(e) => setPDimensions(e.target.value)}
                    className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-2.5 px-3 text-xs focus:outline-none text-neutral-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono block">Product Images URLs (One URL per line)</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Paste high-quality Unsplash or asset image links"
                  value={pImages}
                  onChange={(e) => setPImages(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl p-3 text-xs focus:outline-none text-neutral-800 dark:text-white font-mono"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono block">Search Tags (Comma split)</label>
                  <input
                    type="text"
                    placeholder="e.g. cup, ceramic, clay"
                    value={pTags}
                    onChange={(e) => setPTags(e.target.value)}
                    className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-2.5 px-3 text-xs focus:outline-none text-neutral-800 dark:text-white"
                  />
                </div>

                <div className="space-y-1.5 flex items-center justify-start gap-3 pt-6">
                  <input
                    type="checkbox"
                    id="custom-checkbox"
                    checked={pCustom}
                    onChange={(e) => setPCustom(e.target.checked)}
                    className="text-amber-600 focus:ring-amber-500 rounded border-neutral-300 w-4 h-4"
                  />
                  <label htmlFor="custom-checkbox" className="text-xs text-neutral-700 dark:text-neutral-300 cursor-pointer font-sans select-none">Supports Custom Engraving / Orders</label>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-neutral-150 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="px-5 py-2.5 border border-neutral-200 dark:border-neutral-800 text-xs font-semibold rounded-xl text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-850"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingProduct}
                  className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-md disabled:opacity-50"
                  id="save-product-modal-btn"
                >
                  {submittingProduct ? 'Saving...' : 'Submit Listing Details'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

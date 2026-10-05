import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase/config';
import { collection, getDocs, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { 
  ShieldAlert, CheckCircle, XCircle, Users, ShoppingBag, FolderCheck, 
  DollarSign, Loader2, Eye, Trash2, ArrowRight, RefreshCw 
} from 'lucide-react';
import { Product, Order, UserProfile } from '../types';

interface AdminDashboardViewProps {
  onNavigate: (view: string, extra?: any) => void;
  onQuickView: (product: Product) => void;
}

export default function AdminDashboardView({ onNavigate, onQuickView }: AdminDashboardViewProps) {
  const { user, addToast } = useAuth();
  const [activeTab, setActiveTab] = useState<'moderation' | 'users' | 'metrics'>('moderation');
  
  // Data states
  const [loading, setLoading] = useState(true);
  const [pendingProducts, setPendingProducts] = useState<Product[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      // 1. Fetch products
      const prodsCol = collection(db, 'products');
      const prodsSnap = await getDocs(prodsCol);
      const fetchedProds: Product[] = [];
      const fetchedPending: Product[] = [];
      prodsSnap.forEach((docSnap) => {
        const prod = { id: docSnap.id, ...docSnap.data() } as Product;
        fetchedProds.push(prod);
        if (prod.status === 'pending') {
          fetchedPending.push(prod);
        }
      });
      setAllProducts(fetchedProds);
      setPendingProducts(fetchedPending);

      // 2. Fetch users
      const usersCol = collection(db, 'users');
      const usersSnap = await getDocs(usersCol);
      const fetchedUsers: UserProfile[] = [];
      usersSnap.forEach((docSnap) => {
        fetchedUsers.push({ uid: docSnap.id, ...docSnap.data() } as UserProfile);
      });
      setUsers(fetchedUsers);

      // 3. Fetch orders
      const ordersCol = collection(db, 'orders');
      const ordersSnap = await getDocs(ordersCol);
      const fetchedOrders: Order[] = [];
      ordersSnap.forEach((docSnap) => {
        fetchedOrders.push({ id: docSnap.id, ...docSnap.data() } as Order);
      });
      setOrders(fetchedOrders);
    } catch (error) {
      console.error("Error loading admin data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleApproveProduct = async (productId: string, action: 'approved' | 'rejected') => {
    try {
      const prodRef = doc(db, 'products', productId);
      await updateDoc(prodRef, { status: action });
      
      // Update local states
      setPendingProducts((prev) => prev.filter((p) => p.id !== productId));
      setAllProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, status: action } : p))
      );

      addToast("Listing Moderated", `Product was successfully ${action}.`, "success");
    } catch (error) {
      addToast("Error", "Could not update product moderation status.", "error");
    }
  };

  const handleDeleteListing = async (productId: string) => {
    if (confirm("Are you sure you want to permanently delete this listing?")) {
      try {
        await deleteDoc(doc(db, 'products', productId));
        addToast("Listing Purged", "Listing removed from the platform.", "info");
        setAllProducts((prev) => prev.filter((p) => p.id !== productId));
        setPendingProducts((prev) => prev.filter((p) => p.id !== productId));
      } catch (error) {
        addToast("Error", "Could not delete product.", "error");
      }
    }
  };

  // Metrics Calculations
  const platformGMV = orders.reduce((sum, o) => sum + o.total, 0);
  const totalSellers = users.filter((u) => u.role === 'seller').length;
  const totalBuyers = users.filter((u) => u.role === 'buyer').length;

  // Chart data for platform volume
  const platformTrend = [
    { name: 'Jan', orders: 15, volume: 450 },
    { name: 'Feb', orders: 24, volume: 980 },
    { name: 'Mar', orders: 42, volume: 1650 },
    { name: 'Apr', orders: 68, volume: 3400 },
    { name: 'May', orders: 95, volume: 5600 },
    { name: 'Jun', orders: orders.length + 10, volume: platformGMV > 0 ? platformGMV : 2500 }
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center py-32" id="admin-loading">
        <Loader2 className="w-10 h-10 text-amber-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8" id="admin-dashboard">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-white font-sans flex items-center gap-2">
          <ShieldAlert className="w-8 h-8 text-amber-600" />
          Administrative Master Control
        </h1>
        <p className="text-xs text-neutral-500 dark:text-neutral-450 mt-1">
          Review pending submissions, manage platform users, and track macro growth aggregates.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-neutral-100 dark:border-neutral-900">
        {[
          { id: 'moderation', label: `Moderation Queue (${pendingProducts.length})` },
          { id: 'users', label: `User Directory (${users.length})` },
          { id: 'metrics', label: 'Platform Growth Metrics' }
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

      {/* 1. MODERATION TAB */}
      {activeTab === 'moderation' && (
        <div className="space-y-6 animate-fadeIn" id="admin-moderation-tab">
          {pendingProducts.length === 0 ? (
            <div className="text-center py-16 bg-neutral-50 dark:bg-neutral-900/40 rounded-3xl border border-dashed border-neutral-200 dark:border-neutral-850">
              <FolderCheck className="w-8 h-8 text-neutral-300 mx-auto mb-3" />
              <h4 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">Moderation queue cleared</h4>
              <p className="text-xs text-neutral-500 dark:text-neutral-450 mt-1">No products are currently awaiting review.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingProducts.map((prod) => (
                <div
                  key={prod.id}
                  className="p-5 bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-900 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-5 shadow-sm"
                  id={`admin-pending-row-${prod.id}`}
                >
                  <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left flex-1">
                    <img src={prod.images[0]} alt={prod.title} className="w-16 h-16 rounded-2xl object-cover border" />
                    <div className="space-y-1">
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-600 font-bold font-mono uppercase tracking-wider">{prod.category}</span>
                      <h4 className="text-sm font-bold text-neutral-800 dark:text-white leading-snug line-clamp-1">{prod.title}</h4>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 font-mono">
                        Artisan: <span className="font-bold">{prod.sellerName}</span> | Price: <span className="font-bold">${prod.price}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => onQuickView(prod)}
                      className="px-3.5 py-1.5 border border-neutral-200 dark:border-neutral-800 rounded-xl text-xs text-neutral-600 dark:text-neutral-350 hover:bg-neutral-50 dark:hover:bg-neutral-850 flex items-center gap-1.5"
                    >
                      <Eye className="w-4 h-4" />
                      Inspect
                    </button>
                    <button
                      onClick={() => handleApproveProduct(prod.id, 'approved')}
                      className="px-3.5 py-1.5 bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 hover:bg-emerald-700"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Approve
                    </button>
                    <button
                      onClick={() => handleApproveProduct(prod.id, 'rejected')}
                      className="px-3.5 py-1.5 bg-rose-500 text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 hover:bg-rose-600"
                    >
                      <XCircle className="w-4 h-4" />
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. USER DIRECTORY TAB */}
      {activeTab === 'users' && (
        <div className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-900 rounded-[32px] shadow-sm overflow-hidden animate-fadeIn" id="admin-users-tab">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-neutral-500 dark:text-neutral-400">
              <thead className="bg-neutral-50 dark:bg-neutral-950/60 uppercase text-[10px] tracking-wider text-neutral-400 border-b border-neutral-100 dark:border-neutral-900 font-mono font-bold">
                <tr>
                  <th className="py-4.5 px-6">User Profile</th>
                  <th className="py-4.5 px-6">System Role</th>
                  <th className="py-4.5 px-6">Phone Number</th>
                  <th className="py-4.5 px-6">Physical Address</th>
                  <th className="py-4.5 px-6">User UID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-850 font-sans">
                {users.map((usr) => (
                  <tr key={usr.uid} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-950/30">
                    <td className="py-4 px-6 flex items-center gap-3">
                      <img src={usr.profilePic || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80'} className="w-9 h-9 rounded-xl object-cover border" />
                      <div>
                        <h4 className="font-bold text-neutral-800 dark:text-white">{usr.fullName}</h4>
                        <span className="text-[10px] text-neutral-450 dark:text-neutral-500">{usr.email}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider font-mono ${
                        usr.role === 'admin' ? 'bg-amber-600 text-white' :
                        usr.role === 'seller' ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-600' :
                        'bg-neutral-100 text-neutral-600 dark:bg-neutral-850 dark:text-neutral-400'
                      }`}>
                        {usr.role}
                      </span>
                    </td>
                    <td className="py-4 px-6 font-mono font-semibold">{usr.phone || 'N/A'}</td>
                    <td className="py-4 px-6 truncate max-w-xs">{usr.address || 'No coordinates registered'}</td>
                    <td className="py-4 px-6 font-mono text-[10px] text-neutral-400">{usr.uid}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. GROWTH METRICS TAB */}
      {activeTab === 'metrics' && (
        <div className="space-y-8 animate-fadeIn" id="admin-metrics-tab">
          {/* Bento aggregate stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-900 rounded-3xl shadow-sm flex items-center gap-5">
              <div className="p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 rounded-2xl">
                <DollarSign className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono block">Platform GMV</span>
                <span className="text-xl font-bold text-neutral-900 dark:text-white font-mono">${platformGMV.toFixed(2)}</span>
              </div>
            </div>

            <div className="p-6 bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-900 rounded-3xl shadow-sm flex items-center gap-5">
              <div className="p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 rounded-2xl">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono block">Aggregate Purchases</span>
                <span className="text-xl font-bold text-neutral-900 dark:text-white font-mono">{orders.length} orders</span>
              </div>
            </div>

            <div className="p-6 bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-900 rounded-3xl shadow-sm flex items-center gap-5">
              <div className="p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-500 rounded-2xl">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono block">Artisans / Makers</span>
                <span className="text-xl font-bold text-neutral-900 dark:text-white font-mono">{totalSellers} sellers</span>
              </div>
            </div>

            <div className="p-6 bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-900 rounded-3xl shadow-sm flex items-center gap-5">
              <div className="p-3 bg-neutral-100 dark:bg-neutral-850 text-neutral-600 rounded-2xl">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono block">Sovereign Buyers</span>
                <span className="text-xl font-bold text-neutral-900 dark:text-white font-mono">{totalBuyers} buyers</span>
              </div>
            </div>
          </div>

          {/* Volume chart */}
          <div className="p-6 bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-900 rounded-[32px] shadow-sm">
            <h3 className="text-sm font-bold text-neutral-800 dark:text-neutral-200 uppercase tracking-widest font-mono mb-6">
              Total Platform Volume (GMV USD)
            </h3>
            <div className="h-80 w-full" id="admin-chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={platformTrend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorAdminVolume" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#d97706" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#d97706" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" className="dark:stroke-neutral-850" />
                  <XAxis dataKey="name" stroke="#9ca3af" fontSize={10} fontStyle="italic" />
                  <YAxis stroke="#9ca3af" fontSize={10} />
                  <Tooltip />
                  <Area type="monotone" dataKey="volume" stroke="#d97706" strokeWidth={2.5} fillOpacity={1} fill="url(#colorAdminVolume)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export type UserRole = 'buyer' | 'seller' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  role: UserRole;
  profilePic?: string;
  bio?: string;
  address?: string;
  status?: 'approved' | 'pending' | 'rejected'; // Primarily for sellers
  createdAt: string;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  discount: number; // e.g. 15 for 15% off
  stock: number;
  colors?: string[];
  sizes?: string[];
  materials?: string[];
  dimensions?: string;
  customization?: boolean;
  estimatedDelivery?: string;
  sellerId: string;
  sellerName: string;
  averageRating: number;
  reviewsCount: number;
  tags?: string[];
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  images: string[];
}

export interface Review {
  id: string;
  productId: string;
  buyerId: string;
  buyerName: string;
  rating: number;
  comment: string;
  image?: string;
  helpfulVotes: string[]; // List of user UIDs who found it helpful
  helpfulCount: number;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface Order {
  id: string;
  buyerId: string;
  buyerName: string;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  taxes: number;
  discount: number;
  total: number;
  shippingAddress: string;
  contactPhone: string;
  deliveryInstructions?: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: string;
  sellerId: string; // The seller for this order (simplified to single seller per order)
}

export interface Category {
  id: string;
  name: string;
  description: string;
  image: string;
  slug: string;
}

export interface CartItem {
  id: string;
  buyerId: string;
  productId: string;
  title: string;
  price: number;
  image: string;
  quantity: number;
  sellerId: string;
  addedAt: string;
}

export interface WishlistItem {
  id: string;
  buyerId: string;
  productId: string;
  title: string;
  price: number;
  image: string;
  addedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  type: string;
  createdAt: string;
}

export interface SellerAnalytics {
  totalProducts: number;
  pendingOrders: number;
  completedOrders: number;
  monthlyRevenue: number;
  reviewsCount: number;
  salesData: { date: string; sales: number; revenue: number }[];
}

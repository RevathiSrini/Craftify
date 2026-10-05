import React, { createContext, useContext, useState, useEffect } from 'react';
import { collection, query, where, getDocs, addDoc, updateDoc, deleteDoc, doc, writeBatch } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from './AuthContext';
import { CartItem, WishlistItem, Product } from '../types';

interface CartWishlistContextType {
  cart: CartItem[];
  wishlist: WishlistItem[];
  cartLoading: boolean;
  addToCart: (product: Product, quantity: number) => Promise<void>;
  removeFromCart: (cartItemId: string) => Promise<void>;
  updateCartQuantity: (cartItemId: string, quantity: number) => Promise<void>;
  addToWishlist: (product: Product) => Promise<void>;
  removeFromWishlist: (wishlistId: string) => Promise<void>;
  moveToCart: (wishlistItem: WishlistItem) => Promise<void>;
  moveToWishlist: (cartItem: CartItem) => Promise<void>;
  clearCart: () => Promise<void>;
  cartSubtotal: number;
  cartShipping: number;
  cartTaxes: number;
  cartTotal: number;
}

const CartWishlistContext = createContext<CartWishlistContextType | undefined>(undefined);

export function CartWishlistProvider({ children }: { children: React.ReactNode }) {
  const { user, addToast } = useAuth();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [cartLoading, setCartLoading] = useState(false);

  // Load Cart and Wishlist from Firestore or localStorage
  useEffect(() => {
    const loadData = async () => {
      setCartLoading(true);
      if (user) {
        try {
          // Fetch Cart from Firestore
          const cartCol = collection(db, 'carts');
          const cartQuery = query(cartCol, where('buyerId', '==', user.uid));
          const cartSnapshot = await getDocs(cartQuery);
          const cartItems: CartItem[] = [];
          cartSnapshot.forEach((docSnap) => {
            cartItems.push({ id: docSnap.id, ...docSnap.data() } as CartItem);
          });
          setCart(cartItems);

          // Fetch Wishlist from Firestore
          const wishlistCol = collection(db, 'wishlists');
          const wishlistQuery = query(wishlistCol, where('buyerId', '==', user.uid));
          const wishlistSnapshot = await getDocs(wishlistQuery);
          const wishlistItems: WishlistItem[] = [];
          wishlistSnapshot.forEach((docSnap) => {
            wishlistItems.push({ id: docSnap.id, ...docSnap.data() } as WishlistItem);
          });
          setWishlist(wishlistItems);
        } catch (error) {
          console.error("Error loading cart/wishlist:", error);
        }
      } else {
        // Guest user localStorage fallback
        const localCart = localStorage.getItem('craftify_cart');
        const localWishlist = localStorage.getItem('craftify_wishlist');
        if (localCart) setCart(JSON.parse(localCart));
        else setCart([]);
        if (localWishlist) setWishlist(JSON.parse(localWishlist));
        else setWishlist([]);
      }
      setCartLoading(false);
    };

    loadData();
  }, [user]);

  // Sync to localstorage for guests
  const syncLocal = (newCart: CartItem[], newWish: WishlistItem[]) => {
    if (!user) {
      localStorage.setItem('craftify_cart', JSON.stringify(newCart));
      localStorage.setItem('craftify_wishlist', JSON.stringify(newWish));
    }
  };

  const addToCart = async (product: Product, quantity: number) => {
    if (quantity <= 0) return;
    const finalPrice = product.discount > 0 ? product.price * (1 - product.discount / 100) : product.price;
    
    // Check if product is already in cart
    const existingIndex = cart.findIndex((item) => item.productId === product.id);
    
    if (user) {
      try {
        if (existingIndex > -1) {
          const item = cart[existingIndex];
          const newQty = item.quantity + quantity;
          await updateDoc(doc(db, 'carts', item.id), { quantity: newQty });
          
          const updated = [...cart];
          updated[existingIndex].quantity = newQty;
          setCart(updated);
        } else {
          const newCartItem = {
            buyerId: user.uid,
            productId: product.id,
            title: product.title,
            price: finalPrice,
            image: product.images[0] || 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=300&q=80',
            quantity,
            sellerId: product.sellerId,
            addedAt: new Date().toISOString()
          };
          const docRef = await addDoc(collection(db, 'carts'), newCartItem);
          setCart((prev) => [...prev, { id: docRef.id, ...newCartItem }]);
        }
        addToast("Added to Cart", `Added ${quantity}x "${product.title}" to your cart.`, "success");
      } catch (error) {
        addToast("Error", "Could not add product to cart.", "error");
      }
    } else {
      // Local State for Guest
      let updatedCart = [...cart];
      if (existingIndex > -1) {
        updatedCart[existingIndex].quantity += quantity;
      } else {
        const item: CartItem = {
          id: Math.random().toString(36).substring(2, 9),
          buyerId: 'guest',
          productId: product.id,
          title: product.title,
          price: finalPrice,
          image: product.images[0],
          quantity,
          sellerId: product.sellerId,
          addedAt: new Date().toISOString()
        };
        updatedCart.push(item);
      }
      setCart(updatedCart);
      syncLocal(updatedCart, wishlist);
      addToast("Added to Cart (Guest)", `Added ${quantity}x "${product.title}" to your cart.`, "success");
    }
  };

  const removeFromCart = async (cartItemId: string) => {
    const updatedCart = cart.filter((item) => item.id !== cartItemId);
    if (user) {
      try {
        await deleteDoc(doc(db, 'carts', cartItemId));
        setCart(updatedCart);
        addToast("Removed", "Item removed from your cart.", "info");
      } catch (error) {
        addToast("Error", "Could not remove item from cart.", "error");
      }
    } else {
      setCart(updatedCart);
      syncLocal(updatedCart, wishlist);
      addToast("Removed", "Item removed from your cart.", "info");
    }
  };

  const updateCartQuantity = async (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      await removeFromCart(cartItemId);
      return;
    }
    const updatedCart = cart.map((item) => {
      if (item.id === cartItemId) {
        return { ...item, quantity };
      }
      return item;
    });

    if (user) {
      try {
        await updateDoc(doc(db, 'carts', cartItemId), { quantity });
        setCart(updatedCart);
      } catch (error) {
        addToast("Error", "Could not update quantity.", "error");
      }
    } else {
      setCart(updatedCart);
      syncLocal(updatedCart, wishlist);
    }
  };

  const addToWishlist = async (product: Product) => {
    const alreadySaved = wishlist.some((item) => item.productId === product.id);
    if (alreadySaved) {
      addToast("Already Wishlisted", `"${product.title}" is already in your wishlist.`, "info");
      return;
    }

    if (user) {
      try {
        const newWishItem = {
          buyerId: user.uid,
          productId: product.id,
          title: product.title,
          price: product.discount > 0 ? product.price * (1 - product.discount / 100) : product.price,
          image: product.images[0] || '',
          addedAt: new Date().toISOString()
        };
        const docRef = await addDoc(collection(db, 'wishlists'), newWishItem);
        const added = { id: docRef.id, ...newWishItem };
        setWishlist((prev) => [...prev, added]);
        addToast("Wishlist Updated", `Added "${product.title}" to wishlist.`, "success");
      } catch (error) {
        addToast("Error", "Could not save to wishlist.", "error");
      }
    } else {
      const added: WishlistItem = {
        id: Math.random().toString(36).substring(2, 9),
        buyerId: 'guest',
        productId: product.id,
        title: product.title,
        price: product.discount > 0 ? product.price * (1 - product.discount / 100) : product.price,
        image: product.images[0],
        addedAt: new Date().toISOString()
      };
      const updatedWish = [...wishlist, added];
      setWishlist(updatedWish);
      syncLocal(cart, updatedWish);
      addToast("Wishlist Updated (Guest)", `Added "${product.title}" to wishlist.`, "success");
    }
  };

  const removeFromWishlist = async (wishlistId: string) => {
    const updatedWish = wishlist.filter((item) => item.id !== wishlistId);
    if (user) {
      try {
        await deleteDoc(doc(db, 'wishlists', wishlistId));
        setWishlist(updatedWish);
        addToast("Removed", "Removed item from wishlist.", "info");
      } catch (error) {
        addToast("Error", "Could not remove item.", "error");
      }
    } else {
      setWishlist(updatedWish);
      syncLocal(cart, updatedWish);
      addToast("Removed", "Removed item from wishlist.", "info");
    }
  };

  const moveToCart = async (wishlistItem: WishlistItem) => {
    // We need product details to add to cart
    // Since we store title, price, image in wishlist, we can build a simple Product shell
    const productMock: Product = {
      id: wishlistItem.productId,
      title: wishlistItem.title,
      description: 'Premium handmade craft',
      price: wishlistItem.price,
      discount: 0,
      stock: 10,
      category: '',
      status: 'approved',
      sellerId: 'unknown',
      sellerName: 'Artisan',
      averageRating: 5.0,
      reviewsCount: 0,
      createdAt: '',
      images: [wishlistItem.image]
    };
    
    await addToCart(productMock, 1);
    await removeFromWishlist(wishlistItem.id);
  };

  const moveToWishlist = async (cartItem: CartItem) => {
    const productMock: Product = {
      id: cartItem.productId,
      title: cartItem.title,
      description: 'Premium handmade craft',
      price: cartItem.price,
      discount: 0,
      stock: 10,
      category: '',
      status: 'approved',
      sellerId: cartItem.sellerId,
      sellerName: 'Artisan',
      averageRating: 5.0,
      reviewsCount: 0,
      createdAt: '',
      images: [cartItem.image]
    };
    await addToWishlist(productMock);
    await removeFromCart(cartItem.id);
  };

  const clearCart = async () => {
    if (user) {
      try {
        const batch = writeBatch(db);
        cart.forEach((item) => {
          batch.delete(doc(db, 'carts', item.id));
        });
        await batch.commit();
        setCart([]);
      } catch (error) {
        console.error("Error clearing cart:", error);
      }
    } else {
      setCart([]);
      syncLocal([], wishlist);
    }
  };

  // Calculations
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartShipping = cartSubtotal > 0 ? (cartSubtotal > 150 ? 0 : 15) : 0;
  const cartTaxes = cartSubtotal * 0.08; // 8% sales tax
  const cartTotal = cartSubtotal + cartShipping + cartTaxes;

  return (
    <CartWishlistContext.Provider
      value={{
        cart,
        wishlist,
        cartLoading,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        addToWishlist,
        removeFromWishlist,
        moveToCart,
        moveToWishlist,
        clearCart,
        cartSubtotal,
        cartShipping,
        cartTaxes,
        cartTotal
      }}
    >
      {children}
    </CartWishlistContext.Provider>
  );
}

export function useCartWishlist() {
  const context = useContext(CartWishlistContext);
  if (context === undefined) {
    throw new Error('useCartWishlist must be used within a CartWishlistProvider');
  }
  return context;
}

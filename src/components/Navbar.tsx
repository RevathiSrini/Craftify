import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCartWishlist } from '../context/CartWishlistContext';
import { 
  ShoppingBag, 
  Heart, 
  User, 
  Menu, 
  X, 
  Search, 
  LogOut, 
  LayoutDashboard, 
  Settings, 
  ShoppingBag as OrdersIcon,
  Sun,
  Moon
} from 'lucide-react';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string, extra?: any) => void;
  onSearchChange: (query: string) => void;
  searchVal: string;
}

export default function Navbar({ currentView, onNavigate, onSearchChange, searchVal }: NavbarProps) {
  const { user, logout } = useAuth();
  const { cart, wishlist } = useCartWishlist();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Load and apply theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('craftify_theme') as 'light' | 'dark' | null;
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    } else {
      setTheme('light');
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('craftify_theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const wishlistCount = wishlist.length;

  const handleNavClick = (view: string, extra?: any) => {
    onNavigate(view, extra);
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
  };

  const getDashboardView = () => {
    if (!user) return 'buyer-dashboard';
    if (user.role === 'admin') return 'admin-dashboard';
    if (user.role === 'seller') return 'seller-dashboard';
    return 'buyer-dashboard';
  };

  return (
    <nav className="fixed top-0 left-0 w-full z-40 bg-white/85 dark:bg-neutral-950/85 backdrop-blur-md border-b border-neutral-100 dark:border-neutral-900 transition-colors duration-200" id="app-navbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <span 
              onClick={() => handleNavClick('home')} 
              className="text-2xl font-bold tracking-widest text-neutral-900 dark:text-white cursor-pointer hover:opacity-85 font-display"
              id="navbar-logo"
            >
              CRAFTIFY<span className="text-amber-500">.</span>
            </span>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex space-x-8">
            {[
              { label: 'Home', view: 'home' },
              { label: 'Products', view: 'products' },
              { label: 'Categories', view: 'categories' },
              { label: 'About', view: 'about' },
              { label: 'Contact', view: 'contact' }
            ].map((link) => (
              <button
                key={link.view}
                onClick={() => handleNavClick(link.view)}
                className={`text-sm font-medium transition-colors duration-150 ${
                  currentView === link.view
                    ? 'text-amber-600 dark:text-amber-500 font-semibold'
                    : 'text-neutral-600 dark:text-neutral-300 hover:text-amber-600 dark:hover:text-amber-500'
                }`}
                id={`nav-link-${link.view}`}
              >
                {link.label}
              </button>
            ))}
            
            {/* Conditional "Become a Seller" link */}
            {(!user || user.role === 'buyer') && (
              <button
                onClick={() => handleNavClick('become-seller')}
                className={`text-sm font-medium transition-colors duration-150 ${
                  currentView === 'become-seller'
                    ? 'text-amber-600 dark:text-amber-500 font-semibold'
                    : 'text-neutral-600 dark:text-neutral-300 hover:text-amber-600 dark:hover:text-amber-500'
                }`}
                id="nav-link-become-seller"
              >
                Become a Seller
              </button>
            )}
          </div>

          {/* Right Controls (Search, Theme, Wishlist, Cart, Profile) */}
          <div className="hidden lg:flex items-center space-x-6">
            {/* Search Input */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search unique crafts..."
                value={searchVal}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  if (currentView !== 'products') {
                    onNavigate('products');
                  }
                }}
                className="w-48 xl:w-60 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-full py-1.5 pl-3 pr-8 text-xs text-neutral-800 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500"
                id="navbar-search-input"
              />
              <Search className="w-3.5 h-3.5 text-neutral-450 absolute right-3 top-2.5" />
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-1.5 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-900 rounded-full transition-colors"
              aria-label="Toggle theme"
              id="theme-toggle-button"
            >
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>

            {/* Wishlist */}
            <button
              onClick={() => handleNavClick('buyer-dashboard', { tab: 'wishlist' })}
              className="p-1.5 relative text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-900 rounded-full transition-colors"
              aria-label="Wishlist"
              id="navbar-wishlist-button"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-rose-500 text-white text-[10px] w-4.5 h-4.5 rounded-full flex items-center justify-center font-bold">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart */}
            <button
              onClick={() => handleNavClick('cart')}
              className="p-1.5 relative text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-900 rounded-full transition-colors"
              aria-label="Shopping Cart"
              id="navbar-cart-button"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-amber-600 text-white text-[10px] w-4.5 h-4.5 rounded-full flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Auth Dropdown / Buttons */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2 p-1 rounded-full hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-colors"
                  id="profile-dropdown-trigger"
                >
                  <img
                    src={user.profilePic || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'}
                    alt={user.fullName}
                    className="w-8 h-8 rounded-full object-cover border border-neutral-100 dark:border-neutral-800"
                  />
                  <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 pr-1 max-w-[100px] truncate">
                    {user.fullName.split(' ')[0]}
                  </span>
                </button>

                {/* Dropdown Menu */}
                {profileDropdownOpen && (
                  <>
                    <div 
                      className="fixed inset-0 z-10" 
                      onClick={() => setProfileDropdownOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-850 rounded-2xl shadow-xl py-2 z-20 transition-colors duration-200" id="profile-dropdown-menu">
                      <div className="px-4 py-3 border-b border-neutral-50 dark:border-neutral-850">
                        <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 truncate">{user.fullName}</p>
                        <p className="text-[11px] text-neutral-400 dark:text-neutral-500 truncate mt-0.5">{user.email}</p>
                        <span className="inline-block mt-2 px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 text-[10px] font-bold uppercase tracking-wider font-mono">
                          {user.role}
                        </span>
                      </div>

                      <div className="py-1">
                        <button
                          onClick={() => handleNavClick(getDashboardView())}
                          className="w-full text-left px-4 py-2 text-xs text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-850 flex items-center gap-2"
                        >
                          <LayoutDashboard className="w-4 h-4 text-neutral-400" />
                          Dashboard
                        </button>
                        
                        {user.role === 'buyer' && (
                          <button
                            onClick={() => handleNavClick('buyer-dashboard', { tab: 'orders' })}
                            className="w-full text-left px-4 py-2 text-xs text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-850 flex items-center gap-2"
                          >
                            <OrdersIcon className="w-4 h-4 text-neutral-400" />
                            My Orders
                          </button>
                        )}

                        <button
                          onClick={() => handleNavClick(getDashboardView(), { tab: 'settings' })}
                          className="w-full text-left px-4 py-2 text-xs text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-850 flex items-center gap-2"
                        >
                          <Settings className="w-4 h-4 text-neutral-400" />
                          Account Settings
                        </button>
                      </div>

                      <div className="border-t border-neutral-50 dark:border-neutral-850 pt-1 mt-1">
                        <button
                          onClick={() => {
                            logout();
                            setProfileDropdownOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 flex items-center gap-2"
                        >
                          <LogOut className="w-4 h-4 text-rose-500" />
                          Logout
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex gap-3">
                <button
                  onClick={() => handleNavClick('login')}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-colors"
                  id="navbar-login-btn"
                >
                  Login
                </button>
                <button
                  onClick={() => handleNavClick('signup')}
                  className="px-4 py-2 rounded-xl bg-amber-600 dark:bg-amber-700 text-white text-xs font-semibold hover:bg-amber-700 dark:hover:bg-amber-800 transition-colors shadow-sm"
                  id="navbar-signup-btn"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>

          {/* Hamburger Menu Icon */}
          <div className="flex lg:hidden items-center gap-3">
            {/* Theme Toggle Mobile */}
            <button
              onClick={toggleTheme}
              className="p-1.5 text-neutral-600 dark:text-neutral-300 rounded-full transition-colors"
              aria-label="Toggle theme mobile"
            >
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>

            {/* Cart Mobile */}
            <button
              onClick={() => handleNavClick('cart')}
              className="p-1.5 relative text-neutral-600 dark:text-neutral-300"
              aria-label="Cart mobile"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-amber-600 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 text-neutral-600 dark:text-neutral-300"
              aria-label="Toggle mobile menu"
              id="navbar-mobile-toggle"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-neutral-100 dark:border-neutral-900 bg-white dark:bg-neutral-950 px-4 py-4 space-y-3 shadow-lg" id="navbar-mobile-menu">
          {/* Mobile Search */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search unique crafts..."
              value={searchVal}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (currentView !== 'products') {
                  onNavigate('products');
                }
              }}
              className="w-full bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl py-2 pl-3 pr-8 text-xs text-neutral-800 dark:text-neutral-100 focus:outline-none"
              id="mobile-search-input"
            />
            <Search className="w-3.5 h-3.5 text-neutral-450 absolute right-3 top-3" />
          </div>

          <div className="flex flex-col space-y-1">
            {[
              { label: 'Home', view: 'home' },
              { label: 'Products', view: 'products' },
              { label: 'Categories', view: 'categories' },
              { label: 'About', view: 'about' },
              { label: 'Contact', view: 'contact' }
            ].map((link) => (
              <button
                key={link.view}
                onClick={() => handleNavClick(link.view)}
                className={`text-left px-3 py-2 text-sm font-medium rounded-xl ${
                  currentView === link.view
                    ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 font-semibold'
                    : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-900'
                }`}
              >
                {link.label}
              </button>
            ))}
            {(!user || user.role === 'buyer') && (
              <button
                onClick={() => handleNavClick('become-seller')}
                className={`text-left px-3 py-2 text-sm font-medium rounded-xl ${
                  currentView === 'become-seller'
                    ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 font-semibold'
                    : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-900'
                }`}
              >
                Become a Seller
              </button>
            )}
          </div>

          {user && (
            <div className="border-t border-neutral-100 dark:border-neutral-900 pt-3 mt-3">
              <div className="flex items-center gap-3 px-3 py-2">
                <img
                  src={user.profilePic || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'}
                  alt={user.fullName}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">{user.fullName}</p>
                  <p className="text-xs text-neutral-400 dark:text-neutral-500">{user.email}</p>
                </div>
              </div>
              <div className="flex flex-col space-y-1 mt-2">
                <button
                  onClick={() => handleNavClick(getDashboardView())}
                  className="text-left px-3 py-2 text-sm font-medium text-neutral-600 dark:text-neutral-300 rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-900 flex items-center gap-2"
                >
                  <LayoutDashboard className="w-4.5 h-4.5 text-neutral-400" />
                  Dashboard
                </button>
                <button
                  onClick={() => handleNavClick('buyer-dashboard', { tab: 'wishlist' })}
                  className="text-left px-3 py-2 text-sm font-medium text-neutral-600 dark:text-neutral-300 rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-900 flex items-center gap-2"
                >
                  <Heart className="w-4.5 h-4.5 text-neutral-400" />
                  My Wishlist ({wishlistCount})
                </button>
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="text-left px-3 py-2 text-sm font-medium text-rose-600 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/20 flex items-center gap-2"
                >
                  <LogOut className="w-4.5 h-4.5 text-rose-400" />
                  Logout
                </button>
              </div>
            </div>
          )}

          {!user && (
            <div className="border-t border-neutral-100 dark:border-neutral-900 pt-4 flex gap-2">
              <button
                onClick={() => handleNavClick('login')}
                className="flex-1 px-4 py-2.5 rounded-xl text-center text-sm font-semibold text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-900"
              >
                Login
              </button>
              <button
                onClick={() => handleNavClick('signup')}
                className="flex-1 px-4 py-2.5 rounded-xl text-center text-sm font-semibold text-white bg-amber-600 dark:bg-amber-700 hover:bg-amber-700 dark:hover:bg-amber-800"
              >
                Sign Up
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}

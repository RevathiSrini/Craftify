import { useState, useMemo, useEffect } from 'react';
import { Product, Category } from '../types';
import { Search, SlidersHorizontal, ArrowUpDown, RefreshCw, Star, HelpCircle } from 'lucide-react';
import ProductCard from '../components/ProductCard';

interface CatalogViewProps {
  products: Product[];
  categories: Category[];
  searchVal: string;
  onSearchChange: (val: string) => void;
  onNavigate: (view: string, extra?: any) => void;
  onQuickView: (product: Product) => void;
  initialCategoryFilter?: string;
  initialSellerFilter?: string;
}

export default function CatalogView({
  products,
  categories,
  searchVal,
  onSearchChange,
  onNavigate,
  onQuickView,
  initialCategoryFilter,
  initialSellerFilter
}: CatalogViewProps) {
  // Filters State
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategoryFilter || 'all');
  const [priceRange, setPriceRange] = useState<string>('all');
  const [minRating, setMinRating] = useState<number>(0);
  const [customizableOnly, setCustomizableOnly] = useState<boolean>(false);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [discountOnly, setDiscountOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<string>('newest');
  const [showMobileFilters, setShowMobileFilters] = useState<boolean>(false);

  // Sync initial filters
  useEffect(() => {
    if (initialCategoryFilter) {
      setSelectedCategory(initialCategoryFilter);
    }
  }, [initialCategoryFilter]);

  useEffect(() => {
    if (initialSellerFilter) {
      onSearchChange(initialSellerFilter);
    }
  }, [initialSellerFilter, onSearchChange]);

  const resetFilters = () => {
    setSelectedCategory('all');
    setPriceRange('all');
    setMinRating(0);
    setCustomizableOnly(false);
    setInStockOnly(false);
    setDiscountOnly(false);
    setSortBy('newest');
    onSearchChange('');
  };

  // Filtered and Sorted Products
  const processedProducts = useMemo(() => {
    // 1. Filter out unapproved products
    let items = products.filter((p) => p.status === 'approved');

    // 2. Search filter
    if (searchVal.trim() !== '') {
      const q = searchVal.toLowerCase();
      items = items.filter((p) => {
        const titleMatch = p.title.toLowerCase().includes(q);
        const categoryMatch = p.category.toLowerCase().includes(q);
        const descMatch = p.description.toLowerCase().includes(q);
        const sellerMatch = p.sellerName.toLowerCase().includes(q);
        const tagsMatch = p.tags?.some((t) => t.toLowerCase().includes(q)) || false;
        const materialsMatch = p.materials?.some((m) => m.toLowerCase().includes(q)) || false;
        return titleMatch || categoryMatch || descMatch || sellerMatch || tagsMatch || materialsMatch;
      });
    }

    // 3. Category Filter
    if (selectedCategory !== 'all') {
      items = items.filter((p) => p.category.toLowerCase() === selectedCategory.toLowerCase());
    }

    // 4. Price Filter
    if (priceRange !== 'all') {
      items = items.filter((p) => {
        const finalPrice = p.discount > 0 ? p.price * (1 - p.discount / 100) : p.price;
        if (priceRange === 'under-25') return finalPrice < 25;
        if (priceRange === '25-75') return finalPrice >= 25 && finalPrice <= 75;
        if (priceRange === '75-150') return finalPrice >= 75 && finalPrice <= 150;
        if (priceRange === 'over-150') return finalPrice > 150;
        return true;
      });
    }

    // 5. Rating Filter
    if (minRating > 0) {
      items = items.filter((p) => p.averageRating >= minRating);
    }

    // 6. Customization
    if (customizableOnly) {
      items = items.filter((p) => p.customization === true);
    }

    // 7. Stock status
    if (inStockOnly) {
      items = items.filter((p) => p.stock > 0);
    }

    // 8. Discount only
    if (discountOnly) {
      items = items.filter((p) => p.discount > 0);
    }

    // 9. Sorting
    items.sort((a, b) => {
      const getFinalPrice = (p: Product) => p.discount > 0 ? p.price * (1 - p.discount / 100) : p.price;
      
      if (sortBy === 'price-low') {
        return getFinalPrice(a) - getFinalPrice(b);
      }
      if (sortBy === 'price-high') {
        return getFinalPrice(b) - getFinalPrice(a);
      }
      if (sortBy === 'rating') {
        return b.averageRating - a.averageRating;
      }
      if (sortBy === 'popular') {
        return b.reviewsCount - a.reviewsCount;
      }
      if (sortBy === 'newest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return 0;
    });

    return items;
  }, [products, searchVal, selectedCategory, priceRange, minRating, customizableOnly, inStockOnly, discountOnly, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 space-y-8" id="catalog-view">
      {/* Search Header Banner */}
      <div className="bg-neutral-50 dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-900 rounded-[32px] p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-1.5 text-center md:text-left">
          <h1 className="text-3xl sm:text-4xl font-normal italic font-display text-neutral-900 dark:text-white">
            Handmade Craft Catalog
          </h1>
          <p className="text-xs text-neutral-500 dark:text-neutral-450 leading-relaxed font-sans max-w-lg">
            Discover serialized works, request custom sizes directly from workshop owners, and support ethical heritage preservation.
          </p>
        </div>

        {/* Live Search Input big */}
        <div className="relative w-full md:max-w-sm">
          <input
            type="text"
            placeholder="Search ceramics, linens, wood, leather..."
            value={searchVal}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-2xl py-3 pl-4 pr-10 text-xs text-neutral-800 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 font-sans shadow-sm"
            id="catalog-search-bar"
          />
          <Search className="w-4.5 h-4.5 text-neutral-400 absolute right-3.5 top-3.5" />
        </div>
      </div>

      {/* Control bar: totals, filters triggers, and sorting dropdown */}
      <div className="flex flex-wrap items-center justify-between gap-4 py-2 border-b border-neutral-100 dark:border-neutral-900">
        <div className="text-xs font-semibold text-neutral-500 dark:text-neutral-450 font-mono">
          SHOWING {processedProducts.length} OF {products.filter(p => p.status === 'approved').length} UNIQUE LISTINGS
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            className="flex lg:hidden items-center gap-1.5 px-3 py-1.5 border border-neutral-200 dark:border-neutral-800 rounded-xl text-xs font-semibold text-neutral-700 dark:text-neutral-300"
          >
            <SlidersHorizontal className="w-4 h-4 text-neutral-400" />
            Filters
          </button>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-3.5 h-3.5 text-neutral-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent text-xs font-semibold text-neutral-700 dark:text-neutral-300 border-none focus:ring-0 cursor-pointer font-mono"
              id="catalog-sorting"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Desktop Filter Sidebar */}
        <aside className="hidden lg:flex flex-col gap-6" id="catalog-sidebar-filters">
          {/* Header */}
          <div className="flex justify-between items-center pb-3 border-b border-neutral-150 dark:border-neutral-900">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-450 dark:text-neutral-500 font-mono flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Advanced Filters
            </h3>
            <button
              onClick={resetFilters}
              className="text-[11px] font-semibold text-amber-600 hover:text-amber-700 dark:text-amber-500 flex items-center gap-1 font-mono"
            >
              <RefreshCw className="w-2.5 h-2.5" />
              Reset All
            </button>
          </div>

          {/* Category Filter */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-neutral-800 dark:text-neutral-200 uppercase tracking-widest font-mono">
              Craft Category
            </h4>
            <div className="flex flex-col gap-1.5">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`text-xs text-left px-3 py-1.5 rounded-lg transition-colors font-sans ${
                  selectedCategory === 'all'
                    ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 font-bold'
                    : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-900'
                }`}
              >
                All Collections
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`text-xs text-left px-3 py-1.5 rounded-lg transition-colors font-sans ${
                    selectedCategory.toLowerCase() === cat.name.toLowerCase()
                      ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 font-bold'
                      : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-900'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range Filter */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-neutral-800 dark:text-neutral-200 uppercase tracking-widest font-mono">
              Price Range
            </h4>
            <div className="flex flex-col gap-1.5">
              {[
                { label: 'All Prices', val: 'all' },
                { label: 'Under $25', val: 'under-25' },
                { label: '$25 to $75', val: '25-75' },
                { label: '$75 to $150', val: '75-150' },
                { label: 'Over $150', val: 'over-150' }
              ].map((opt) => (
                <label key={opt.val} className="flex items-center gap-2.5 text-xs text-neutral-600 dark:text-neutral-400 cursor-pointer hover:text-neutral-800 dark:hover:text-neutral-200">
                  <input
                    type="radio"
                    name="priceRange"
                    checked={priceRange === opt.val}
                    onChange={() => setPriceRange(opt.val)}
                    className="text-amber-600 focus:ring-amber-500 rounded border-neutral-300"
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>

          {/* Star Rating Filter */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-neutral-800 dark:text-neutral-200 uppercase tracking-widest font-mono">
              Minimum Rating
            </h4>
            <div className="flex flex-col gap-1.5">
              {[0, 4, 3].map((star) => (
                <button
                  key={star}
                  onClick={() => setMinRating(star)}
                  className={`text-xs text-left px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 font-sans ${
                    minRating === star
                      ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 font-bold'
                      : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-900'
                  }`}
                >
                  {star === 0 ? (
                    'Any Rating'
                  ) : (
                    <>
                      <span className="flex text-amber-500">
                        {Array.from({ length: star }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </span>
                      & Up
                    </>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Boolean checkboxes */}
          <div className="space-y-3 pt-2">
            <h4 className="text-xs font-bold text-neutral-800 dark:text-neutral-200 uppercase tracking-widest font-mono">
              Specifications
            </h4>
            
            <label className="flex items-center gap-2.5 text-xs text-neutral-650 dark:text-neutral-400 cursor-pointer hover:text-neutral-800 dark:hover:text-neutral-200">
              <input
                type="checkbox"
                checked={customizableOnly}
                onChange={(e) => setCustomizableOnly(e.target.checked)}
                className="text-amber-600 focus:ring-amber-500 rounded border-neutral-300"
              />
              Supports Custom Orders
            </label>

            <label className="flex items-center gap-2.5 text-xs text-neutral-650 dark:text-neutral-400 cursor-pointer hover:text-neutral-800 dark:hover:text-neutral-200">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="text-amber-600 focus:ring-amber-500 rounded border-neutral-300"
              />
              In Stock Only
            </label>

            <label className="flex items-center gap-2.5 text-xs text-neutral-650 dark:text-neutral-400 cursor-pointer hover:text-neutral-800 dark:hover:text-neutral-200">
              <input
                type="checkbox"
                checked={discountOnly}
                onChange={(e) => setDiscountOnly(e.target.checked)}
                className="text-amber-600 focus:ring-amber-500 rounded border-neutral-300"
              />
              Special Discounted Price
            </label>
          </div>
        </aside>

        {/* Mobile Filters Drawer Overlay */}
        {showMobileFilters && (
          <div className="fixed inset-0 z-50 lg:hidden flex justify-end bg-black/50" id="mobile-filters-drawer">
            <div className="w-80 bg-white dark:bg-neutral-950 p-6 flex flex-col gap-6 h-full overflow-y-auto">
              <div className="flex justify-between items-center border-b border-neutral-100 dark:border-neutral-900 pb-3">
                <h3 className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-2 font-mono">
                  <SlidersHorizontal className="w-4 h-4 text-neutral-450" />
                  Filters
                </h3>
                <button onClick={() => setShowMobileFilters(false)} className="p-1">
                  <RefreshCw className="w-4 h-4 text-neutral-450" />
                </button>
              </div>

              {/* Duplicate Filter contents for Mobile drawer */}
              {/* Category */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-neutral-800 dark:text-neutral-200 uppercase tracking-widest font-mono">Category</h4>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-2.5 text-xs"
                >
                  <option value="all">All Collections</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>{cat.name}</option>
                  ))}
                </select>
              </div>

              {/* Price */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-neutral-800 dark:text-neutral-200 uppercase tracking-widest font-mono">Price Range</h4>
                <select
                  value={priceRange}
                  onChange={(e) => setPriceRange(e.target.value)}
                  className="w-full bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-2.5 text-xs"
                >
                  <option value="all">All Prices</option>
                  <option value="under-25">Under $25</option>
                  <option value="25-75">$25 to $75</option>
                  <option value="75-150">$75 to $150</option>
                  <option value="over-150">Over $150</option>
                </select>
              </div>

              {/* Toggle specs */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-neutral-800 dark:text-neutral-200 uppercase tracking-widest font-mono">Specs</h4>
                <label className="flex items-center gap-2.5 text-xs cursor-pointer">
                  <input type="checkbox" checked={customizableOnly} onChange={(e) => setCustomizableOnly(e.target.checked)} className="text-amber-600 focus:ring-amber-500 rounded" />
                  Custom Orders
                </label>
                <label className="flex items-center gap-2.5 text-xs cursor-pointer">
                  <input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} className="text-amber-600 focus:ring-amber-500 rounded" />
                  In Stock Only
                </label>
                <label className="flex items-center gap-2.5 text-xs cursor-pointer">
                  <input type="checkbox" checked={discountOnly} onChange={(e) => setDiscountOnly(e.target.checked)} className="text-amber-600 focus:ring-amber-500 rounded" />
                  Discounted Only
                </label>
              </div>

              <div className="mt-auto pt-4 flex gap-2">
                <button onClick={resetFilters} className="flex-1 py-2.5 border border-neutral-200 dark:border-neutral-800 text-xs font-bold rounded-xl text-center">Reset</button>
                <button onClick={() => setShowMobileFilters(false)} className="flex-1 py-2.5 bg-amber-600 text-white text-xs font-bold rounded-xl text-center">Apply</button>
              </div>
            </div>
          </div>
        )}

        {/* Product Grid Area */}
        <main className="lg:col-span-3">
          {processedProducts.length === 0 ? (
            <div className="text-center py-20 bg-neutral-50 dark:bg-neutral-900/40 rounded-3xl border border-dashed border-neutral-200 dark:border-neutral-850" id="catalog-empty-state">
              <SlidersHorizontal className="w-8 h-8 text-neutral-300 mx-auto mb-4" />
              <h3 className="text-base font-bold text-neutral-800 dark:text-neutral-200 font-sans">No unique crafts found</h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-450 mt-1 max-w-xs mx-auto leading-relaxed">
                We couldn't find matches for your current combination of filters. Try clearing some selections or typing a different keyword.
              </p>
              <button
                onClick={resetFilters}
                className="mt-6 px-5 py-2.5 bg-neutral-950 dark:bg-white dark:text-neutral-950 text-white text-xs font-bold rounded-xl shadow-sm hover:opacity-90"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8" id="catalog-grid">
              {processedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onViewDetails={(pid) => onNavigate('product-details', { productId: pid })}
                  onQuickView={onQuickView}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

import { ArrowRight, Star, Award, ShieldCheck, Heart, Sparkles, Sprout } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Product, Category } from '../types';
import { motion } from 'motion/react';
import ProductCard from '../components/ProductCard';
import CategoryCard from '../components/CategoryCard';

interface LandingViewProps {
  products: Product[];
  categories: Category[];
  onNavigate: (view: string, extra?: any) => void;
  onQuickView: (product: Product) => void;
}

export default function LandingView({ products, categories, onNavigate, onQuickView }: LandingViewProps) {
  const { user } = useAuth();

  // Get approved and featured products (max 4)
  const featuredProducts = products
    .filter((p) => p.status === 'approved')
    .slice(0, 4);

  // Spotlight artisans
  const artisans = [
    {
      name: 'Elena Rostova',
      role: 'Master Ceramist',
      pic: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=350&q=80',
      bio: 'Elena turns clay into timeless ceramic dishes inspired by Nordic minimalist aesthetics in her Vermont cabin.',
      tag: 'Hand-thrown Stoneware'
    },
    {
      name: 'Marcus Vance',
      role: 'Artisan Wood Carver',
      pic: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=350&q=80',
      bio: 'Marcus hand-carves heirloom kitchen items and rustic live-edge serving boards from reclaimed forest oak.',
      tag: 'Reclaimed Timber'
    },
    {
      name: 'Aiko Tanaka',
      role: 'Heritage Textile Weaver',
      pic: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=350&q=80',
      bio: 'Aiko weaves organic Belgian linen on heritage looms and dyes them in organic fermented indigo vats.',
      tag: 'Japanese Indigo Dye'
    }
  ];

  return (
    <div className="space-y-24 pb-12" id="landing-view">
      {/* 1. Editorial Split Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mx-4 sm:mx-6 lg:mx-8 mt-4" id="hero-section">
        {/* Left Pane */}
        <div className="lg:col-span-7 bg-neutral-100/50 dark:bg-neutral-900/60 p-8 sm:p-16 flex flex-col justify-center rounded-[45px] border border-neutral-200/50 dark:border-neutral-800 relative overflow-hidden min-h-[60vh] lg:min-h-[75vh]">
          <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/5 rounded-full filter blur-3xl pointer-events-none" />
          
          <div className="space-y-6 max-w-xl relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 px-3 py-1 bg-amber-100/80 dark:bg-amber-950/30 border border-amber-200/50 dark:border-amber-900/30 rounded-full text-[10px] font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400 font-mono"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse"></span>
              Featured Artisan Spotlight
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl sm:text-[68px] leading-[0.95] font-light italic tracking-tight font-display text-neutral-900 dark:text-white"
            >
              Handmade with <br />
              <span className="text-amber-500 font-normal">Passion.</span> <br />
              Delivered with <span className="font-medium not-italic">Love.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 leading-relaxed font-sans font-light"
            >
              Discover the human story behind every creation. Craftify connects discerning collectors with master artisans preserving traditional heritage through modern design.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-wrap gap-4 pt-4"
            >
              <button
                onClick={() => onNavigate('products')}
                className="px-8 py-3.5 bg-amber-600 hover:bg-amber-700 text-white font-medium text-xs uppercase tracking-widest rounded-full shadow-lg shadow-amber-600/10 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                id="hero-explore-btn"
              >
                Explore Products
              </button>
              <button
                onClick={() => onNavigate('signup')}
                className="px-8 py-3.5 border border-neutral-900 dark:border-neutral-100 hover:bg-neutral-900 hover:text-white dark:hover:bg-white dark:hover:text-black text-neutral-900 dark:text-white font-medium text-xs uppercase tracking-widest rounded-full hover:scale-105 active:scale-95 transition-all cursor-pointer"
                id="hero-become-seller-btn"
              >
                Become a Seller
              </button>
            </motion.div>
          </div>
        </div>

        {/* Right Pane */}
        <div className="lg:col-span-5 bg-neutral-100/50 dark:bg-neutral-900/60 p-8 rounded-[45px] border border-neutral-200/50 dark:border-neutral-800 flex flex-col justify-between relative overflow-hidden min-h-[450px] lg:min-h-[75vh]">
          {/* Floating Decorative Circle */}
          <div className="absolute top-6 right-6 p-2 z-10">
            <div className="w-24 h-24 rounded-full border border-amber-600/25 flex items-center justify-center backdrop-blur-xs">
              <div className="w-18 h-18 rounded-full border border-amber-600/45 flex items-center justify-center text-[8px] text-center uppercase tracking-widest text-amber-700 dark:text-amber-400 font-bold leading-tight">
                100% <br/> Genuine <br/> Guild
              </div>
            </div>
          </div>

          {/* Main Visual Display */}
          <div className="flex-1 rounded-[36px] overflow-hidden relative border border-neutral-200 dark:border-neutral-850 group">
            <img
              src="https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&q=80&w=800"
              alt="Artisan ceramic vase hand polishing"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            {/* Floating Info card */}
            <div className="absolute bottom-4 left-4 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-sm px-4 py-2.5 rounded-2xl flex items-center gap-3 border border-white/40 dark:border-neutral-800/50 shadow-md">
              <div className="w-8 h-8 rounded-full overflow-hidden bg-neutral-200">
                <img src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80" alt="Elena" className="w-full h-full object-cover" />
              </div>
              <div>
                <div className="text-[9px] font-bold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">Elena Rostova</div>
                <div className="text-[10px] font-medium text-neutral-850 dark:text-neutral-100">Vermont, USA</div>
              </div>
            </div>
          </div>

          <div className="text-center pt-4 select-none">
            <p className="text-[9px] uppercase tracking-[0.25em] text-neutral-450 dark:text-neutral-500">
              Preserving Craft • Supporting Artists • Connecting Souls
            </p>
          </div>
        </div>
      </div>

      {/* 2. Brand Value Pillars */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8" id="values-section">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: <Award className="w-8 h-8 text-amber-600 dark:text-amber-500" />,
              title: '100% Verified Handmade',
              desc: 'No factory lines. Every single listing on our platform is inspected to ensure it is crafted by human hands.'
            },
            {
              icon: <Sprout className="w-8 h-8 text-amber-600 dark:text-amber-500" />,
              title: 'Sustainable Materials',
              desc: 'Our artisans prioritize local sourcing, certified recycled woods, natural non-toxic plant dyes, and eco-conscious clay.'
            },
            {
              icon: <ShieldCheck className="w-8 h-8 text-amber-600 dark:text-amber-500" />,
              title: 'Direct Support to Makers',
              desc: 'Unlike massive retailers, 85% of your transaction goes directly into the hands and studios of the local artisans.'
            }
          ].map((item, index) => (
            <div
              key={index}
              className="p-8 bg-neutral-50 dark:bg-neutral-900/40 rounded-3xl border border-neutral-100 dark:border-neutral-900 flex flex-col items-start gap-4"
            >
              <div className="p-3 bg-amber-50 dark:bg-amber-950/20 rounded-2xl">
                {item.icon}
              </div>
              <h3 className="text-base font-bold text-neutral-900 dark:text-white font-sans">
                {item.title}
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed font-sans">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Featured Categories */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8" id="featured-categories-section">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-3xl font-normal italic font-display text-neutral-900 dark:text-white">
              Curated Craft Collections
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-450 mt-1 leading-relaxed">
              Explore outstanding creations grouped by material and craftsmanship lineage.
            </p>
          </div>
          <button
            onClick={() => onNavigate('categories')}
            className="flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-500 hover:text-amber-700 dark:hover:text-amber-400 transition-colors"
          >
            All Categories
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {categories.slice(0, 3).map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              onSelect={(catName) => onNavigate('products', { filterCategory: catName })}
            />
          ))}
        </div>
      </section>

      {/* 4. Featured Products Grid */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8" id="featured-products-section">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-3xl font-normal italic font-display text-neutral-900 dark:text-white">
              Heirloom Spotlight
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-450 mt-1 leading-relaxed">
              Hand-picked, highly rated designs capturing artistic passion.
            </p>
          </div>
          <button
            onClick={() => onNavigate('products')}
            className="flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-500 hover:text-amber-700 dark:hover:text-amber-400 transition-colors"
          >
            View Full Catalog
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {featuredProducts.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Loading Skeleton fallback */}
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-80 bg-neutral-50 dark:bg-neutral-900/40 rounded-3xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onViewDetails={(pid) => onNavigate('product-details', { productId: pid })}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        )}
      </section>

      {/* 5. How It Works Section */}
      <section className="bg-neutral-50 dark:bg-neutral-950 py-20 border-y border-neutral-100 dark:border-neutral-900" id="how-it-works-section">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-2">
            <h2 className="text-3xl font-normal italic font-display text-neutral-900 dark:text-white">
              Connecting Hearts and Hands
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-450 leading-relaxed font-sans">
              Craftify replaces massive logistics systems with direct, authentic human connections. Here is how our marketplace bridges the gap:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            {[
              {
                num: '01',
                title: 'Discover Heritage Story',
                desc: 'Browse artisan-curated listings. Each item detail page describes the workshop, the materials used, and the direct cultural lineage.'
              },
              {
                num: '02',
                title: 'Support and Customize',
                desc: 'Submit custom dimensions, colors, or initials. Deal directly with the master maker in real-time, tailoring the craft for you.'
              },
              {
                num: '03',
                title: 'Delivered with Pride',
                desc: 'Receive your uniquely serialized craft, packaged with handwritten thank-you cards and certificates of authenticity.'
              }
            ].map((step, index) => (
              <div key={index} className="flex flex-col items-start gap-4 relative z-10">
                <span className="text-5xl font-black text-amber-500/20 font-mono leading-none">
                  {step.num}
                </span>
                <h3 className="text-base font-bold text-neutral-900 dark:text-white font-sans">
                  {step.title}
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed font-sans">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Spotlight Artisans Showcase */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8" id="artisan-spotlight-section">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-2">
          <h2 className="text-3xl font-normal italic font-display text-neutral-900 dark:text-white">
            Artisan Spotlight
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-450 leading-relaxed font-sans">
            Meet the exceptional hands behind Craftify. We are honored to host their custom-built digital storefronts.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {artisans.map((artisan, index) => (
            <div
              key={index}
              className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-900 rounded-3xl overflow-hidden shadow-sm flex flex-col"
            >
              <div className="h-56 overflow-hidden bg-neutral-50 dark:bg-neutral-950">
                <img
                  src={artisan.pic}
                  alt={artisan.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 text-[10px] font-bold uppercase tracking-wider font-mono">
                    {artisan.tag}
                  </span>
                  <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                    {artisan.name}
                  </h3>
                  <p className="text-xs text-neutral-400 font-semibold font-mono mt-0.5">
                    {artisan.role}
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed pt-1 font-sans font-light">
                    "{artisan.bio}"
                  </p>
                </div>
                <button
                  onClick={() => onNavigate('products', { filterSellerName: artisan.name })}
                  className="w-full mt-6 py-2.5 text-center bg-neutral-50 hover:bg-amber-50 dark:bg-neutral-850 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-200 hover:text-amber-600 dark:hover:text-amber-400 border border-neutral-100 dark:border-neutral-800 rounded-xl text-xs font-bold transition-all"
                >
                  Explore Storefront
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Community Testimonials */}
      <section className="bg-neutral-50 dark:bg-neutral-950 py-20 border-y border-neutral-100 dark:border-neutral-900" id="testimonials-section">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-2">
            <h2 className="text-3xl font-normal italic font-display text-neutral-900 dark:text-white">
              Stories of Appreciation
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-450 leading-relaxed font-sans">
              See how handmade items are transforming homes and supporting organic livelihoods.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                text: "The hand-thrown stoneware cup I bought feels magical. It holds temperature beautifully and has a textured glaze that reminds me of raw granite. I love knowing that Elena built this on a wheel in Vermont.",
                author: "Sarah Jenkins",
                role: "Art collector",
                rating: 5
              },
              {
                text: "I purchased the walnut serving board. The live edge is outstanding and Marcus’s handwritten wax certificate describes the tree’s history. Absolute luxury quality that blows department stores away.",
                author: "Chef David K.",
                role: "Restaurateur",
                rating: 5
              },
              {
                text: "Craftify has completely transformed my tiny weaving studio. Instead of spending hours struggling with marketing, I can list my indigo linens here and connect directly with people who care about heritage craft.",
                author: "Aiko Tanaka",
                role: "Artisan Seller",
                rating: 5
              }
            ].map((test, index) => (
              <div
                key={index}
                className="p-8 bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-900 rounded-3xl shadow-sm flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex text-amber-500">
                    {Array.from({ length: test.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-xs text-neutral-600 dark:text-neutral-350 leading-relaxed italic font-sans font-light">
                    "{test.text}"
                  </p>
                </div>
                <div className="flex items-center gap-3 mt-6 pt-4 border-t border-neutral-50 dark:border-neutral-850/50">
                  <div className="w-9 h-9 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold flex items-center justify-center text-xs">
                    {test.author.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-neutral-900 dark:text-white">
                      {test.author}
                    </h4>
                    <p className="text-[10px] text-neutral-450 dark:text-neutral-500 font-mono uppercase tracking-wider mt-0.5">
                      {test.role}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

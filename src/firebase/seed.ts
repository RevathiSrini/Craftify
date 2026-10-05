import { collection, getDocs, writeBatch, doc } from 'firebase/firestore';
import { db } from './config';
import { Category, Product, UserProfile } from '../types';

const SEED_CATEGORIES: Category[] = [
  {
    id: 'cat_ceramics',
    name: 'Ceramic Artistry',
    slug: 'ceramics',
    description: 'Hand-thrown mugs, dinnerware, and vases, kiln-fired to perfection by master pottery makers.',
    image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'cat_textiles',
    name: 'Fiber & Textile Crafts',
    slug: 'textiles',
    description: 'Indigo dyed scarves, handwoven blankets, and linen table runners made with heritage looms.',
    image: 'https://images.unsplash.com/photo-1606744824163-985d376605aa?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'cat_woodworking',
    name: 'Heritage Woodcraft',
    slug: 'woodworking',
    description: 'Serving boards, live-edge furniture, and utensils carved from reclaimed local timber.',
    image: 'https://images.unsplash.com/photo-1590479593514-998fc0a2bcd3?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'cat_leather',
    name: 'Handstitched Leather',
    slug: 'leather',
    description: 'Wallets, bags, and journal covers crafted with premium vegetable-tanned leather.',
    image: 'https://images.unsplash.com/photo-1627124089633-5942cfd48ea4?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'cat_candles',
    name: 'Artisan Scented Candles',
    slug: 'candles',
    description: 'Soy and beeswax candles infused with pure essential oils and hand-poured in small batches.',
    image: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'cat_jewelry',
    name: 'Fine Metal & Jewelry',
    slug: 'jewelry',
    description: 'Hand-hammered brass necklaces, sterling silver rings, and naturally formed gemstone earrings.',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80'
  }
];

const SEED_SELLERS: UserProfile[] = [
  {
    uid: 'seller_elena',
    email: 'elena.rostova@craftify.fake',
    fullName: 'Elena Rostova',
    phone: '+1 (555) 345-6789',
    role: 'seller',
    profilePic: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
    bio: 'Elena turns clay into timeless ceramic dishes inspired by Nordic minimalist aesthetics. Every piece is turned on her kickwheel in her forest-edge cabin studio.',
    address: '45 Birchwood Lane, Vermont',
    status: 'approved',
    createdAt: new Date().toISOString()
  },
  {
    uid: 'seller_marcus',
    email: 'marcus.vance@craftify.fake',
    fullName: 'Marcus Vance',
    phone: '+1 (555) 789-0123',
    role: 'seller',
    profilePic: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    bio: 'Marcus hand-carves heirloom kitchen items and home decor from reclaimed oak and walnut. He believes every piece of wood has a previous story and a future legacy.',
    address: '102 Sawmill Creek Road, Oregon',
    status: 'approved',
    createdAt: new Date().toISOString()
  },
  {
    uid: 'seller_aiko',
    email: 'aiko.tanaka@craftify.fake',
    fullName: 'Aiko Tanaka',
    phone: '+1 (555) 456-7890',
    role: 'seller',
    profilePic: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    bio: 'Aiko is a third-generation weaver creating modern linen designs using traditional organic indigo vat dye techniques. Her studio blends historical craft with contemporary geometric designs.',
    address: '77 Kyoto Crossing, Portland',
    status: 'approved',
    createdAt: new Date().toISOString()
  }
];

const SEED_PRODUCTS: Product[] = [
  {
    id: 'prod_ceramic_teacup',
    title: 'Minimalist Hand-Thrown Stoneware Teacup',
    description: 'This minimalist teacup is thrown by hand using sand-speckled Vermont stoneware clay. Finished with a semi-matte oatmeal food-safe glaze that exposes the beautiful raw iron flecks beneath. Fits snugly in your hands to provide comforting warmth. Microwave and dishwasher safe.',
    category: 'Ceramic Artistry',
    price: 34,
    discount: 10,
    stock: 12,
    colors: ['Oatmeal', 'Sand', 'Chalk White'],
    materials: ['Speckled stoneware clay', 'Food-safe mineral glaze'],
    dimensions: '3.2" Diameter x 3.0" Height (8oz)',
    customization: true,
    estimatedDelivery: '3-5 business days',
    sellerId: 'seller_elena',
    sellerName: 'Elena Rostova',
    averageRating: 4.8,
    reviewsCount: 14,
    tags: ['ceramic', 'cup', 'tea', 'handmade', 'stoneware'],
    status: 'approved',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    images: [
      'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'prod_lavender_candle',
    title: 'Organic Lavender & Wood Wick Soy Candle',
    description: 'Hand-poured candle made from 100% natural organic soy wax. Infused with pure organic lavender and cedarwood essential oils for an earthy, calming scent. Features a natural crackling crackle wood-wick that mimics a tiny cozy fireplace. Poured in a custom hand-pressed re-usable glass jar.',
    category: 'Artisan Scented Candles',
    price: 24,
    discount: 0,
    stock: 25,
    colors: ['Amethyst Glass', 'Amber Glass'],
    materials: ['100% Organic Soy Wax', 'Pure Lavender Essential Oil', 'Natural Cedarwood Oil', 'Crackle Wood Wick'],
    dimensions: '3.5" Height x 2.8" Width (9oz)',
    customization: false,
    estimatedDelivery: '2-4 business days',
    sellerId: 'seller_elena',
    sellerName: 'Elena Rostova',
    averageRating: 4.9,
    reviewsCount: 32,
    tags: ['candle', 'lavender', 'cozy', 'essential oil', 'soy wax'],
    status: 'approved',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    images: [
      'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1596435707261-0a3408378377?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'prod_walnut_board',
    title: 'Live-Edge Hand-Carved Walnut Serving Board',
    description: 'This heirloom-quality serving board is hand-carved from a single piece of sustainably sourced American Walnut wood. Every board features its own distinct natural live edge, grain patterns, and beautiful sapwood colors. Sanded to a silky 320-grit finish and sealed with organic raw beeswax and food-safe mineral oil. Perfect for cheese, charcuterie, or rustic bread.',
    category: 'Heritage Woodcraft',
    price: 110,
    discount: 15,
    stock: 5,
    materials: ['Sustainably harvested Walnut', 'Pure Beeswax', 'Food-safe Mineral Oil'],
    dimensions: '18" Length x 9" Width x 0.8" Thickness',
    customization: true,
    estimatedDelivery: '5-7 business days',
    sellerId: 'seller_marcus',
    sellerName: 'Marcus Vance',
    averageRating: 4.9,
    reviewsCount: 8,
    tags: ['wood', 'charcuterie', 'serving board', 'walnut', 'kitchen'],
    status: 'approved',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    images: [
      'https://images.unsplash.com/photo-1590479593514-998fc0a2bcd3?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'prod_leather_wallet',
    title: 'Saddle-Stitched Vegetable-Tanned Leather Wallet',
    description: 'A minimalist card holder wallet meticulously hand-cut and saddle-stitched using premium Italian vegetable-tanned shoulder leather. Stitched with durable waxed linen thread that will never unravel. Edge-beveled and burnished with natural gum tragacanth for a pristine, glassy edge finish. Features 4 slots and a center cash pocket. Will develop a beautiful dark caramel patina over time.',
    category: 'Handstitched Leather',
    price: 85,
    discount: 5,
    stock: 8,
    colors: ['Whiskey Brown', 'Cognac Tan', 'Midnight Black'],
    materials: ['Italian Vegetable-Tanned Leather', 'Waxed Irish Linen Thread', 'Natural Gum Burnish'],
    dimensions: '4.2" Width x 3.1" Height x 0.2" Depth',
    customization: true,
    estimatedDelivery: '4-6 business days',
    sellerId: 'seller_marcus',
    sellerName: 'Marcus Vance',
    averageRating: 4.7,
    reviewsCount: 19,
    tags: ['leather', 'wallet', 'minimalist', 'saddle-stitch', 'cardholder'],
    status: 'approved',
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    images: [
      'https://images.unsplash.com/photo-1627124089633-5942cfd48ea4?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'prod_indigo_scarf',
    title: 'Organic Indigo Dyed Handwoven Linen Scarf',
    description: 'This lightweight, breathable linen scarf is woven on traditional hand-looms and dyed using a historic fermented Japanese organic indigo vat. Every dip in the blue indigo vat oxidizes in the air to build complex, rich, and durable hues. Features an elegant hand-twisted fringe edge. Perfectly textured to wear in all seasons.',
    category: 'Fiber & Textile Crafts',
    price: 78,
    discount: 0,
    stock: 6,
    materials: ['100% Organic Belgian Linen', 'Natural Fermented Indigo Dye'],
    dimensions: '72" Length x 22" Width',
    customization: false,
    estimatedDelivery: '3-6 business days',
    sellerId: 'seller_aiko',
    sellerName: 'Aiko Tanaka',
    averageRating: 5.0,
    reviewsCount: 11,
    tags: ['indigo', 'scarf', 'linen', 'handwoven', 'dye', 'textile'],
    status: 'approved',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    images: [
      'https://images.unsplash.com/photo-1606744824163-985d376605aa?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80'
    ]
  },
  {
    id: 'prod_brass_necklace',
    title: 'Hammered Raw Brass Geometric Pendant',
    description: 'An elegant geometric pendant cut, hammered, and polished by hand. The surface is subtly planished to catch the light from all angles, creating a beautiful organic twinkle. Anchored by a delicate 14k gold-filled chain that is hypoallergenic and resistant to tarnish. Perfect for layered styles or wearing alone as a minimal statement piece.',
    category: 'Fine Metal & Jewelry',
    price: 95,
    discount: 20,
    stock: 15,
    materials: ['Solid lead-free raw brass', '14k Gold-filled chain and clasp'],
    dimensions: '18" Chain Length; 1.2" Pendant Diameter',
    customization: true,
    estimatedDelivery: '3-5 business days',
    sellerId: 'seller_aiko',
    sellerName: 'Aiko Tanaka',
    averageRating: 4.6,
    reviewsCount: 9,
    tags: ['jewelry', 'necklace', 'pendant', 'brass', 'hammered', 'gold'],
    status: 'approved',
    createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    images: [
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80'
    ]
  }
];

export async function seedDatabase() {
  try {
    const categoriesCol = collection(db, 'categories');
    const categoriesSnapshot = await getDocs(categoriesCol);
    
    if (categoriesSnapshot.empty) {
      console.log('Seeding categories...');
      const batch = writeBatch(db);
      SEED_CATEGORIES.forEach((cat) => {
        const docRef = doc(db, 'categories', cat.id);
        batch.set(docRef, cat);
      });
      await batch.commit();
      console.log('Categories seeded!');
    }

    const usersCol = collection(db, 'users');
    const usersSnapshot = await getDocs(usersCol);
    if (usersSnapshot.empty) {
      console.log('Seeding mock sellers...');
      const batch = writeBatch(db);
      SEED_SELLERS.forEach((seller) => {
        const docRef = doc(db, 'users', seller.uid);
        batch.set(docRef, seller);
      });
      await batch.commit();
      console.log('Sellers seeded!');
    }

    const productsCol = collection(db, 'products');
    const productsSnapshot = await getDocs(productsCol);
    if (productsSnapshot.empty) {
      console.log('Seeding products...');
      const batch = writeBatch(db);
      SEED_PRODUCTS.forEach((prod) => {
        const docRef = doc(db, 'products', prod.id);
        batch.set(docRef, prod);
      });
      await batch.commit();
      console.log('Products seeded!');
    }
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}

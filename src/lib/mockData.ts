// ============================================================
// Strand & Co. by JACOH — Mock Data (Full Catalog matching UI design)
// ============================================================

export interface ProductVariant {
  id: string;
  label: string;
  price: number;
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  brand?: string;
  description: string;
  ingredients?: string;
  category: 'Shampoo' | 'Conditioner' | 'Oils' | 'Styling' | 'Tools';
  price: number;
  sku: string;
  weight: string;
  images: string[];
  stock: number;
  hasVariants?: boolean;
  variants: ProductVariant[];
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  createdAt: string;
  totalOrders: number;
  totalSpent: number;
}

export interface OrderItem {
  productId: string;
  productName: string;
  variant: string;
  qty: number;
  price: number;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  items: OrderItem[];
  subtotal: number;
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  paymentMethod: 'GCash';
  gcashRef: string;
  deliveryAddress: string;
  createdAt: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'staff';
  lastLogin: string;
}

export interface InventoryItem {
  productId: string;
  sku: string;
  currentStock: number;
  reorderLevel: number;
  lastRestocked: string;
  status: 'ok' | 'low' | 'critical';
}

// ─── Complete 27 Products from Screenshots ────────────────────

export const mockProducts: Product[] = [
  // ── ROW 1 ──
  {
    id: 'prod-001',
    name: 'Argan Repair Shampoo',
    description: 'Infused with precious Moroccan argan oil to nourish, renew, and soften dry, brittle hair from root to tip.',
    ingredients: 'Aqua (Water), Sodium C14-16 Olefin Sulfonate, Cocamidopropyl Betaine, Argania Spinosa (Argan) Kernel Oil, Hydrolyzed Silk, Panthenol (Pro-Vitamin B5), Glycerin, Citric Acid.',
    category: 'Shampoo',
    price: 499,
    sku: 'STR-SH-001',
    weight: '250ml',
    stock: 35,
    hasVariants: true,
    images: [
      '/products/argan-repair-shampoo.webp',
    ],
    variants: [
      { id: 'v1', label: '250ml', price: 499, stock: 20 },
      { id: 'v2', label: '500ml', price: 899, stock: 15 },
    ],
  },
  {
    id: 'prod-002',
    name: 'Tea Tree Scalp Shampoo',
    description: 'Purifying tea tree and aloe vera formula designed to calm irritated scalp and control excess oil naturally.',
    ingredients: 'Aqua (Water), Sodium Lauroyl Methyl Isethionate, Melaleuca Alternifolia (Tea Tree) Leaf Oil, Aloe Barbadensis Leaf Juice, Mentha Piperita (Peppermint) Oil, Panthenol, Glycerin.',
    category: 'Shampoo',
    price: 199,
    sku: 'STR-SH-002',
    weight: '300ml',
    stock: 42,
    hasVariants: true,
    images: [
      '/products/tea-tree-scalp-shampoo.webp',
    ],
    variants: [
      { id: 'v1', label: '300ml', price: 199, stock: 25 },
      { id: 'v2', label: '500ml', price: 349, stock: 17 },
    ],
  },
  {
    id: 'prod-003',
    name: 'Keratin Smooth Shampoo',
    description: 'Salon-grade keratin complex that tames flyaways, combats humidity, and locks in a silky glossy finish.',
    ingredients: 'Aqua (Water), Cocamidopropyl Betaine, Hydrolyzed Keratin, Argania Spinosa Kernel Oil, Silk Amino Acids, Panthenol, Tocopherol (Vitamin E), Citric Acid.',
    category: 'Shampoo',
    price: 279,
    sku: 'STR-SH-003',
    weight: '250ml',
    stock: 28,
    hasVariants: true,
    images: [
      '/products/keratin-smooth-shampoo.avif',
    ],
    variants: [
      { id: 'v1', label: '250ml', price: 279, stock: 18 },
      { id: 'v2', label: '500ml', price: 499, stock: 10 },
    ],
  },
  {
    id: 'prod-004',
    name: 'Argan Repair Conditioner',
    description: 'Deep moisture detangling conditioner that restores elasticity and shine to chemically treated strands.',
    ingredients: 'Aqua (Water), Cetearyl Alcohol, Behentrimonium Chloride, Argania Spinosa (Argan) Kernel Oil, Butyrospermum Parkii (Shea) Butter, Panthenol, Tocopherol (Vitamin E).',
    category: 'Conditioner',
    price: 349,
    sku: 'STR-CD-001',
    weight: '250ml',
    stock: 30,
    hasVariants: true,
    images: [
      '/products/argan-repair-conditioner.avif',
    ],
    variants: [
      { id: 'v1', label: '250ml', price: 349, stock: 18 },
      { id: 'v2', label: '500ml', price: 629, stock: 12 },
    ],
  },

  // ── ROW 2 ──
  {
    id: 'prod-005',
    name: 'Coconut Moisture Conditioner',
    description: 'Ultra-creamy coconut milk formula that infuses coarse hair with long-lasting hydration and tropical scent.',
    ingredients: 'Aqua (Water), Cetearyl Alcohol, Cocos Nucifera (Coconut) Oil, Cocos Nucifera Fruit Extract, Stearamidopropyl Dimethylamine, Glycerin, Panthenol, Tocopherol.',
    category: 'Conditioner',
    price: 549,
    sku: 'STR-CD-002',
    weight: '300ml',
    stock: 24,
    hasVariants: true,
    images: [
      '/products/coconut-moisture-conditioner.avif',
    ],
    variants: [
      { id: 'v1', label: '300ml', price: 549, stock: 14 },
      { id: 'v2', label: '500ml', price: 899, stock: 10 },
    ],
  },
  {
    id: 'prod-006',
    name: 'Castor and Jojoba Hair Oil',
    description: 'Cold-pressed dual elixir packed with ricinoleic acid and vitamin E for root stimulation and split end repair.',
    ingredients: '100% Pure Cold-Pressed Ricinus Communis (Castor) Seed Oil, Simmondsia Chinensis (Jojoba) Seed Oil, Tocopherol (Vitamin E).',
    category: 'Oils',
    price: 299,
    sku: 'STR-OL-001',
    weight: '100ml',
    stock: 50,
    hasVariants: true,
    images: [
      '/products/castor-jojoba-oil.jpg',
    ],
    variants: [
      { id: 'v1', label: '100ml', price: 299, stock: 30 },
      { id: 'v2', label: '200ml', price: 529, stock: 20 },
    ],
  },
  {
    id: 'prod-007',
    name: 'Rosemary Growth Oil',
    description: 'Targeted scalp drops infused with pure rosemary essential oil to encourage thicker, denser new growth.',
    ingredients: 'Rosmarinus Officinalis (Rosemary) Leaf Oil, Mentha Piperita (Peppermint) Oil, Ricinus Communis (Castor) Seed Oil, Simmondsia Chinensis (Jojoba) Seed Oil, Tocopherol.',
    category: 'Oils',
    price: 249,
    sku: 'STR-OL-002',
    weight: '50ml',
    stock: 45,
    hasVariants: true,
    images: [
      '/products/rosemary-growth-oil.jpg',
    ],
    variants: [
      { id: 'v1', label: '50ml', price: 249, stock: 25 },
      { id: 'v2', label: '100ml', price: 449, stock: 20 },
    ],
  },
  {
    id: 'prod-008',
    name: 'Sea Salt Texture Spray',
    description: 'Creates effortless beachy waves and matte volume with natural mineral salt and kelp extract.',
    ingredients: 'Aqua (Water), Maris Sal (Sea Salt), Magnesium Sulfate, Aloe Barbadensis Leaf Juice, Macrocystis Pyrifera (Kelp) Extract, Glycerin, PEG-40 Hydrogenated Castor Oil.',
    category: 'Styling',
    price: 349,
    sku: 'STR-ST-001',
    weight: '150ml',
    stock: 22,
    hasVariants: true,
    images: [
      '/products/sea-salt-spray.webp',
    ],
    variants: [
      { id: 'v1', label: '150ml', price: 349, stock: 22 },
    ],
  },

  // ── ROW 3 ──
  {
    id: 'prod-009',
    name: 'Matte Styling Clay',
    description: 'High-hold styling clay crafted for textured, reworkable separation without unwanted shine or flaking.',
    ingredients: 'Kaolin Clay, Bentonite, Cera Alba (Beeswax), Butyrospermum Parkii (Shea) Butter, Simmondsia Chinensis (Jojoba) Seed Oil, Tocopherol.',
    category: 'Styling',
    price: 299,
    sku: 'STR-ST-002',
    weight: '75g',
    stock: 33,
    hasVariants: true,
    images: [
      '/products/matte-styling-clay.jpg',
    ],
    variants: [
      { id: 'v1', label: '75g', price: 299, stock: 20 },
      { id: 'v2', label: '150g', price: 499, stock: 13 },
    ],
  },
  {
    id: 'prod-010',
    name: 'Curl Defining Cream',
    description: 'Argan oil infused leave-in cream that activates curl memory, quenches frizz, and delivers soft bounce.',
    ingredients: 'Aqua (Water), Cetearyl Alcohol, Argania Spinosa (Argan) Kernel Oil, Polyquaternium-11, Hydrolyzed Vegetable Protein, Panthenol, Tocopherol.',
    category: 'Styling',
    price: 899,
    sku: 'STR-ST-003',
    weight: '200ml',
    stock: 19,
    hasVariants: true,
    images: [
      '/products/curl-defining-cream.jpg',
    ],
    variants: [
      { id: 'v1', label: '200ml', price: 899, stock: 19 },
    ],
  },
  {
    id: 'prod-011',
    name: 'Wide-Tooth Wooden Comb',
    description: 'Crafted from sustainable polished sandalwood to effortlessly glide through wet or dry hair without snagging.',
    ingredients: '100% Sustainably Sourced Natural Sandalwood, hand-polished smooth finish.',
    category: 'Tools',
    price: 199,
    sku: 'STR-TL-001',
    weight: 'One size',
    stock: 60,
    hasVariants: false,
    images: [
      '/products/wide-tooth-wooden-comb.webp',
    ],
    variants: [],
  },
  {
    id: 'prod-012',
    name: 'Boar Bristle Brush',
    description: 'Natural bristles distribute scalp oils downward for smooth cuticles, reduced static, and a natural gloss.',
    ingredients: '100% Natural Boar Bristles, Ball-Tipped Nylon Pins, Ergonomic Beechwood Handle.',
    category: 'Tools',
    price: 499,
    sku: 'STR-TL-002',
    weight: 'One size',
    stock: 28,
    hasVariants: false,
    images: [
      '/products/boar-bristle-brush.jpg',
    ],
    variants: [],
  },

  // ── ROW 4 ──
  {
    id: 'prod-013',
    name: 'Ionic Hair Blower',
    description: 'Salon-power brushless motor with negative ion generator for ultra-fast drying without heat damage.',
    ingredients: 'Tourmaline-Ceramic Heating Element, Ionic Generator, Heat-Resistant ABS Housing.',
    category: 'Tools',
    price: 1299,
    sku: 'STR-TL-003',
    weight: 'One size',
    stock: 15,
    hasVariants: false,
    images: [
      '/products/ionic-hair-blower.webp',
    ],
    variants: [],
  },
  {
    id: 'prod-014',
    name: 'Ceramic Flat Iron',
    description: 'Floating tourmaline ceramic plates with smart heat sensors for pin-straight glass hair in single passes.',
    ingredients: '1-inch Floating Tourmaline-Ceramic Plates, PTC Fast-Heat Core, Swivel Cord.',
    category: 'Tools',
    price: 1099,
    sku: 'STR-TL-004',
    weight: 'One size',
    stock: 12,
    hasVariants: false,
    images: [
      '/products/ceramic-flat-iron.webp',
    ],
    variants: [],
  },
  {
    id: 'prod-015',
    name: '25mm Curling Wand',
    description: 'Infrared titanium barrel that heats in 30 seconds for lasting beach waves and glamorous curls.',
    ingredients: '25mm Ceramic-Coated Barrel, Cool-Tip Insulated End, Heat-Resistant Stand.',
    category: 'Tools',
    price: 1899,
    sku: 'STR-TL-005',
    weight: 'One size',
    stock: 16,
    hasVariants: false,
    images: [
      '/products/curling-wand-25mm.webp',
    ],
    variants: [],
  },
  {
    id: 'prod-016',
    name: 'Silicone Scalp Massager',
    description: 'Soft silicone bristles stimulate microcirculation, exfoliate dandruff, and lather shampoo luxuriously.',
    ingredients: '100% Food-Grade Soft Silicone Bristles, Ergonomic ABS Non-Slip Grip Handle.',
    category: 'Tools',
    price: 199,
    sku: 'STR-TL-006',
    weight: 'One size',
    stock: 55,
    hasVariants: false,
    images: [
      '/products/silicone-scalp-massager.jpg',
    ],
    variants: [],
  },

  // ── ROW 5 ──
  {
    id: 'prod-017',
    name: 'Violet Blonde Shampoo',
    description: 'Bright purple pigment neutralizes brassy yellow tones in highlighted, blonde, or platinum strands.',
    ingredients: 'Aqua (Water), Cocamidopropyl Betaine, Sodium Lauroyl Sarcosinate, Acid Violet 43, Hydrolyzed Wheat Protein, Chamomilla Recutita Extract, Panthenol.',
    category: 'Shampoo',
    price: 999,
    sku: 'STR-SH-004',
    weight: '250ml',
    stock: 14,
    hasVariants: true,
    images: [
      '/products/violet-blonde-shampoo.webp',
    ],
    variants: [
      { id: 'v1', label: '250ml', price: 999, stock: 14 },
    ],
  },
  {
    id: 'prod-018',
    name: 'Rice Water Strength Shampoo',
    description: 'Ancient fermented rice water formula reinforced with inositol to reduce hair shedding and breakage.',
    ingredients: 'Aqua (Water), Sodium Cocoyl Isethionate, Zingiber Officinale (Ginger) Root Extract, Biotin, Niacinamide, Caffeine, Panthenol.',
    category: 'Shampoo',
    price: 349,
    sku: 'STR-SH-005',
    weight: '300ml',
    stock: 31,
    hasVariants: true,
    images: [
      '/products/rice-water-strength-shampoo.webp',
    ],
    variants: [
      { id: 'v1', label: '300ml', price: 349, stock: 31 },
    ],
  },
  {
    id: 'prod-019',
    name: 'Shea Curl Conditioner',
    description: 'Raw unrefined African shea butter locks in moisture to define ringlets, coils, and textured spirals.',
    ingredients: 'Aqua (Water), Cetearyl Alcohol, Butyrospermum Parkii (Shea) Butter, Cocos Nucifera (Coconut) Oil, Hibiscus Sabdariffa Flower Extract, Silk Protein.',
    category: 'Conditioner',
    price: 449,
    sku: 'STR-CD-003',
    weight: '300ml',
    stock: 26,
    hasVariants: true,
    images: [
      '/products/shea-curl-conditioner.webp',
    ],
    variants: [
      { id: 'v1', label: '300ml', price: 449, stock: 26 },
    ],
  },
  {
    id: 'prod-020',
    name: 'Biotin Volume Conditioner',
    description: 'Weightless botanical formulation that thickens fine hair strands while keeping roots light and bouncy.',
    ingredients: 'Aqua (Water), Cetearyl Alcohol, Behentrimonium Methosulfate, Hydrolyzed Keratin, Hydrolyzed Collagen, Argania Spinosa Kernel Oil, Panthenol.',
    category: 'Conditioner',
    price: 299,
    sku: 'STR-CD-004',
    weight: '250ml',
    stock: 38,
    hasVariants: true,
    images: [
      '/products/biotin-volume-conditioner.webp',
    ],
    variants: [
      { id: 'v1', label: '250ml', price: 299, stock: 38 },
    ],
  },

  // ── ROW 6 ──
  {
    id: 'prod-021',
    name: 'Argan Gloss Serum',
    description: 'Weightless finishing gloss drops that instantly seal split ends, tame flyaways, and boost radiance.',
    ingredients: 'Camellia Japonica (Tsubaki) Seed Oil, Squalane, Tocopherol (Vitamin E), Rosa Canina Fruit Oil.',
    category: 'Oils',
    price: 699,
    sku: 'STR-OL-003',
    weight: '50ml',
    stock: 25,
    hasVariants: true,
    images: [
      '/products/argan-gloss-serum.webp',
    ],
    variants: [
      { id: 'v1', label: '50ml', price: 699, stock: 25 },
    ],
  },
  {
    id: 'prod-022',
    name: 'Tea Tree Scalp Oil',
    description: 'Targeted soothing drops to relieve dry scalp flaking, irritation, and itchiness with cooling mint.',
    ingredients: 'Cocos Nucifera (Coconut) Oil, Argania Spinosa Kernel Oil, Macadamia Ternifolia Seed Oil, Tocopherol (Vitamin E).',
    category: 'Oils',
    price: 249,
    sku: 'STR-OL-004',
    weight: '30ml',
    stock: 40,
    hasVariants: true,
    images: [
      '/products/tea-tree-scalp-oil.webp',
    ],
    variants: [
      { id: 'v1', label: '30ml', price: 249, stock: 40 },
    ],
  },
  {
    id: 'prod-023',
    name: 'Heat Shield Mist',
    description: 'Thermal protection barrier up to 450°F (230°C) with hydrolyzed silk and plant keratin.',
    ingredients: 'Aqua (Water), Glycerin, Panthenol, Hydrolyzed Silk, Sodium Benzoate, Citric Acid, Fragrance.',
    category: 'Styling',
    price: 1899,
    sku: 'STR-ST-004',
    weight: '150ml',
    stock: 18,
    hasVariants: true,
    images: [
      '/products/heat-shield-mist.webp',
    ],
    variants: [
      { id: 'v1', label: '150ml', price: 1899, stock: 18 },
    ],
  },
  {
    id: 'prod-024',
    name: 'Flexible Hold Styling Gel',
    description: 'Flake-free styling gel that shapes clean sleek buns, pony styles, and defined edges with flexible hold.',
    ingredients: 'Aqua (Water), Ceteareth-25, Glycerin, PEG-7 Glyceryl Cocoate, PVP, Panthenol, Fragrance.',
    category: 'Styling',
    price: 1299,
    sku: 'STR-ST-005',
    weight: '100ml',
    stock: 22,
    hasVariants: true,
    images: [
      '/products/flexible-hold-styling-gel.webp',
    ],
    variants: [
      { id: 'v1', label: '100ml', price: 1299, stock: 22 },
    ],
  },

  // ── ROW 7 ──
  {
    id: 'prod-025',
    name: 'Dyson Airwrap i.d.',
    description: 'Intelligent multi-styler powered by the Coanda effect to curl, shape, smooth, and hide flyaways without heat damage.',
    ingredients: '100% Natural Mulberry Silk Exterior, Gentle Elastic Inner Band.',
    category: 'Tools',
    price: 34900,
    sku: 'STR-TL-007',
    weight: 'One size',
    stock: 5,
    hasVariants: false,
    images: [
      '/products/dyson-airwrap.webp',
    ],
    variants: [],
  },
  {
    id: 'prod-026',
    name: 'T3 AireBrush Duo',
    description: 'Interchangeable hot air blow-dry brush featuring custom blend ceramic surface for smooth, bouncy blowouts.',
    ingredients: 'Ultra-Fine Microfiber (80% Polyester, 20% Polyamide), Button-Loop Closure.',
    category: 'Tools',
    price: 10990,
    sku: 'STR-TL-008',
    weight: 'One size',
    stock: 8,
    hasVariants: false,
    images: [
      '/products/t3-airebrush-duo.webp',
    ],
    variants: [],
  },
  {
    id: 'prod-027',
    name: 'TYMO Ring Hair Straightener Comb',
    description: 'Patented 3D teeth heating comb that straightens wavy or thick textured hair in minutes with anti-scald design.',
    ingredients: 'Ceramic-Coated 3D Heating Teeth, Anti-Scald Outer Frame, 5-Level LED Temperature Control.',
    category: 'Tools',
    price: 3990,
    sku: 'STR-TL-009',
    weight: 'One size',
    stock: 14,
    hasVariants: false,
    images: [
      '/products/tymo-ring-straightener-comb.webp',
    ],
    variants: [],
  },
  {
    id: 'prod-028',
    name: 'Olaplex No. 3 Hair Perfector',
    description: 'At-home bond building hair treatment that reduces breakage and visibly strengthens damaged strands.',
    ingredients: 'Water (Aqua), Bis-Aminopropyl Diglycol Dimaleate, Propylene Glycol, Cetearyl Alcohol, Ascorbic Acid, Tocopheryl Acetate, Aloe Barbadensis Leaf Juice.',
    category: 'Conditioner',
    price: 1650,
    sku: 'STR-CD-006',
    weight: '100ml',
    stock: 25,
    hasVariants: true,
    images: [
      '/products/olaplex-no-3.webp',
    ],
    variants: [
      { id: 'v1', label: '100ml', price: 1650, stock: 15 },
      { id: 'v2', label: '250ml', price: 3200, stock: 10 },
    ],
  },
  {
    id: 'prod-029',
    name: 'Moroccanoil Treatment Original',
    description: 'Iconic argan-oil infused hair treatment that detangles, speeds up drying time, and boosts shine.',
    ingredients: 'Cyclomethicone, Dimethicone, Argania Spinosa (Argan) Kernel Oil, Linum Usitatissimum (Linseed) Seed Extract, Fragrance.',
    category: 'Oils',
    price: 1250,
    sku: 'STR-OL-005',
    weight: '50ml',
    stock: 30,
    hasVariants: true,
    images: [
      '/products/moroccanoil-treatment.jpg',
    ],
    variants: [
      { id: 'v1', label: '50ml', price: 1250, stock: 18 },
      { id: 'v2', label: '100ml', price: 2350, stock: 12 },
    ],
  },
  {
    id: 'prod-030',
    name: 'Olaplex No. 4 Bond Maintenance Shampoo',
    description: 'Highly nourishing, reparative shampoo that leaves hair easier to manage, shinier, and healthier.',
    ingredients: 'Water (Aqua), Sodium Lauroyl Methyl Isethionate, Cocamidopropyl Hydroxysultaine, Bis-Aminopropyl Diglycol Dimaleate, Panthenol, Glycerin.',
    category: 'Shampoo',
    price: 1650,
    sku: 'STR-SH-008',
    weight: '250ml',
    stock: 28,
    hasVariants: true,
    images: [
      '/products/olaplex-no-4.webp',
    ],
    variants: [
      { id: 'v1', label: '250ml', price: 1650, stock: 28 },
    ],
  },
  {
    id: 'prod-031',
    name: 'Color Wow Dream Coat Supernatural Spray',
    description: 'Humidity-proofing anti-frizz treatment spray that leaves hair sleek, glassy, and silky for days.',
    ingredients: 'Water (Aqua), Dipropylene Glycol, Polysilicone-29, Silicone Quaternium-18, Glycerin, Hydrolyzed Keratin, Chamomilla Recutita Flower Extract.',
    category: 'Styling',
    price: 1550,
    sku: 'STR-ST-007',
    weight: '200ml',
    stock: 22,
    hasVariants: true,
    images: [
      '/products/color-wow-dream-coat.webp',
    ],
    variants: [
      { id: 'v1', label: '200ml', price: 1550, stock: 22 },
    ],
  },
  {
    id: 'prod-032',
    name: 'Tangle Teezer The Ultimate Detangler',
    description: 'Ergonomic detangling hairbrush with two-tiered teeth designed for wet or dry hair with minimal breakage.',
    ingredients: 'Patented Two-Tiered Firmflex Polymer Teeth, Ergonomic Polypropylene Handle.',
    category: 'Tools',
    price: 890,
    sku: 'STR-TL-010',
    weight: 'One size',
    stock: 35,
    hasVariants: false,
    images: [
      '/products/tangle-teezer-detangler.jpg',
    ],
    variants: [],
  },
  {
    id: 'prod-033',
    name: 'American Crew Fortifying Shampoo',
    brand: 'American Crew',
    description: 'Daily shampoo for thinning hair. A daily shampoo for thinning hair that removes buildup, refreshes the scalp, and leaves the hair soft and clean.',
    ingredients: 'Aqua/Water/Eau, Sodium Laureth Sulfate, Disodium Cocoamphodiacetate, Cocamidopropyl Betaine, Sodium Chloride, PVP, Citric Acid, Sodium Glycolate, Keratin Amino Acids, Panthenol, Polyquaternium-10, Menthol, Hydrolyzed Vegetable Protein PG-Propyl Silanetriol, PEG-12 Dimethicone, Disodium EDTA, Butylene Glycol, Quaternium-22, Triethanolamine, Tocopheryl Acetate, Propylene Glycol, PEG-150 Pentaerythrityl Tetrastearate, Humulus Lupulus (Hops) Flower Extract, PEG-6 Caprylic/Capric Glycerides, Rosmarinus Officinalis (Rosemary) Leaf Extract, Hydrolyzed Hyaluronic Acid, PPG-26-Buteth-26, PEG-40 Hydrogenated Castor Oil, Apigenin, Oleanolic Acid, Biotinoyl Tripeptide-1, Benzophenone-4, Parfum (Fragrance), Limonene, Linalool, Phenoxyethanol, Sodium Benzoate.',
    category: 'Shampoo',
    price: 920.00,
    sku: 'STR-SH-009',
    weight: '250ml',
    stock: 15,
    hasVariants: false,
    images: ['/products/american-crew-fortifying-shampoo.jpg'],
    variants: [],
  },
  {
    id: 'prod-034',
    name: 'American Crew Fortifying Scalp Treatment For Thinning Hair',
    brand: 'American Crew',
    description: 'This leave-in treatment is specially formulated to invigorate the scalp, promoting healthier hair growth while thickening and strengthening each strand. Its lightweight formula enhances hair volume, reduces breakage, and provides a fuller, healthier look without weighing your hair down. Ideal for men looking to improve hair texture and overall scalp health.',
    ingredients: 'Aqua/Water/Eau, Alcohol Denat., Butylene Glycol, Ethoxydiglycol, PEG-60 Hydrogenated Castor Oil, Keratin Amino Acids, Panthenol, Alcohol, Menthol, Hydrolyzed Vegetable Protein PG-Propyl Silanetriol, Humulus Lupulus (Hops) Extract, Tocopheryl Acetate, Rosmarinus Officinalis (Rosemary) Leaf Extract, PPG-26-Buteth-26, Glycerin, PEG-40 Hydrogenated Castor Oil, Swertia Japonica Extract, Silanediol Salicylate, Triethanolamine, Apigenin, Oleanolic Acid, Biotinoyl Tripeptide-1, Parfum (Fragrance), Limonene, Linalool.',
    category: 'Oils',
    price: 2200.00,
    sku: 'STR-OL-006',
    weight: '100ml',
    stock: 15,
    hasVariants: false,
    images: ['/products/american-crew-scalp-treatment.jpg'],
    variants: [],
  },
  {
    id: 'prod-035',
    name: 'American Crew Pomade',
    brand: 'American Crew',
    description: 'Works well for curly hair and provides a modern, flexible alternative to styling gels. Use it to create classic, slicked back looks or for control in any hair type. For medium hold with high shine.',
    ingredients: 'Aqua/Water/Eau, PEG-25 Hydrogenated Castor Oil, Oleth-10, Lanolin, Oleth-20, Diisopropyl Dimer Dilinoleate, Glycerin, Hydroxypropyl Bisstearyldimonium Chloride, Alcohol Denat., PVP, Propylene Glycol, Carthamus Tinctorius (Safflower) Seed Oil, Salvia Officinalis (Sage) Leaf Extract, Panax Ginseng Root Extract, Quillaja Saponaria Bark Extract, Parfum (Fragrance), Linalool, Limonene, Hexyl Cinnamal, Benzyl Salicylate, Alpha-Isomethyl Ionone, Citronellol, Hydroxycitronellal, Geraniol, Citral, Diazolidinyl Urea, Methylparaben, Benzoic Acid, Propylparaben.',
    category: 'Styling',
    price: 860.00,
    sku: 'STR-ST-008',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/american-crew-pomade.jpg'],
    variants: [],
  },
  {
    id: 'prod-036',
    name: 'American Crew Matte Clay',
    brand: 'American Crew',
    description: "Matte Clay's texturizing formula provides a workable medium hold and a silky matte finish that easily helps create a wide range of hairstyles. Ideal for shorter to medium length hair.",
    ingredients: "Aqua/Water/Eau, Kaolin, Petrolatum, Cera Alba/Beeswax/Cire D'abeille, PEG-7 Glyceryl Cocoate, Oleth-10, Cera Carnauba/Copernicia Cerifera (Carnauba) Wax/Cire De Carnauba, Paraffinum Liquidum/Mineral Oil/Huile Minérale, Parfum (Fragrance), Benzyl Alcohol, Citral, Citronellol, Geraniol, Limonene, Linalool, Ethylparaben, Methylparaben, Phenoxyethanol, Sodium Benzoate.",
    category: 'Styling',
    price: 1200.00,
    sku: 'STR-ST-009',
    weight: '85g',
    stock: 15,
    hasVariants: false,
    images: ['/products/american-crew-matte-clay.jpg'],
    variants: [],
  },
  {
    id: 'prod-037',
    name: 'American Crew Cream Pomade',
    brand: 'American Crew',
    description: 'A moisture-rich cream pomade that provides a natural look while taming hair leaving a low shine finish. For light/medium hold with low shine.',
    ingredients: 'Aqua/Water/Eau, Lanolin, Cetyl Alcohol, Glyceryl Stearate, PEG-100 Stearate, Stearic Acid, VP/VA Copolymer, PEG/PPG-17/18 Dimethicone, Potassium Cetyl Phosphate, Panthenol, Parfum (Fragrance), Benzyl Alcohol, Limonene, Citronellol, Geraniol, Linalool, Phenoxyethanol, Methylparaben, Ethylparaben.',
    category: 'Styling',
    price: 1200.00,
    sku: 'STR-ST-010',
    weight: '85g',
    stock: 15,
    hasVariants: false,
    images: ['/products/american-crew-cream-pomade.jpg'],
    variants: [],
  },
  {
    id: 'prod-038',
    name: 'American Crew Heavy Hold Pomade',
    brand: 'American Crew',
    description: 'Heavy hold water based pomade perfect for creating sleek, smooth styles, sculpting and styling. For heavy hold with high shine.',
    ingredients: 'Aqua/Water/Eau, Ceteareth-25, PVP, PEG-7 Glyceryl Cocoate, Glycerin, Propylene Glycol, Oleth-20, Cocamidopropyl Betaine, Decyl Glucoside, PEG-12 Dimethicone, Sodium Lauryl Sulfate, Polysorbate 60, PEG-25 Hydrogenated Castor Oil, Parfum (Fragrance), Linalool, Limonene, Hexyl Cinnamal, Benzyl Salicylate, Alpha-Isomethyl Ionone, Citronellol, Hydroxycitronellal, Geraniol, Citral, Phenoxyethanol, Methylparaben, Ethylparaben.',
    category: 'Styling',
    price: 1200.00,
    sku: 'STR-ST-011',
    weight: '85g',
    stock: 15,
    hasVariants: false,
    images: ['/products/american-crew-heavy-hold-pomade.jpg'],
    variants: [],
  },
  {
    id: 'prod-039',
    name: 'American Crew Fiber',
    brand: 'American Crew',
    description: 'Fiber-like, resinous product helps thicken, texturize and increase fullness to hair. Provides a strong, pliable hold with a matte finish. Works well in shorter hair, 1-3 inches in length. For high hold with low shine.',
    ingredients: 'Aqua/Water/Eau, Lanolin Cera (Lanolin Wax) (Cire De Lanoline), Cetearyl Alcohol, PVP, Tridecyl Stearate, Tribehenin, Propylene Glycol, Alcohol Denat., Tridecyl Trimellitate, Ceteareth-25, PEG-8 Beeswax, PEG-40 Castor Oil, Dipentaerythrityl Hexacaprylate/Hexacaprate, Acrylates/C10-30 Alkyl Acrylate Crosspolymer, Triethanolamine, Tetrasodium EDTA, Parfum (Fragrance), Benzyl Alcohol, Limonene, Citronellol, Geraniol, Linalool, Phenoxyethanol, Ethylparaben, Methylparaben, Caramel, CI 19140 (Yellow 5).',
    category: 'Styling',
    price: 860.00,
    sku: 'STR-ST-012',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/american-crew-fiber.jpg'],
    variants: [],
  },
  {
    id: 'prod-040',
    name: 'American Crew Forming Cream',
    brand: 'American Crew',
    description: 'Easy to use styling cream works well for all hair types. This product also helps hair look thicker and is ideal for easing new users into the potential of styling jar products.',
    ingredients: 'Aqua/Water/Eau, Petrolatum, Cetearyl Alcohol, Bis-Diglyceryl Polyacyladipate-2, Lanolin Cera (Lanolin Wax) (Cire De Lanoline), Steareth-21, PVP, Ceteareth-25, Copernicia Cerifera (Carnauba) Wax (Cire De Carnauba), Propylene Glycol, VP/VA Copolymer, Ozokerite, Paraffinum Liquidum (Mineral Oil) (Huile Minérale), Diethylhexyl Malate, PEG-40 Castor Oil, Alcohol Denat., PEG-10 Soy Sterol, Sucrose, Cereus Grandiflorus (Cactus) Flower Extract, Glycerin, Parfum (Fragrance), Benzyl Salicylate, Limonene, Linalool, Coumarin, Geraniol, Benzyl Benzoate, Hexyl Cinnamal, Citral, Butylphenyl Methylpropional, Hydroxyisohexyl 3-Cyclohexene Carboxaldehyde, Alpha-Isomethyl Ionone, Phenoxyethanol, Ethylparaben, Methylparaben.',
    category: 'Styling',
    price: 1290.00,
    sku: 'STR-ST-013',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/american-crew-forming-cream.jpg'],
    variants: [],
  },
  {
    id: 'prod-041',
    name: 'Argila Amazonia Smooth-Prolonging Shampoo',
    brand: 'Argila Amazonia',
    description: 'Helps extend the life of your straightening treatments. Specially formulated to provide a gentle cleanse, the Argila Smooth-Prolonging Shampoo helping to untangle hair, increase softness and leave hair more manageable. Contains no salts or parabens.',
    ingredients: 'Aqua, Sodium Laureth Sulfate Behenyl Alcohol, Cocamidopropyl Betanine, Cocamide MEA, Disodium Cocamphodiacetate, Glycol Distearate, Peg 90M, Astrocaryum muyumuru seed extract, Phenoxyethanol, Parfum, Hydrolized keratin, Hexyl Cinnamal, CI 19140.',
    category: 'Shampoo',
    price: 2350.00,
    sku: 'STR-SH-010',
    weight: '300ml',
    stock: 15,
    hasVariants: false,
    images: ['/products/argila-smooth-prolonging-shampoo.jpg'],
    variants: [],
  },
  {
    id: 'prod-043',
    name: 'Argila Amazonia Murumuru Sealer Protecting Spray',
    brand: 'Argila Amazonia',
    description: `This heat-activated leave-in harnesses the power of Amazon murumuru oil to naturally strengthen the lipid barrier of the hair, which helps keep Argila Amazonia treated hair smooth and supple. The Argila Murumuru Sealer Protecting Spray also provides hydration, while protecting hair from environmental damage.

Prolong Your Treatment
Part of the special home care line specially formulated to extend the life of your Argila smoothing treatment. Best used as aftercare for Argila Amazonia Unidose Smoothing Kit.
Argila Amazonia is a revolutionary hair-straightening system that provides long-lasting results. Using all natural ingredients from the Amazon, such as white clay and murumuru oil, Argila Amazonia leaves hair smooth, shiny and silky soft.
All Argila Amazonia products are formulated free of formaldehyde, parabens, ammonia or any other chemical that could be considered harmful.`,
    ingredients: 'Aqua, Glycerin, Allum Cepa extract, Propylene Glycol, Astrocaryum murmur seed butter, Urea, Parfum Amodimethicone, Phenoxythenanol, Kaolin, Caprylyl Glycol, C11-15 Pareth-7, Laureth-9, Trideceth-12 Dissodium Edta, Methylisothiazolinone, Benzyl Salicytate, Hexyl Cinnamal, Limonene, Linalool.',
    category: 'Styling',
    price: 1195.00,
    sku: 'STR-ST-014',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/argila-murumuru-sealer-spray.jpg'],
    variants: [],
  },
  {
    id: 'prod-044',
    name: 'Argila Amazonia Smooth-Prolonging Shampoo And Mask Duo',
    brand: 'Argila Amazonia',
    description: `Argila Amazonia Smooth-Prolonging Shampoo 300ml
Helps extend the life of your straightening treatments. Specially formulated to provide a gentle cleanse, the Argila Smooth-Prolonging Shampoo helping to untangle hair, increase softness and leave hair more manageable. Contains no salts or parabens.
Argila Amazonia Smooth-Prolonging Mask 250ml
Enriched with white clay and natural murumuru oil, the Argila Smooth-Prolonging Mask reconstructs hair from the inside out. It improves hair vitality, intensifies softness, and reduces frizz. The mask acts gradually, extending the duration of the straightening treatment.

Prolong Your Treatment
Part of the special home care line specially formulated to extend the life of your Argila smoothing treatment. Best used as aftercare for Argila Amazonia Unidose Smoothing Kit.
Argila Amazonia is a revolutionary hair-straightening system that provides long-lasting results. Using all natural ingredients from the Amazon, such as white clay and murumuru oil, Argila Amazonia leaves hair smooth, shiny and silky soft.
All Argila Amazonia products are formulated free of formaldehyde, parabens, ammonia or any other chemical that could be considered harmful.`,
    ingredients: `Argila Amazonia Smooth-Prolonging Shampoo
Aqua, Sodium Laureth Sulfate Behenyl Alcohol, Cocamidopropyl Betanine, Cocamide MEA, Disodium Cocamphodiacetate, Glycol Distearate, Peg 90M, Astrocaryum muyumuru seed extract, Phenoxyethanol, Parfum, Hydrolized keratin, Hexyl Cinnamal, CI 19140.
Argila Amazonia Smooth-Prolonging Mask
Aqua, Cetearyl, Alcohol, Peg -90M, Propylene Glycol, Paraffinum, Liquidium, Astrocaryum Murumuru seed butter, Hydrolyzed Keratin, Creatine Guar, Hydroxypropyltriminium Chloride, Phenoxytamol, Parfum, Kaolin, Caprylyl Glycol, Benhentrimonium Chloride, Dissodium Edta, Octadecyl, Di-Y-Butyl, Hydroxyhydrocinnamate, Lactic acid, Lonalol, CI 19140.`,
    category: 'Shampoo',
    price: 5340.00,
    sku: 'STR-SH-011',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/argila-shampoo-mask-duo.jpg'],
    variants: [],
  },
  {
    id: 'prod-046',
    name: 'Argila Amazonia Smooth-Prolonging Mask 1000ml',
    brand: 'Argila Amazonia',
    description: `Enriched with white clay and natural murumuru oil, the Argila Smooth-Prolonging Mask reconstructs hair from the inside out. It improves hair vitality, intensifies softness, and reduces frizz. The mask acts gradually, extending the duration of the straightening treatment.

Prolong Your Treatment
Part of the special home care line specially formulated to extend the life of your Argila smoothing treatment. Best used as aftercare for Argila Amazonia Unidose Smoothing Kit.
Argila Amazonia is a revolutionary hair-straightening system that provides long-lasting results. Using all natural ingredients from the Amazon, such as white clay and murumuru oil, Argila Amazonia leaves hair smooth, shiny and silky soft.
All Argila Amazonia products are formulated free of formaldehyde, parabens, ammonia or any other chemical that could be considered harmful.`,
    ingredients: 'Aqua, Cetearyl, Alcohol, Peg -90M, Propylene Glycol, Paraffinum, Liquidium, Astrocaryum Murumuru seed butter, Hydrolyzed Keratin, Creatine Guar, Hydroxypropyltriminium Chloride, Phenoxytamol, Parfum, Kaolin, Caprylyl Glycol, Benhentrimonium Chloride, Dissodium Edta, Octadecyl, Di-Y-Butyl, Hydroxyhydrocinnamate, Lactic acid, Lonalol, CI 19140.',
    category: 'Conditioner',
    price: 8300.00,
    sku: 'STR-CD-008',
    weight: '1000ml',
    stock: 15,
    hasVariants: false,
    images: ['/products/argila-smooth-prolonging-mask-1000ml.jpg'],
    variants: [],
  },
  {
    id: 'prod-047',
    name: 'BaByliss Pro Dry And Straighten Hair Straightener 38mm',
    brand: 'BaByliss',
    description: 'Introducing the BaByliss Dry and Straighten Hair Straightener 38mm, perfect for all hair types. Featuring EP TECHNOLOGY plates (38mm x 120mm) and an exclusive ventilation system, it ensures smooth, shiny results. The Advanced Heat Management System™ provides immediate heat-up with 5 temperature settings (115°C to 230°C) for precise control. Achieve salon-quality straightening effortlessly with this high-performance styler.',
    category: 'Tools',
    price: 9300.00,
    sku: 'STR-TL-011',
    weight: '38mm',
    stock: 15,
    hasVariants: false,
    images: ['/products/babyliss-dry-straighten-38mm.jpg'],
    variants: [],
  },
  {
    id: 'prod-048',
    name: 'BaByliss Pro Sleek Expert Styler 24mm',
    brand: 'BaByliss',
    description: 'Introducing the BaByliss Sleek Expert Styler 24mm, your ultimate styling tool for perfect hair. This advanced styler features EP TECHNOLOGY plates measuring 24mm x 120mm, providing an exceptional surface for smooth, shiny results. Its curved design also creates perfect curls.',
    category: 'Tools',
    price: 9300.00,
    sku: 'STR-TL-012',
    weight: '24mm',
    stock: 15,
    hasVariants: false,
    images: ['/products/babyliss-sleek-expert-24mm.jpg'],
    variants: [],
  },
  {
    id: 'prod-049',
    name: 'BaByliss Pro Elipsis 3000 Styler',
    brand: 'BaByliss',
    description: `Straighten, wave or curl with maximum ease and effectiveness.
The BaByliss Elipsis 3000 Styler offers superior styling with its wide plates, rapid heat-up, and advanced ceramic heating. Featuring up to 230°C, FullWave Thermal Science, and IonMultiplier Technology, it delivers fast, shiny results for all hair types. Includes a 2.70 m swivel cord and silicone heat mat for convenience.`,
    category: 'Tools',
    price: 11900.00,
    sku: 'STR-TL-013',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/babyliss-elipsis-3000.jpg'],
    variants: [],
  },
  {
    id: 'prod-050',
    name: 'BaByliss Pro Elipsis 3100 Styler',
    brand: 'BaByliss',
    description: `Professional styler: straighten, wave and curl!
Professional hair straightener with metal plates coated with advanced technology EP 5.0. Strengthens the prevention of hair friction for even more softness.`,
    category: 'Tools',
    price: 11900.00,
    sku: 'STR-TL-014',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/babyliss-elipsis-3100.jpg'],
    variants: [],
  },
  {
    id: 'prod-051',
    name: 'BaByliss Pro Ultra Curl Styler 25mm',
    brand: 'BaByliss',
    description: `Create perfect curls with only 1 hand in 1 smooth stroke
The BaByliss Ultra Curl Styler 25mm is a high technology tool and perfectly suitable for all hair types and styles.`,
    category: 'Tools',
    price: 8000.00,
    sku: 'STR-TL-015',
    weight: '25mm',
    stock: 15,
    hasVariants: false,
    images: ['/products/babyliss-ultra-curl-25mm.jpg'],
    variants: [],
  },
  {
    id: 'prod-052',
    name: 'BaByliss Pro Bambino Travel Dryer',
    brand: 'BaByliss',
    description: 'The Bambino nomadic hairdryer was created for hairdressers who wish to travel "light", with the strict minimum but without skipping their blow drying. It is ultra powerful and ultra compact! 1200W of power for only 12.5cm.',
    category: 'Tools',
    price: 3500.00,
    sku: 'STR-TL-016',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/babyliss-bambino-dryer.jpg'],
    variants: [],
  },
  {
    id: 'prod-053',
    name: 'BaByliss Pro Crimp 15',
    brand: 'BaByliss',
    description: 'BaByliss Pro Crimp 15 crimper is an excellent professional tool that offers a wide range of uses and range of temperature adjustments. Such a tool, of course, will be perfect for additional root volume and fashionable hairstyles.',
    category: 'Tools',
    price: 5900.00,
    sku: 'STR-TL-017',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/babyliss-crimp-15.jpg'],
    variants: [],
  },
  {
    id: 'prod-054',
    name: 'Brazilian Blowout Acai Anti-Frizz Shampoo With Color Guard 350ml',
    brand: 'Brazilian Blowout',
    description: `Now with next generation color protecting technologies, the Brazilian Blowout Acai Anti-Frizz Shampoo thoroughly cleanses the hair and promotes optimal smoothness while helping keep your treatment and color looking fresh-from-the-salon. An exclusive Brazilian Super-Nutrient Complex infuses the hair with a rich source of amino acids to help strengthen while locking in moisture and locking out humidity. The end result is frizz free-radiant, hair and noticeably better retention of the Brazilian Blowout treatment and color services.*
*When used regularly with Brazilian Blowout Anti-Frizz Conditioner with Color Guard and Brazilian Blowout Ionic Bonding Spray.`,
    ingredients: 'Water (Aqua), Sodium Lauroyl Sarcosinate, Cocamidopropyl Betaine, Cocamidopropyl Hydroxysultaine, Sodium Cocoyl Isethionate, Cocamide MIPA, Quaternium-80, Hydroxypropyl Guar Hydroxypropyltrimonium Chloride, Quaternium-95, Amaranthus Caudatus Seed Extract, Ceratonia Siliqua (Carob) Seed Extract, Euterpe Oleracea Fruit Extract, Sodium PCA, Sodium Lactate, Arginine, Aspartic Acid, PCA, Glycine, Alanine, Serine, Valine, Proline, Threonine, Isoleucine, Histidine, Phenylalanine, Guar Hydroxypropyltrimonium Chloride, Hydrolyzed Soy Protein, Glycerin, Zea Mays (Corn) Starch, Polyquaternium-16, Propanediol, Lactic Acid, Disodium EDTA, Phenoxyethanol, Chlorphenesin, Caprylyl Glycol, Citronellol, Limonene, Linalool, Fragrance (Parfum).',
    category: 'Shampoo',
    price: 2860.00,
    sku: 'STR-SH-012',
    weight: '350ml',
    stock: 15,
    hasVariants: false,
    images: ['/products/brazilian-blowout-shampoo.jpg'],
    variants: [],
  },
  {
    id: 'prod-055',
    name: 'Brazilian Blowout Acai Anti-Frizz Conditioner With Color Guard 350ml',
    brand: 'Brazilian Blowout',
    description: `Now with next generation color protecting technologies, the Brazilian Blowout Acai Anti-Frizz Conditioner infuses the hair with vital moisture and nutrients needed to maintain smooth, strong strands while keeping your treatment and color looking salon fresh.
An exclusive Brazilian Super-Nutrient Complex fortifies and repairs the hair while locking in moisture and locking out humidity. The end result is soft, frizz-free, radiant hair and noticeably better retention of the Brazilian Blowout treatment and color services*.
*When used regularly with Brazilian Blowout Acai Anti-Frizz Shampoo with Color Guard and Brazilian Blowout Ionic Bonding Spray.`,
    ingredients: 'Water (Aqua), Cetearyl Alcohol, Behentrimonium Chloride, Dimethicone, Amodimethicone, Cetyl Alcohol, Hydrolyzed Keratin, Arginine, Glycine, Alanine, Serine, Valine, Proline, Threonine, Isoleucine, Mistidine, Phenylalanine, Sodium PCA, Sodium Lactate, Aspartic Acid, PCA, Polyquaternium-7, Stearyl Alcohol, Cetrimonium Bromide, Cetrimonium Chloride, Hyroxypropyl Guar Hydroxypropyltrimonium Chloride, Trideceth-12, Citric Acid, Theobroma Cacao (Cocoa) Seed Butter, Euterpe Oleracea Fruit Extract, Myrciaria Dubia Fruit Extract, Bixa Oreliana Seed Extract, Phenoxyethanol, Caprylyl Glycol, Ethylhexylglycerin, Hexylene Glycol, DMDM Hydrantoin, Fragrance (Parfum).',
    category: 'Conditioner',
    price: 3000.00,
    sku: 'STR-CD-009',
    weight: '350ml',
    stock: 15,
    hasVariants: false,
    images: ['/products/brazilian-blowout-conditioner.jpg'],
    variants: [],
  },
  {
    id: 'prod-056',
    name: 'Brazilian Blowout Acai Brazilian Dry Oil 100ml',
    brand: 'Brazilian Blowout',
    description: 'The Brazilian Blowout Acai Brazilian Dry Oil is a fast-absorbing, lightweight oil that can be used daily to smooth, reconstruct and improve the health of all hair types. An exclusive Brazilian Super-Nutrient Complex works to strengthen the hair, reconstructing and smoothing even the most damaged strands without weighing hair down. Adds brilliant shine. Reduces drying time and leaves no residue or build up. Will not alter color. The end result is beautiful, frizz-free radiant hair.',
    ingredients: 'Water (Aqua), PPG-3 Benzyl Ether Myristate, Cyclopentasiloxane Dimethicone, Cetearyl Alcohol, Behentrimoniumchloride, Panthenol, Hydrolyzed Keratin, Arginine, Glycine, Alanine, Serine, Valine, Proline, Threonine, Isoleucine, Mistidine, Phenylalanine, Sodium PCA, Sodium Lactate, Aspartic Acid, PCA, Theobroma Cacao (Cocoa) Seed butter, Euterpe Oleracea Fruit Extract, Myrciaria Dubia Fruit Extract, Bixa Orellana Seed Extract, VP/DMAPA/Acrylates Copolymer, Cetrimonium Chloride, Phenoxyethanol, Caprylyl Glycol, Ethylhexlglycer, Hexylene Glycol, Polyaminopropyl Biguanide, Fragrance (Parfum).',
    category: 'Oils',
    price: 2150.00,
    sku: 'STR-OL-007',
    weight: '100ml',
    stock: 15,
    hasVariants: false,
    images: ['/products/brazilian-blowout-dry-oil.jpg'],
    variants: [],
  },
  {
    id: 'prod-057',
    name: 'Brazilian Blowout Acai Ionic Bonding Spray 100ml',
    brand: 'Brazilian Blowout',
    description: `The professional Brazilian Blowout Acai Ionic Bonding Spray is a color-safe, residue-free protective system specially formulated to effectively seal the cuticle, promoting optimum longevity of Brazilian Blowout smoothing treatments for the look and feel of week one results up to week ten.*
*When used a minimum of once a week along with Brazilian Blowout Acai Anti-Frizz Shampoo with Color Guard and Brazilian Blowout Anti-Frizz Conditioner with Color Guard.`,
    ingredients: 'Cyclotetrasiloxane, Water (Aqua), Cyclopentasiloxane, PPG-3 Benzyl Ether Myristate, Trimethylsiloxyamodimethicone, Panthenol, Dimethiconol, Lysine Carboxymethyl Cysteinate, Creatine, Algae extract, Polyacrylamidopropyltrimonium Chloride, C11-15 Pareth-7, C12-16 Pareth-9, Behentrimonium Chloride, Trideceth-12, Lactic Acid, Polyquaternium-37, Propylene Glycol Dicaprylate/Dicaprate, Trideceth-6, Cocos Nucifera (Coconut) Oil, Cetrimonium Chloride, Cinnamal, Glycolic Acid, Hexyl Cinnamal, Butylphenyl Methylpropional, Alpha Isoemethyl Ionone, Amyl Cinnamal, Hexl Salicylate, Citronellol, Coumarin, Eugenol, Hydroxysohexyl 3-Cyclohexene Carboxaldehyde, Linalool, Benzyl Salicylate, Butylene Glycol, Propylene Glycol, Glycerin, Disodium EDTA, Phenoxythanol, Chlorphenesin, Caprylyl Glycol, Fragrance (Parfum), Yellow 6 (CI 15985).',
    category: 'Styling',
    price: 2500.00,
    sku: 'STR-ST-016',
    weight: '100ml',
    stock: 15,
    hasVariants: false,
    images: ['/products/brazilian-blowout-ionic-bonding-spray.jpg'],
    variants: [],
  },
  {
    id: 'prod-058',
    name: 'Brazilian Blowout Protective Thermal Straightening Balm 240ml',
    brand: 'Brazilian Blowout',
    description: `The Brazilian Blowout Protective Thermal Straightening Balm is a powerful, heat activated, humidity resistant formulation that straightens waves/curls and tames frizz while protecting hair from heat styling and environmental stresses.
An exclusive Brazilian Super-Nutrient Complex reconstructs and strengthens damaged hair while creating a protective protein layer on the hair shaft to straighten, smooth and seal the cuticle. The end result is straighter, smoother, healthier hair with radiant shine.`,
    ingredients: 'Propylene Glycol, Water (Aqua), Cyclopentasiloxane, Cyclohexaciloxane, Dimethicone, Phenyl Trimethicone, Hexylene Glycol, Dimethiconol, Euterpe Oleracea Fruit Extract, Myrciaria Dubia Fruit Extract, Bixa Orellana Seed Extract, Theobroma Cacao (Cocoa) Seed Butter, Polyacrylamide, C13-14 Isoparaffin, Laureth-7, Phenoxyethanol, Caprylyl Glycol, Ethylhexylglycerin, Fragrance (Parfum), Benzyl Benzoate, Citronelol, Limonene (D&L and DL), Hexylcinnamic Aldehyde, Hexylene Glycol.',
    category: 'Styling',
    price: 2360.00,
    sku: 'STR-ST-017',
    weight: '240ml',
    stock: 15,
    hasVariants: false,
    images: ['/products/brazilian-blowout-thermal-balm.jpg'],
    variants: [],
  },
  {
    id: 'prod-059',
    name: 'Brazilian Blowout Acai Daily Smoothing Serum 240ml',
    brand: 'Brazilian Blowout',
    description: `Brazilian Blowout Acai Daily Smoothing Serum is a unique leave-in styling protectant that smooths, conditions and detangles while protecting the hair from thermal styling and environmental damage.
An exclusive Brazilian Super-Nutrient Complex infuses the hair with a rich source of amino acids to help strengthen and reconstruct while locking in moisture and locking out humidity. The end result is smooth, frizz-free, radiant hair. Full spectrum UVA/UVB protection.`,
    ingredients: 'Water, PPG 3 Benzyl Ether Myristate, Cyclopentasiloxane, Dimethicone, Cetearyl Alcohol, Behentrimonium Chloride, Panthenol, Hydrolyzed Keratin, Arginine (L Arginine Hydrochloride), Glycine, Alanine, Serine, Valine, Proline, Threonine, Isoleucine, Mistidine, Phenylalanine, Sodium PCA, Sodium Lactate, Aspartic Acid, PCA, Theobroma Cacao (Cocoa) Seed Butter (Cocoa), Euterpe Oleracea (Acai Fruit) Extract, Myrciaria Dubia Fruit Extract, Bixa Orellana (Annatto) Seed Extract, VP Dimethiconylacrylate Copolymer, Cetrimonium Chloride, Phenoxyethanol, Caprylyl Glycol, Ethylhexl Glycerin, Hexylene Glycol, Polyaminopropyl Biguanide, Fragrance',
    category: 'Oils',
    price: 3150.00,
    sku: 'STR-OL-008',
    weight: '240ml',
    stock: 15,
    hasVariants: false,
    images: ['/products/brazilian-blowout-smoothing-serum.jpg'],
    variants: [],
  },
  {
    id: 'prod-060',
    name: 'Brazilian Blowout Deep Conditioning Masque 240ml',
    brand: 'Brazilian Blowout',
    description: `The Brazilian Blowout Deep Conditioning Masque is a creamy rich, intense conditioning formula that reconstructs, strengthens and smooths the hair by coating each strand with an exclusive Brazilian Super-Nutrient Complex.
This complex repairs and fortifies the hair while eliminating frizz, promoting shine and guaranteeing the longest lasting smoothing result.`,
    ingredients: 'Water, Cetearyl Alcohol, Behentrimonium Chloride, Phenyl Trimethicone, Amodimethicone, Hydrolyzed Keratin, Arginine (L Arginine Hydrochloride), Glycine, Alanine, Serine, Valine, Proline, Threonine, Isoleucine, Mistidine, Phenylalanine, Sodium PCA, Sodium Lactate, Aspartic Acid, PCA, Theobroma Cacao (Cocoa) Seed Butter (Cocoa), Euterpe Oleracea (Acai Fruit) Extract, Myrciaria Dubia Fruit Extract, Bixa Orellana (Annatto) Seed Extract, VP/Dimethylaminoethylmethacrylate Copolymer, Citric Acid, Disodium EDTA, Phenoxyethanol, Caprylyl Glycol, Ethylhexl Glycerin, Hexylene Glycol, Fragrance',
    category: 'Conditioner',
    price: 3290.00,
    sku: 'STR-CD-010',
    weight: '240ml',
    stock: 15,
    hasVariants: false,
    images: ['/products/brazilian-blowout-deep-masque.jpg'],
    variants: [],
  },
  {
    id: 'prod-061',
    name: 'Brazilian Blowout Acai Anti-Frizz Shampoo And Conditioner Duo',
    brand: 'Brazilian Blowout',
    description: `An exclusive Brazilian Super-Nutrient Complex infuses the hair with a rich source of amino acids to help strengthen while locking in moisture and locking out humidity. The end result is frizz free-radiant, hair and noticeably better retention of the Brazilian Blowout treatment and color services.*
Brazilian Blowout Acai Anti-Frizz Shampoo 350ml
Now with next generation color protecting technologies, the Brazilian Blowout Acai Anti-Frizz Shampoo thoroughly cleanses the hair and promotes optimal smoothness while helping keep your treatment and color looking fresh-from-the-salon.
Brazilian Blowout Acai Anti-Frizz Conditioner 350ml
Now with next generation color protecting technologies, the Brazilian Blowout Acai Anti-Frizz Conditioner infuses the hair with vital moisture and nutrients needed to maintain smooth, strong strands while keeping your treatment and color looking salon fresh.
*When used regularly with Brazilian Blowout Anti-Frizz Shampoo and Conditioner with Color Guard and Brazilian Blowout Ionic Bonding Spray.`,
    ingredients: `Brazilian Blowout Acai Anti-Frizz Shampoo 350ml
Water (Aqua), Sodium Lauroyl Sarcosinate, Cocamidopropyl Betaine, Cocamidopropyl Hydroxysultaine, Sodium Cocoyl Isethionate, Cocamide MIPA, Quaternium-80, Hydroxypropyl Guar Hydroxypropyltrimonium Chloride, Quaternium-95, Amaranthus Caudatus Seed Extract, Ceratonia Siliqua (Carob) Seed Extract, Euterpe Oleracea Fruit Extract, Sodium PCA, Sodium Lactate, Arginine, Aspartic Acid, PCA, Glycine, Alanine, Serine, Valine, Proline, Threonine, Isoleucine, Histidine, Phenylalanine, Guar Hydroxypropyltrimonium Chloride, Hydrolyzed Soy Protein, Glycerin, Zea Mays (Corn) Starch, Polyquaternium-16, Propanediol, Lactic Acid, Disodium EDTA, Phenoxyethanol, Chlorphenesin, Caprylyl Glycol, Citronellol, Limonene, Linalool, Fragrance (Parfum).
Brazilian Blowout Acai Anti-Frizz Conditioner 350ml
Water (Aqua), Cetearyl Alcohol, Behentrimonium Chloride, Dimethicone, Amodimethicone, Cetyl Alcohol, Hydrolyzed Keratin, Arginine, Glycine, Alanine, Serine, Valine, Proline, Threonine, Isoleucine, Mistidine, Phenylalanine, Sodium PCA, Sodium Lactate, Aspartic Acid, PCA, Polyquaternium-7, Stearyl Alcohol, Cetrimonium Bromide, Cetrimonium Chloride, Hyroxypropyl Guar Hydroxypropyltrimonium Chloride, Trideceth-12, Citric Acid, Theobroma Cacao (Cocoa) Seed Butter, Euterpe Oleracea Fruit Extract, Myrciaria Dubia Fruit Extract, Bixa Oreliana Seed Extract, Phenoxyethanol, Caprylyl Glycol, Ethylhexylglycerin, Hexylene Glycol, DMDM Hydrantoin, Fragrance (Parfum).`,
    category: 'Shampoo',
    price: 5860.00,
    sku: 'STR-SH-013',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/brazilian-blowout-duo.jpg'],
    variants: [],
  },
  {
    id: 'prod-062',
    name: 'Denman Baby Brush',
    brand: 'Denman',
    description: `Gentle, luxury hairbrush crafted specifically for delicate infant scalps.
- Beautiful unisex D86 baby brush with extra-soft bristles
- 'Elephant' design from Northern Irish artist, James Baker
- Gentle on the scalp making it perfect for infant hair from newborn to toddler
- Supplied in a luxury gift box for all your gifting needs`,
    category: 'Tools',
    price: 2000.00,
    sku: 'STR-TL-018',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/denman-baby-brush.png'],
    variants: [],
  },
  {
    id: 'prod-063',
    name: 'Denman Detangling Comb - Pink Crush',
    brand: 'Denman',
    description: `The Denman Detangling Comb in Pink Crush is a durable, scratch-proof comb engineered for gentle wet hair care.
- Equipped with rounded teeth for gentle wet detangling
- Ideal for preventing hair damage and breakage during detangling
- Great for distributing shampoo and conditioner
TOP TIP: Always start at the bottom and work your way up when detangling wet hair`,
    category: 'Tools',
    price: 1400.00,
    sku: 'STR-TL-019',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/denman-detangling-comb-pink-crush.jpg'],
    variants: [],
  },
  {
    id: 'prod-064',
    name: 'Denman Detangling & Styling Paddle Brush - Pink Crush',
    brand: 'Denman',
    description: `Versatile 3-in-1 tool designed for longer hair lengths.
- 3-in-1 brush with famous D3 pins for wet curl definition, detangling and fast blow-drying
- Perfect for longer length hair
- Ideal for rapid and smooth blow-drying
- The air-cushioned pad makes it comfortable on the scalp
TOP TIP: Rapid blow-drying to remove excess moisture`,
    category: 'Tools',
    price: 2300.00,
    sku: 'STR-TL-020',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/denman-paddle-brush-pink-crush.jpg'],
    variants: [],
  },
  {
    id: 'prod-065',
    name: 'Denman Tangle Tamer Ultra - Pink Crush',
    brand: 'Denman',
    description: `Built with advanced detangling technology, this paddle brush gently smooths and untangles even the toughest knots, leaving hair silky soft and manageable.
- Ideal for wet and dry detangling
- Perfect size for longer hair lengths
- Great for use on wigs and hair extensions
- Powerful detangler for tackling tough knots
Top Tip: For effective detangling, start brushing hair from the bottom up
Available in L 24cm x W 8.3cm`,
    category: 'Tools',
    price: 2200.00,
    sku: 'STR-TL-021',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/denman-tangle-tamer-ultra-pink-crush.jpg'],
    variants: [],
  },
  {
    id: 'prod-066',
    name: 'Denman The Original Styler 9 Row Large Brush Black/White',
    brand: 'Denman',
    description: 'This black and white 9 Row D4N Original Styler by Denman is the ultimate multi-functional hairbrush. It shapes, defines curls, detangles, and smooths the hair with expert precision and versatility.',
    category: 'Tools',
    price: 1950.00,
    sku: 'STR-TL-022',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/denman-original-styler-9row-black-white.jpg'],
    variants: [],
  },
  {
    id: 'prod-067',
    name: 'Denman Original Styler Brush Medium',
    brand: 'Denman',
    description: `With its iconic British hairbrush design, the Denman D3 styling brush has gained worldwide love and recognition. The sculpted pins offer precise control for creating perfect curls, while the anti-static rubber pad ensures a firm grip and smooth blow-drying for a flawless, polished look.
- Perfect for achieving wet curl definition
- Ideal for blow-drying and precision styling to create a smooth finish
- 7 row size is great for styling medium length hair
- Easy to clean by removing the pad and pins component`,
    category: 'Tools',
    price: 1900.00,
    sku: 'STR-TL-023',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/denman-original-styler-medium.jpg'],
    variants: [],
  },
  {
    id: 'prod-068',
    name: 'Denman Tangle Tamer Brush - Pink',
    brand: 'Denman',
    description: `Perfect for use on wet and dry hair, Denman Tangle Tamer brush feature our unique soft bristle technology. You'll find it simply glides through knots and tangles with ease, leaving your hair feeling smooth, sleek, and entangled. It can also be used with a hairdryer.
- Detangling wet hair
- Detangling all types of dry hair, it can brush out curls and waves
- Perfect for kids, sensitive scalps and those with fragile hair Ideal for wigs and extensions
Available in L 20cm x W 4cm`,
    category: 'Tools',
    price: 1400.00,
    sku: 'STR-TL-024',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/denman-tangle-tamer-pink.jpg'],
    variants: [],
  },
  {
    id: 'prod-069',
    name: 'Denman Shampoo Massager Brush',
    brand: 'Denman',
    description: `This 4-in-1 tool detangles, defines curls, styles, and massages your scalp.
- Compact 4-in-1 brush with 'handy' handle for wet hair detangling, curl definition, styling and scalp massage
- Use with shampoo, conditioner and treatments
- Flexible pins are perfect for an invigorating scalp massage
- Ideal for applying and distributing product throughout the hair
- Perfect for kids, sensitive scalps, and those with fragile hair
- Ideal for those with limited finger dexterity
Top tip: Small for travel but mighty for versatility! Regular scalp massage will encourage hair re-growth`,
    category: 'Tools',
    price: 700.00,
    sku: 'STR-TL-025',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/denman-shampoo-massager.jpg'],
    variants: [],
  },
  {
    id: 'prod-070',
    name: 'Dyson Corrale Hair Straightener - Prussian Blue/Rich Copper',
    brand: 'Dyson',
    description: `The only straightener with flexing plates that shape to gather hair
For less frizz, fewer flyaways*
Less reliance on heat. Without compromising your style.
By shaping to gather your hair, flexing plates give you enhanced styling - with less reliance on heat.
Enhanced styling with cord-free versatility
Up to 30 minutes cord-free styling**, with the thermal performance of a corded machine. And if you need longer, just style with the cable in hybrid charge mode.
*Direct image analysis vs untreated hair
**Exact run time depends on your hair and styling habits.`,
    category: 'Tools',
    price: 32900.00,
    sku: 'STR-TL-026',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/dyson-corrale-prussian-blue.jpg'],
    variants: [],
  },
  {
    id: 'prod-071',
    name: 'Dyson Airwrap i.d. Straight+Wavy Multi-Styler And Dryer - Ceramic Patina/Topaz',
    brand: 'Dyson',
    description: `A personalized multi-styler that uses powerful airflow and controlled heat.
One touch i.d. curl technology program your curls every time.
Dry. Curl. Shape. Smooth and hide flyaways. With no heat damage.
Engineered for straight and wavy hair.
Program your perfect curls. Personalised to you.`,
    category: 'Tools',
    price: 36900.00,
    sku: 'STR-TL-027',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/dyson-airwrap-id-patina.jpg'],
    variants: [],
  },
  {
    id: 'prod-072',
    name: 'Dyson Airwrap Hair Multi-Styler And Dryer Complete Long - Nickel/Copper',
    brand: 'Dyson',
    description: `Dry. Curl. Shape. Smooth and hide flyaways. With no heat damage.
Re-engineered attachments harness enhanced Coanda airflow to create your styles.
Multiple attachments for every style. Barrels to curl and wave in both directions. Brushes to shape and volumise. Powerful blow-dryer that also hides flyaways.
Suitable for all hair lengths. Optimised for hair that's chest length or longer.
Engineered for multiple hair types.`,
    category: 'Tools',
    price: 34900.00,
    sku: 'STR-TL-028',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/dyson-airwrap-complete-long-nickel-copper.jpg'],
    variants: [],
  },
  {
    id: 'prod-073',
    name: 'Dyson Airstrait Straightener - Bright Nickel/Rich Copper',
    brand: 'Dyson',
    description: `The Dyson Airstrait uses directional airflow to achieve a smooth, natural finish while preserving hair strength.
Wet to dry straightening, with air. No hot plates. No heat damage.
Straightens from wet to dry, simplifying your routine. Reduces time spent by 25%
For a natural straight shiny finish.`,
    category: 'Tools',
    price: 33900.00,
    sku: 'STR-TL-029',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/dyson-airstrait-bright-nickel.jpg'],
    variants: [],
  },
  {
    id: 'prod-074',
    name: 'Dyson Airstrait Straightener - Prussian Blue/Rich Copper',
    brand: 'Dyson',
    description: `The Dyson Airstrait uses directional airflow to achieve a smooth, natural finish while preserving hair strength.
Wet to dry straightening, with air. No hot plates. No heat damage.
Straightens from wet to dry, simplifying your routine. Reduces time spent by 25%
For a natural straight shiny finish.`,
    category: 'Tools',
    price: 33900.00,
    sku: 'STR-TL-030',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/dyson-airstrait-prussian-blue.jpg'],
    variants: [],
  },
  {
    id: 'prod-075',
    name: 'Dyson Supersonic Hair Dryer HD15 With Flyaway Smoother - Prussian Blue/Rich Copper',
    brand: 'Dyson',
    description: `The only 2-in-1 brush to smooth and hide flyaways
Smooth and hide flyaways with the Coanda effect.
Two smoothing modes in one attachment
Smoothing mode
Coanda airflow attracts hair to the surface of the brush. Air is then propelled along the hair strands for a smooth, straighter style.
Flyaway mode
Switch modes to focus the Coanda airflow and lift longer hairs to the front, hiding flyaways below. Use on dry hair for a shiny finish.`,
    category: 'Tools',
    price: 31500.00,
    sku: 'STR-TL-031',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/dyson-supersonic-prussian-blue.jpg'],
    variants: [],
  },
  {
    id: 'prod-076',
    name: 'Dyson Supersonic Hair Dryer HD15 With Flyaway Smoother - Iron/Fuchsia',
    brand: 'Dyson',
    description: `The only 2-in-1 brush to smooth and hide flyaways
Smooth and hide flyaways with the Coanda effect.
Two smoothing modes in one attachment
Smoothing mode
Coanda airflow attracts hair to the surface of the brush. Air is then propelled along the hair strands for a smooth, straighter style.
Flyaway mode
Switch modes to focus the Coanda airflow and lift longer hairs to the front, hiding flyaways below. Use on dry hair for a shiny finish.`,
    category: 'Tools',
    price: 29900.00,
    sku: 'STR-TL-032',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/dyson-supersonic-iron-fuchsia.jpg'],
    variants: [],
  },
  {
    id: 'prod-077',
    name: 'Dyson Supersonic Hair Dryer HD15 With Flyaway Smoother - Black/Nickel',
    brand: 'Dyson',
    description: `The only 2-in-1 brush to smooth and hide flyaways
Smooth and hide flyaways with the Coanda effect.
Two smoothing modes in one attachment
Smoothing mode
Coanda airflow attracts hair to the surface of the brush. Air is then propelled along the hair strands for a smooth, straighter style.
Flyaway mode
Switch modes to focus the Coanda airflow and lift longer hairs to the front, hiding flyaways below. Use on dry hair for a shiny finish.`,
    category: 'Tools',
    price: 29900.00,
    sku: 'STR-TL-033',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/dyson-supersonic-black-nickel.jpg'],
    variants: [],
  },
  {
    id: 'prod-078',
    name: 'Kerafill Keratin Treatment Daily Shampoo 280ml',
    brand: 'Kerafill (Formerly Kerasilk)',
    description: `Formulated specifically for use after Keratin Hair Treatment, this shampoo cleanses and repairs processed hair without the use of sodium chloride. It also contains smoothing agents that enhance shine and ensure long-lasting smoothness and the effects of the Keratin Treatment.
Kerafill, formally Kerasilk, offers the same trusted formula with a new name.`,
    ingredients: 'Aqua, Disodium Laureth Sulfosuccinate, Cocamidopropyl Betaine, Cocamide Dea, Parfum, Dimethicon, Polyquaternium-10, Glycerin, Zinc, Pyrithione, Citric Acid, Allantoin, Guar Hydroxypropyltrimonium Chloride, Methylchloroisothizolinone And Methylisothiazolinone',
    category: 'Shampoo',
    price: 1200.00,
    sku: 'STR-SH-014',
    weight: '280ml',
    stock: 15,
    hasVariants: false,
    images: ['/products/kerafill-daily-shampoo.jpg'],
    variants: [],
  },
  {
    id: 'prod-079',
    name: 'Kerafill Keratin Treatment Daily Conditioner 280ml',
    brand: 'Kerafill (Formerly Kerasilk)',
    description: `This specially formulated daily conditioner guarantees to enhance hair conditioning and add a luminous shine after using Keratin Treatment. Enriched with a moisture replenishing system, it nourishes every hair shaft to promote optimal health and shine.
Kerafill (formally Kerasilk) offers the same trusted formula with a new name.`,
    ingredients: 'Aqua, Cetearyl Alcohol, Steartrimonium Chloride, Amodimethicone And Trideceth-12 And Cetromonium Chloride, Cyclopentasiloxane And Dimethicone, Hydroxyethylcellulose, Parfum, Citric Acid, Methylchloroisothiazolinone And Methyliasothiazolinone, Ci 15985',
    category: 'Conditioner',
    price: 1250.00,
    sku: 'STR-CD-011',
    weight: '280ml',
    stock: 15,
    hasVariants: false,
    images: ['/products/kerafill-daily-conditioner.jpg'],
    variants: [],
  },
  {
    id: 'prod-080',
    name: 'Kerafill Keratin Treatment Shampoo & Conditioner Duo',
    brand: 'Kerafill (Formerly Kerasilk)',
    description: `Kerafill, formally Kerasilk, offers the same trusted formula with a new name. This set is designed to maintain and prolong the effects of your Keratin Treatment.
Kerafill Keratin Treatment Daily Shampoo 280ml
Specifically formulated without sodium chloride, it gently cleanses processed hair while repairing and enhancing shine. Smoothing agents ensure your hair stays sleek and soft, prolonging the effects of your Keratin Treatment.
Kerafill Keratin Treatment Daily Conditioner 280ml
Infused with a moisture-replenishing system, it enhances hair conditioning and adds luminous shine. This daily conditioner promotes optimal hair health while locking in the smoothness and brilliance of your Keratin Treatment.`,
    ingredients: `Kerafill Keratin Treatment Daily Shampoo 280ml
Aqua, Disodium Laureth Sulfosuccinate, Cocamidopropyl Betaine, Cocamide Dea, Parfum, Dimethicon, Polyquaternium-10, Glycerin, Zinc, Pyrithione, Citric Acid, Allantoin, Guar Hydroxypropyltrimonium Chloride, Methylchloroisothizolinone And Methylisothiazolinone
Kerafill Keratin Treatment Daily Conditioner 280ml
Aqua, Cetearyl Alcohol, Steartrimonium Chloride, Amodimethicone And Trideceth-12 And Cetromonium Chloride, Cyclopentasiloxane And Dimethicone, Hydroxyethylcellulose, Parfum, Citric Acid, Methylchloroisothiazolinone And Methyliasothiazolinone, Ci 15985`,
    category: 'Shampoo',
    price: 2450.00,
    sku: 'STR-SH-015',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/kerafill-shampoo-conditioner-duo.jpg'],
    variants: [],
  },
  {
    id: 'prod-081',
    name: 'PLAY By TUFT White Hot Bristle Brush',
    brand: 'TUFT',
    description: `PLAY by TUFT Mint Frost Hot Bristle Brush features a Ceramic Coated Barrel that releases negative ions when heated to protect hair from damage while retaining moisture balance of the hair. Effectively smoothens out hair and reduces frizziness; making this the perfect option for fine and breakage-prone hair.

Thoughtfully designed with hair lovers in mind, it features a special Bristles Arrangement that provides the ultimate grip to wrap hair around the barrel.`,
    ingredients: '',
    category: 'Tools',
    price: 4875.00,
    sku: 'STR-TL-034',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/tuft-play-white-hot-bristle-brush.png'],
    variants: [],
  },
  {
    id: 'prod-082',
    name: 'TUFT Basic Hair Dryer 8701',
    brand: 'TUFT',
    description: 'Professional hair dryer for salon use with different temperature settings',
    ingredients: '',
    category: 'Tools',
    price: 3500.00,
    sku: 'STR-TL-035',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/tuft-basic-hair-dryer-8701.jpg'],
    variants: [],
  },
  {
    id: 'prod-083',
    name: 'TUFT Diamond Curl Bar Iron',
    brand: 'TUFT',
    description: `TUFT Diamond Curl Bar is an all in one styling tool for every stylist. Its versatility allows you to create both straight and curls look. The contoured barrel with the inner ceramic plate prevents accidental burn due to the high heat. The compactness and light weight give you the flexibility to create different style anytime, anywhere.

Perfectly creates curls and straightens hair in the shortest time.

Key Features
Fast Heat Recovery
Constant Heat Distribution
Extra Shine
Smooth Effect`,
    ingredients: '',
    category: 'Tools',
    price: 5400.00,
    sku: 'STR-TL-036',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/tuft-diamond-curl-bar-iron.png'],
    variants: [],
  },
  {
    id: 'prod-084',
    name: 'TUFT Diamond Plus 2-Inch Straightening Hair Iron 6609',
    brand: 'TUFT',
    description: `One-Pass Straightening Iron

Key Features
Nano Ceramic Technology
Long Plates Design
Multi Directional Plates
Instant Heat Recovery
Fast Heat Up Time`,
    ingredients: '',
    category: 'Tools',
    price: 7040.00,
    sku: 'STR-TL-037',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/tuft-diamond-plus-2inch-6609.jpg'],
    variants: [],
  },
  {
    id: 'prod-085',
    name: 'TUFT Diamond Styler 1-Inch Straightening Hair Iron 6600',
    brand: 'TUFT',
    description: 'The Nano Ceramic Floating Plate ensure perfect plate to plate contact, generate negative ions to neutralise the hair static, producing a shinier and smoothed effect.',
    ingredients: '',
    category: 'Tools',
    price: 6050.00,
    sku: 'STR-TL-038',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/tuft-diamond-styler-1inch-6600.jpg'],
    variants: [],
  },
  {
    id: 'prod-086',
    name: 'TUFT Root Lifter 6110',
    brand: 'TUFT',
    description: `Hair Root Volumiser

Key Features
Concave Plate
Ceramic Technology
Instant Heat Recovery
LED Digital Temperature Display`,
    ingredients: '',
    category: 'Tools',
    price: 6550.00,
    sku: 'STR-TL-039',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/tuft-root-lifter-6110.jpg'],
    variants: [],
  },
  {
    id: 'prod-087',
    name: 'TUFT Curved Styler 6111',
    brand: 'TUFT',
    description: `A Perfect Plate-To-Hair Contact

Key Features
Curved Edge Plate
Ceramic Technology
Multi Directional Floating Plates
Instant Heat Recovery
LED Digital Temperature Display`,
    ingredients: '',
    category: 'Tools',
    price: 6550.00,
    sku: 'STR-TL-040',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/tuft-curved-styler-6111.jpg'],
    variants: [],
  },
  {
    id: 'prod-088',
    name: 'TUFT Diamond Plus 1-Inch Straightening Hair Iron 6608',
    brand: 'TUFT',
    description: `One-Pass Straightening Iron

Key Features
Nano Ceramic Technology
Long Plates Design
Multi Directional Plates
Instant Heat Recovery
Fast Heat Up Time`,
    ingredients: '',
    category: 'Tools',
    price: 6550.00,
    sku: 'STR-TL-041',
    weight: '',
    stock: 15,
    hasVariants: false,
    images: ['/products/tuft-diamond-plus-1inch-6608.jpg'],
    variants: [],
  },
  {
    id: 'prod-089',
    name: 'TYMO Airbeam Hot Air Brush Multi-Styler & Dryer - Champagne',
    brand: 'TYMO',
    description: `An all-in-one high-speed hair tool engineered to dry, smooth, and volumize damp hair with minimal heat exposure.

Powered by an advanced 110,000 RPM digital motor and Coanda airflow technology, it delivers up to 3X faster drying while cutting styling time in half. Infused with 500 million negative ions and protected by a T-Gloss ceramic coating, the Airbeam eliminates frizz, boosts shine, and delivers salon-quality blowouts without damaging hair cuticles.`,
    ingredients: '',
    category: 'Tools',
    price: 6500.00,
    sku: 'STR-TL-042',
    weight: '',
    stock: 10,
    hasVariants: false,
    images: ['/products/tymo-airbeam-champagne.jpg'],
    variants: [],
  },
  {
    id: 'prod-090',
    name: 'TYMO Airexcel 3-In-1 High Speed Hot Brush HC-302',
    brand: 'TYMO',
    description: `The TYMO Airexcel is a 3-in-1 High-Speed Hair Dryer Brush that delivers faster drying and effortless styling with 110,000 RPM motor power and 26 m/s airflow. Designed to minimize heat damage, it features 4 heat settings (+cool shot) and 3 speed settings for customized styling. The T-Gloss Ceramic Coating and 200 million negative ions help reduce frizz and enhance shine.

Comes with 3 versatile attachments: an Oval Brush for voluminous blowouts, a Paddle Brush for sleek, straight styles, and a Styling Concentrator for precise drying and smoothing.`,
    ingredients: '',
    category: 'Tools',
    price: 8000.00,
    sku: 'STR-TL-043',
    weight: '',
    stock: 10,
    hasVariants: false,
    images: ['/products/tymo-airexcel-hc302.jpg'],
    variants: [],
  },
  {
    id: 'prod-091',
    name: 'TYMO Airhype Compact High Speed Hair Dryer HC-603',
    brand: 'TYMO',
    description: `High speed compact hair dryer

This ultra-light weight hair dryer only weighs 380 grams with robust and compact design for easy usage.

Although smaller at size, TYMO Airhype Compact is equipped with 110,000 rpm high speed motor producing high speed airflow of 23mis at the the lowest noise of only 69dB.`,
    ingredients: '',
    category: 'Tools',
    price: 6000.00,
    sku: 'STR-TL-044',
    weight: '',
    stock: 10,
    hasVariants: false,
    images: ['/products/tymo-airhype-compact-hc603.jpg'],
    variants: [],
  },
  {
    id: 'prod-092',
    name: 'TYMO Porta Pro Portable Hair Straightening Brush Black HC-122Pro',
    brand: 'TYMO',
    description: `Plug and play hair styler.

Wired mode - An upgraded feature of the PORTA pro, you can use it while it's plugged in to a power supply source nearby.

You can finally switch modes seamlessly just by connecting!

Powered with MCH + Ionic technologies, nano ions can penetrate deeply from the surface into the core of the hair, resulting in healthy and natural shine. With 3 Temp Settings, fit for 30 minutes use with a battery of 3500mAh rechargeable with USB Type-C charger, surely Travel Safe!`,
    ingredients: '',
    category: 'Tools',
    price: 5800.00,
    sku: 'STR-TL-045',
    weight: '',
    stock: 10,
    hasVariants: false,
    images: ['/products/tymo-porta-pro-black.jpg'],
    variants: [],
  },
  {
    id: 'prod-093',
    name: 'TYMO Airbeam Hot Air Brush Multi-Styler & Dryer - Pink',
    brand: 'TYMO',
    description: `An all-in-one high-speed hair tool engineered to dry, smooth, and volumize damp hair with minimal heat exposure.

Powered by an advanced 110,000 RPM digital motor and Coanda airflow technology, it delivers up to 3X faster drying while cutting styling time in half. Infused with 500 million negative ions and protected by a T-Gloss ceramic coating, the Airbeam eliminates frizz, boosts shine, and delivers salon-quality blowouts without damaging hair cuticles.`,
    ingredients: '',
    category: 'Tools',
    price: 6500.00,
    sku: 'STR-TL-046',
    weight: '',
    stock: 10,
    hasVariants: false,
    images: ['/products/tymo-airbeam-pink.jpg'],
    variants: [],
  },
  {
    id: 'prod-094',
    name: 'TYMO CurlPro 1 Inch Automatic Curling Iron HC503P',
    brand: 'TYMO',
    description: `Wired-use Automatic Curling Iron

Engineered with one-tap auto-rotation, an integrated heat guard, and a 1-inch barrel, it effortlessly creates long-lasting beach waves and bouncy curls without manual twisting or burn risks. Tailored for short to medium hair lengths, it combines smart anti-tangle technology with 500 million negative ions to leave hair smooth, shiny, and frizz-free.`,
    ingredients: '',
    category: 'Tools',
    price: 4500.00,
    sku: 'STR-TL-047',
    weight: '',
    stock: 10,
    hasVariants: false,
    images: ['/products/tymo-curlpro-hc503p.jpg'],
    variants: [],
  },
  {
    id: 'prod-095',
    name: 'TYMO CurlPro Plus 1 Inch Automatic Curling Iron With Extended Barrel HC509G',
    brand: 'TYMO',
    description: `Effortlessly style medium to ultra-long strands

Featuring an extended 110mm heating barrel, this advanced wired auto-curler easily wraps long sections from shoulder to waist length. With intelligent directional auto-rotation, a 600M negative ion system, and 360° anti-scald protection, it delivers flawless, glossy, salon-quality waves in less time and with absolutely zero burn risk.`,
    ingredients: '',
    category: 'Tools',
    price: 6500.00,
    sku: 'STR-TL-048',
    weight: '',
    stock: 10,
    hasVariants: false,
    images: ['/products/tymo-curlpro-plus-hc509g.jpg'],
    variants: [],
  },
  {
    id: 'prod-096',
    name: 'TYMO CurlGo Smart Wireless Auto Curling Iron Pink HC-520P',
    brand: 'TYMO',
    description: `Your On-The-Go Curling Iron

Experience the future of effortless, on-the-go styling with the TYMO CurlGo Smart Wireless Auto Curling Iron. This advanced, cordless automatic curling iron is meticulously engineered for ultimate portability and enhanced hair protection. Inheriting the high-performance self-rotating, anti-scald DNA of the acclaimed CurlPro series, the CurlGo Smart elevates your routine with integrated interactive technology, ensuring gorgeous, salon-quality curls anywhere, anytime.`,
    ingredients: '',
    category: 'Tools',
    price: 6800.00,
    sku: 'STR-TL-049',
    weight: '',
    stock: 10,
    hasVariants: false,
    images: ['/products/tymo-curlgo-smart-hc520p.jpg'],
    variants: [],
  },
  {
    id: 'prod-097',
    name: 'TYMO Rovy Compact Wave Curling Iron 1 Inch HC507PM',
    brand: 'TYMO',
    description: `Achieve beautiful, natural-looking waves anywhere with the TYMO Rovy Compact Wave Curling Iron.

Perfectly sized for travel without sacrificing power, this 1-inch waver uses an innovative S-shaped design and 40 million negative ions to create deep, long-lasting waves with a stunning, frizz-free shine. With 9 precise heat settings and a smart timer, it's suitable for all hair types, providing safe, quick, and effortless styling on the go. Its compact, lightweight body and dual voltage make it the ultimate travel companion for flawless hair.`,
    ingredients: '',
    category: 'Tools',
    price: 4500.00,
    sku: 'STR-TL-050',
    weight: '',
    stock: 10,
    hasVariants: false,
    images: ['/products/tymo-rovy-compact-hc507pm.jpg'],
    variants: [],
  },
  {
    id: 'prod-098',
    name: 'TYMO Rovy Deep Waver Curling Iron 1.25 Inch HC507P',
    brand: 'TYMO',
    description: `Create flawless, salon-quality beach waves that last with the TYMO Rovy Deep Waver in 1.25 inch.

This 3-barrel curling iron is expertly designed to give you bouncy, voluminous waves with a smooth, frizz-free shine. Its advanced T-GLOSS™ ceramic coating ensures even heat distribution, protecting your hair while locking in style. Featuring a smart anti-scald design, customizable timer alerts, and a digital display, the Rovy makes styling safe, fast, and easy. It's the perfect tool for achieving beautiful, long-lasting waves at home or on the go.`,
    ingredients: '',
    category: 'Tools',
    price: 4500.00,
    sku: 'STR-TL-051',
    weight: '',
    stock: 10,
    hasVariants: false,
    images: ['/products/tymo-rovy-deep-waver-hc507p.jpg'],
    variants: [],
  },
];

// ── Customers ────────────────────────────────────────────────
export const mockCustomers: Customer[] = [
  {
    id: 'cust-001',
    name: 'Maria Santos',
    email: 'maria.santos@gmail.com',
    phone: '0917-889-1023',
    address: 'Unit 12B, Two Serendra, McKinley Pkwy',
    city: 'Taguig City',
    postalCode: '1634',
    createdAt: '2024-03-12',
    totalOrders: 6,
    totalSpent: 14250,
  },
  {
    id: 'cust-002',
    name: 'Camille Reyes',
    email: 'camille.reyes@yahoo.com',
    phone: '0918-772-4091',
    address: '45 Acacia Avenue, Ayala Alabang',
    city: 'Muntinlupa',
    postalCode: '1780',
    createdAt: '2024-05-18',
    totalOrders: 4,
    totalSpent: 9800,
  },
  {
    id: 'cust-003',
    name: 'Bea Alonzo',
    email: 'bea.alonzo@outlook.com',
    phone: '0920-412-9831',
    address: '77 Katipunan Ave, Loyola Heights',
    city: 'Quezon City',
    postalCode: '1108',
    createdAt: '2024-06-22',
    totalOrders: 3,
    totalSpent: 7450,
  },
  {
    id: 'cust-004',
    name: 'Julia Montes',
    email: 'julia.montes@gmail.com',
    phone: '0927-665-2190',
    address: 'Penthouse 3, The Rise Makati',
    city: 'Makati City',
    postalCode: '1203',
    createdAt: '2024-08-05',
    totalOrders: 5,
    totalSpent: 42800,
  },
  {
    id: 'cust-005',
    name: 'Sophia Bernardo',
    email: 'sophia.b@gmail.com',
    phone: '0917-102-3944',
    address: '18 Greenmeadows Ave',
    city: 'Pasig City',
    postalCode: '1604',
    createdAt: '2024-09-14',
    totalOrders: 2,
    totalSpent: 4890,
  },
];

// ── Orders / Transactions ─────────────────────────────────────
export const mockOrders: Order[] = [
  {
    id: 'SC-982104',
    customerId: 'cust-004',
    customerName: 'Julia Montes',
    items: [
      { productId: 'prod-025', productName: 'Dyson Airwrap i.d.', variant: 'One size', qty: 1, price: 34900 },
      { productId: 'prod-023', productName: 'Heat Shield Mist', variant: '150ml', qty: 1, price: 1899 },
    ],
    subtotal: 36799,
    total: 36799,
    status: 'delivered',
    paymentMethod: 'GCash',
    gcashRef: '1002984120931',
    deliveryAddress: 'Penthouse 3, The Rise Makati, Makati City',
    createdAt: '2024-11-28',
  },
  {
    id: 'SC-881290',
    customerId: 'cust-001',
    customerName: 'Maria Santos',
    items: [
      { productId: 'prod-001', productName: 'Argan Repair Shampoo', variant: '250ml', qty: 2, price: 499 },
      { productId: 'prod-004', productName: 'Argan Repair Conditioner', variant: '250ml', qty: 2, price: 349 },
      { productId: 'prod-006', productName: 'Castor and Jojoba Hair Oil', variant: '100ml', qty: 1, price: 299 },
    ],
    subtotal: 1995,
    total: 1995,
    status: 'shipped',
    paymentMethod: 'GCash',
    gcashRef: '1002984199023',
    deliveryAddress: 'Unit 12B, Two Serendra, Taguig City',
    createdAt: '2024-11-26',
  },
  {
    id: 'SC-772183',
    customerId: 'cust-002',
    customerName: 'Camille Reyes',
    items: [
      { productId: 'prod-010', productName: 'Curl Defining Cream', variant: '200ml', qty: 1, price: 899 },
      { productId: 'prod-019', productName: 'Shea Curl Conditioner', variant: '300ml', qty: 1, price: 449 },
    ],
    subtotal: 1348,
    total: 1348,
    status: 'processing',
    paymentMethod: 'GCash',
    gcashRef: '1002984920192',
    deliveryAddress: '45 Acacia Avenue, Ayala Alabang, Muntinlupa',
    createdAt: '2024-11-25',
  },
  {
    id: 'SC-661902',
    customerId: 'cust-003',
    customerName: 'Bea Alonzo',
    items: [
      { productId: 'prod-027', productName: 'TYMO Ring Hair Straightener Comb', variant: 'One size', qty: 1, price: 3990 },
    ],
    subtotal: 3990,
    total: 3990,
    status: 'delivered',
    paymentMethod: 'GCash',
    gcashRef: '1002983109214',
    deliveryAddress: '77 Katipunan Ave, Quezon City',
    createdAt: '2024-11-22',
  },
  {
    id: 'SC-550921',
    customerId: 'cust-005',
    customerName: 'Sophia Bernardo',
    items: [
      { productId: 'prod-007', productName: 'Rosemary Growth Oil', variant: '50ml', qty: 2, price: 249 },
      { productId: 'prod-016', productName: 'Silicone Scalp Massager', variant: 'One size', qty: 1, price: 199 },
    ],
    subtotal: 697,
    total: 697,
    status: 'pending',
    paymentMethod: 'GCash',
    gcashRef: '1002980192841',
    deliveryAddress: '18 Greenmeadows Ave, Pasig City',
    createdAt: '2024-11-29',
  },
];

// ── Admin Users ───────────────────────────────────────────────
export const mockAdminUsers: AdminUser[] = [
  { id: 'adm-001', name: 'Jacob Cohen', email: 'admin@jacoh.com', role: 'owner', lastLogin: '2024-11-30 09:42' },
  { id: 'adm-002', name: 'Elena Cruz', email: 'manager@jacoh.com', role: 'staff', lastLogin: '2024-11-29 16:15' },
  { id: 'adm-003', name: 'Rafael Lopez', email: 'rafael@jacoh.com', role: 'staff', lastLogin: '2024-11-28 11:30' },
  { id: 'adm-004', name: 'Chloe Lim', email: 'chloe@jacoh.com', role: 'staff', lastLogin: '2024-11-27 14:22' },
  { id: 'adm-005', name: 'Mark Ramos', email: 'mark@jacoh.com', role: 'staff', lastLogin: '2024-11-26 10:05' },
];

// ── Inventory Data ───────────────────────────────────────────
export const mockInventory: InventoryItem[] = mockProducts.map((p) => ({
  productId: p.id,
  sku: p.sku,
  currentStock: p.stock,
  reorderLevel: 15,
  lastRestocked: '2024-11-20',
  status: p.stock < 10 ? 'critical' : p.stock < 20 ? 'low' : 'ok',
}));

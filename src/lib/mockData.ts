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
  role: 'admin' | 'manager' | 'staff';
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
  { id: 'adm-001', name: 'Jacob Cohen', email: 'admin@jacoh.com', role: 'admin', lastLogin: '2024-11-30 09:42' },
  { id: 'adm-002', name: 'Elena Cruz', email: 'manager@jacoh.com', role: 'manager', lastLogin: '2024-11-29 16:15' },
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

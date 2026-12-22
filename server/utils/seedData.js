import {
  User,
  Admin,
  Product,
  Orders,
  Coupon,
  Review,
} from '../models/Schema.js';
import { computeSellingPrice } from './pricing.js';

const formatIsoDate = (daysAgo = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

export const INITIAL_ADMIN_CONFIG = {
  banner:
    'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1600&q=80',
  banners: [
    {
      id: 'hero-smart-shopping',
      badge: 'Kualitas Terbaik • Harga Hemat',
      title: 'Tingkatkan Gaya Hidup',
      highlight: 'Belanja Lebih Cerdas',
      subtitle:
        'Temukan elektronik pilihan, aksesoris fashion, perlengkapan olahraga, dan kebutuhan harian berkualitas dengan pengiriman cepat.',
      discountLabel: 'Diskon s/d 50%',
      ctaText: 'Belanja Sekarang',
      ctaLink: '/products',
      image:
        'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80',
    },
    {
      id: 'hero-accessories-gifting',
      badge: 'Koleksi Kado Spesial • Kode: GIFT15',
      title: 'Kado Bermakna',
      highlight: 'Lebih Praktis',
      subtitle:
        'Jelajahi koleksi perhiasan, gelang lapis emas 18K, dan tas kulit elegan siap kirim lengkap dengan kotak kado.',
      discountLabel: 'Ekstra Diskon 15%',
      ctaText: 'Lihat Aksesoris',
      ctaLink: '/products?category=Accessories',
      image:
        'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1200&q=80',
    },
    {
      id: 'hero-tech-fest',
      badge: 'Audio & Gadget Terbaru',
      title: 'Teknologi Presisi',
      highlight: 'Harga Bersahabat',
      subtitle:
        'Smartphone 5G unggulan, earbuds ANC nirkabel, dan smartwatch AMOLED bergaransi resmi.',
      discountLabel: 'Hemat s/d 40%',
      ctaText: 'Lihat Elektronik',
      ctaLink: '/products?category=Electronics',
      image:
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80',
    },
  ],
  categories: [
    'Accessories',
    'Fashion',
    'Mobiles',
    'Electronics',
    'Sports-Equipment',
    'Home & Living',
    'Beauty',
    'Groceries',
  ],
  announcement:
    'Gratis Ongkir untuk Belanja di Atas Rp 200.000  •  Promo Spesial: Diskon 20% | Kode: SHOPEZ20',
};

export const SEED_PRODUCTS = [
  // === SKENARIO KADO ULANG TAHUN SARAH: AKSESORIS & GELANG ===
  {
    title: 'Aurelia Gelang Bangle Filigree Lapis Emas 18K',
    description:
      'Gelang bangle filigree berlapis emas 18K buatan tangan dengan bahan stainless steel anti-alergi. Dikemas dalam kotak kado beludru eksklusif, sangat cocok sebagai hadiah ulang tahun yang elegan.',
    mainImg:
      'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=80',
    carousel: [
      'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80',
    ],
    sizes: ['S (2.2)', 'M (2.4)', 'L (2.6)'],
    category: 'Accessories',
    subCategory: 'Bracelets',
    brand: 'Aurelia Studio',
    gender: 'Women',
    price: 600000,
    discount: 30,
    stock: 18,
    rating: 4.9,
    numReviews: 2,
    soldCount: 84,
    isTrending: true,
    isRecommended: true,
    isNewArrival: false,
    specifications: [
      { key: 'Material', value: 'Lapis Emas 18K di atas Baja 316L' },
      { key: 'Jenis Pengait', value: 'Pengait Engsel Tersembunyi Aman' },
      { key: 'Kemasan', value: 'Termasuk Kotak Kado Pita Eksklusif' },
      { key: 'Keamanan Kulit', value: 'Bebas Nikel & Tahan Karat' },
    ],
    tags: ['gelang', 'bracelet', 'bracelets', 'emas', 'kado', 'perhiasan', 'ulang tahun'],
  },
  {
    title: 'Celeste Gelang Cuff Minimalis Rose-Gold',
    description:
      'Gelang open-cuff minimalis berlapis rose-gold hangat dengan aksen kristal halus. Ringan dan nyaman dipakai dari aktivitas kantor hingga acara malam.',
    mainImg:
      'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=800&q=80',
    carousel: [
      'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=80',
    ],
    sizes: ['All Size'],
    category: 'Accessories',
    subCategory: 'Bracelets',
    brand: 'Aurelia Studio',
    gender: 'Women',
    price: 380000,
    discount: 25,
    stock: 22,
    rating: 4.7,
    numReviews: 1,
    soldCount: 47,
    isTrending: false,
    isRecommended: true,
    isNewArrival: true,
    specifications: [
      { key: 'Lapisan', value: 'PVD Rose-Gold 18K' },
      { key: 'Ukuran', value: 'Open Cuff Fleksibel (15cm–18cm)' },
    ],
    tags: ['gelang', 'bracelet', 'cuff', 'rose gold', 'perhiasan'],
  },
  {
    title: 'Lumiere Gelang Rantai Mutiara Air Tawar',
    description:
      'Paduan mutiara air tawar berkilau alami dengan rantai paperclip bernuansa emas untuk tampilan anggun dan modern.',
    mainImg:
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80',
    carousel: [
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80',
    ],
    sizes: ['S', 'M'],
    category: 'Accessories',
    subCategory: 'Bracelets',
    brand: 'Lumiere Fine',
    gender: 'Women',
    price: 495000,
    discount: 20,
    stock: 14,
    rating: 4.8,
    numReviews: 1,
    soldCount: 36,
    isTrending: false,
    isRecommended: true,
    isNewArrival: false,
    specifications: [
      { key: 'Jenis Mutiara', value: 'Mutiara Air Tawar Alami 6mm' },
      { key: 'Panjang', value: '17,5 cm + Rantai Ekstensi 2,5 cm' },
    ],
    tags: ['gelang', 'bracelet', 'mutiara', 'kado', 'perhiasan'],
  },
  {
    title: 'Milano Tas Tote Kulit Pebbled Elegan',
    description:
      'Tas tote berstruktur rapi dari kulit vegan bertekstur tahan gores dengan aksen logam emas, kompartemen tablet empuk, dan tali selempang lepas-pasang.',
    mainImg:
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80',
    carousel: [
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=800&q=80',
    ],
    sizes: ['Standar'],
    category: 'Accessories',
    subCategory: 'Handbags',
    brand: 'Milano Atelier',
    gender: 'Women',
    price: 500000,
    discount: 28,
    stock: 16,
    rating: 4.6,
    numReviews: 1,
    soldCount: 62,
    isTrending: true,
    isRecommended: false,
    isNewArrival: false,
    specifications: [
      { key: 'Material', value: 'Kulit Vegan Pebbled Premium' },
      { key: 'Dimensi', value: '32 cm x 25 cm x 13 cm' },
      { key: 'Kompartemen', value: '3 Ruang Utama + Kantong Resleting' },
    ],
    tags: ['tas', 'handbag', 'tote', 'aksesoris fashion'],
  },

  // === ELEKTRONIK & AUDIO ===
  {
    title: 'Realme Buds Air 6 Pro Earbuds TWS ANC Nirkabel',
    description:
      'Driver ganda koaksial kualitas studio dengan Active Noise Cancellation 50dB, audio Hi-Res LDAC, Spatial Sound 360 derajat, dan daya tahan baterai hingga 40 jam.',
    mainImg:
      'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80',
    carousel: [
      'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=800&q=80',
    ],
    sizes: ['Standar'],
    category: 'Electronics',
    subCategory: 'Audio',
    brand: 'Realme',
    gender: 'Unisex',
    price: 800000,
    discount: 35,
    stock: 34,
    rating: 4.7,
    numReviews: 1,
    soldCount: 129,
    isTrending: true,
    isRecommended: true,
    isNewArrival: false,
    specifications: [
      { key: 'Driver', value: 'Bass 11mm + Micro-Planar Tweeter 6mm' },
      { key: 'Peredam Bising', value: 'ANC Adaptif 50dB + 6-Mikrofon ENC' },
      { key: 'Baterai', value: 'Hingga 40 Jam dengan Kotak Pengisi' },
      { key: 'Ketahanan Air', value: 'IP55 Tahan Keringat & Percikan' },
    ],
    tags: ['earbuds', 'tws', 'audio', 'nirkabel', 'realme'],
  },
  {
    title: 'boAt Lunar Vista Smartwatch AMOLED 1.43" Bluetooth',
    description:
      'Layar AMOLED 1.43 inci tajam dengan bezel metalik, panggilan Bluetooth, lebih dari 100 mode olahraga, pemantau detak jantung & SpO2, serta baterai 7 hari.',
    mainImg:
      'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80',
    carousel: [
      'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    ],
    sizes: ['42mm', '46mm'],
    category: 'Electronics',
    subCategory: 'Wearables',
    brand: 'boAt',
    gender: 'Unisex',
    price: 800000,
    discount: 35,
    stock: 27,
    rating: 4.5,
    numReviews: 1,
    soldCount: 95,
    isTrending: true,
    isRecommended: false,
    isNewArrival: false,
    specifications: [
      { key: 'Layar', value: 'AMOLED FHD 1.43" (600 Nits)' },
      { key: 'Konektivitas', value: 'Bluetooth v5.3 Panggilan Suara' },
      { key: 'Proteksi', value: 'IP68 Tahan Debu & Air' },
    ],
    tags: ['smartwatch', 'jam tangan', 'wearable', 'olahraga'],
  },
  {
    title: 'Sony WH-CH720N Headphone Nirkabel Noise Cancelling',
    description:
      'Headphone over-ear ultra ringan bertenaga prosesor Sony Integrated Processor V1 untuk peredam bising jernih, koneksi multipoint, dan baterai hingga 35 jam.',
    mainImg:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    carousel: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80',
    ],
    sizes: ['Standar'],
    category: 'Electronics',
    subCategory: 'Headphones',
    brand: 'Sony',
    gender: 'Unisex',
    price: 3000000,
    discount: 33,
    stock: 4,
    rating: 4.8,
    numReviews: 1,
    soldCount: 54,
    isTrending: false,
    isRecommended: true,
    isNewArrival: true,
    specifications: [
      { key: 'Bobot', value: '192g Desain Sangat Ringan' },
      { key: 'Prosesor', value: 'Sony Integrated Processor V1' },
      { key: 'Baterai', value: 'Hingga 35 Jam (ANC Aktif)' },
    ],
    tags: ['headphone', 'sony', 'anc', 'audio'],
  },

  // === HANDPHONE ===
  {
    title: 'Apple iPhone 15 (128GB) — Biru Tengah Malam',
    description:
      'Hadir dengan Dynamic Island, kamera utama 48MP dengan telefoto 2x, chip A16 Bionic bertenaga, bodi kaca-aluminium tangguh, dan port USB-C.',
    mainImg:
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=800&q=80',
    carousel: [
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80',
    ],
    sizes: ['128GB', '256GB'],
    category: 'Mobiles',
    subCategory: 'Smartphones',
    brand: 'Apple',
    gender: 'Unisex',
    price: 16000000,
    discount: 15,
    stock: 11,
    rating: 4.9,
    numReviews: 1,
    soldCount: 73,
    isTrending: true,
    isRecommended: false,
    isNewArrival: false,
    specifications: [
      { key: 'Layar', value: '6.1" Super Retina XDR OLED' },
      { key: 'Chipset', value: 'A16 Bionic Hexa-Core' },
      { key: 'Kamera', value: '48MP Utama + 12MP Ultra Wide' },
    ],
    tags: ['iphone', 'hp', 'handphone', 'smartphone', 'apple'],
  },
  {
    title: 'Samsung Galaxy S24 5G (8GB/256GB) — Onyx Black',
    description:
      'Smartphone flagship ringkas dengan Galaxy AI, layar Dynamic AMOLED 2X 120Hz cerah 2600 nits, tiga kamera 50MP ProVisual, dan dukungan pembaruan OS 7 tahun.',
    mainImg:
      'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=800&q=80',
    carousel: [
      'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=800&q=80',
    ],
    sizes: ['256GB'],
    category: 'Mobiles',
    subCategory: 'Smartphones',
    brand: 'Samsung',
    gender: 'Unisex',
    price: 15000000,
    discount: 18,
    stock: 9,
    rating: 4.8,
    numReviews: 0,
    soldCount: 41,
    isTrending: false,
    isRecommended: true,
    isNewArrival: true,
    specifications: [
      { key: 'Layar', value: '6.2" FHD+ Dynamic AMOLED 2X 120Hz' },
      { key: 'Baterai', value: '4000mAh Pengisian Cepat Nirkabel' },
    ],
    tags: ['samsung', 'galaxy', 'hp', 'handphone', '5g'],
  },
  {
    title: 'OnePlus Nord CE4 5G (8GB/128GB) — Celadon Marble',
    description:
      'Performa Snapdragon 7 Gen 3 berpadu dengan pengisian super cepat 100W SUPERVOOC, baterai 5500mAh awet, dan kamera utama Sony LYT-600 OIS.',
    mainImg:
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80',
    carousel: [
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80',
    ],
    sizes: ['128GB', '256GB'],
    category: 'Mobiles',
    subCategory: 'Smartphones',
    brand: 'OnePlus',
    gender: 'Unisex',
    price: 5000000,
    discount: 12,
    stock: 19,
    rating: 4.6,
    numReviews: 0,
    soldCount: 58,
    isTrending: false,
    isRecommended: false,
    isNewArrival: true,
    specifications: [
      { key: 'Pengisian Daya', value: '100W SUPERVOOC (Penuh 29 Menit)' },
      { key: 'Chipset', value: 'Qualcomm Snapdragon 7 Gen 3' },
    ],
    tags: ['oneplus', 'hp', 'handphone', 'smartphone'],
  },

  // === PERLENGKAPAN OLAHRAGA ===
  {
    title: 'MRF Genius Grand Edition Pemukul Kriket Kayu Willow',
    description:
      'Pemukul kriket kayu willow pilihan Grade-A dengan bilah tebal seimbang dan gagang rotan Sarawak untuk ayunan bertenaga.',
    mainImg:
      'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=800&q=80',
    carousel: [
      'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=800&q=80',
    ],
    sizes: ['Short Handle', 'Full Size'],
    category: 'Sports-Equipment',
    subCategory: 'Cricket',
    brand: 'MRF',
    gender: 'Unisex',
    price: 350000,
    discount: 20,
    stock: 21,
    rating: 4.6,
    numReviews: 1,
    soldCount: 68,
    isTrending: false,
    isRecommended: false,
    isNewArrival: false,
    specifications: [
      { key: 'Bahan Bilah', value: 'Kayu Willow Pilihan' },
      { key: 'Profil Pukulan', value: 'Mid-to-Low Power Profile' },
      { key: 'Berat', value: '1160g – 1200g Seimbang' },
    ],
    tags: ['kriket', 'cricket', 'olahraga', 'mrf'],
  },
  {
    title: 'Nike Air Zoom Velocity Sepatu Lari Pria',
    description:
      'Upper mesh rajut yang sejuk di kaki berpadu bantalan busa Zoom responsif dan sol karet tahan gesek untuk lari harian maupun olahraga.',
    mainImg:
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
    carousel: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=800&q=80',
    ],
    sizes: ['EU 40', 'EU 41', 'EU 42', 'EU 43'],
    category: 'Sports-Equipment',
    subCategory: 'Footwear',
    brand: 'Nike',
    gender: 'Men',
    price: 500000,
    discount: 30,
    stock: 28,
    rating: 4.7,
    numReviews: 1,
    soldCount: 112,
    isTrending: true,
    isRecommended: true,
    isNewArrival: false,
    specifications: [
      { key: 'Bagian Atas', value: 'Mesh Rajut Sirkulasi Udara Baik' },
      { key: 'Bantalan', value: 'Midsole Zoom Foam Responsif 10 mm' },
    ],
    tags: ['sepatu', 'sneakers', 'lari', 'olahraga', 'nike'],
  },
  {
    title: 'Synco Champion Set Papan Karambol Kayu Turnamen',
    description:
      'Permukaan papan birch halus tahan air dengan bingkai kayu keras kokoh, sudah termasuk koin akrilik, striker turnamen, dan bubuk pelicin.',
    mainImg:
      'https://images.unsplash.com/photo-1611996575749-79a3a250f948?auto=format&fit=crop&w=800&q=80',
    carousel: [
      'https://images.unsplash.com/photo-1611996575749-79a3a250f948?auto=format&fit=crop&w=800&q=80',
    ],
    sizes: ['32 Inci (M)', '35 Inci (L)'],
    category: 'Sports-Equipment',
    subCategory: 'Indoor Games',
    brand: 'Synco',
    gender: 'Unisex',
    price: 280000,
    discount: 30,
    stock: 15,
    rating: 4.5,
    numReviews: 0,
    soldCount: 49,
    isTrending: false,
    isRecommended: false,
    isNewArrival: false,
    specifications: [
      { key: 'Ukuran Papan', value: '81 cm x 81 cm Bingkai Penuh' },
      { key: 'Kelengkapan', value: '24 Koin, Striker & Bubuk Pelicin' },
    ],
    tags: ['karambol', 'carrom', 'permainan indoor', 'olahraga'],
  },

  // === FASHION ===
  {
    title: 'Indigo Selvedge Jaket Denim Trucker Klasik',
    description:
      'Jaket denim katun medium-wash klasik dengan kancing logam antik, dua saku dada berpenutup, dan potongan regular fit modern.',
    mainImg:
      'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80',
    carousel: [
      'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80',
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    category: 'Fashion',
    subCategory: 'Outerwear',
    brand: 'UrbanLoom',
    gender: 'Men',
    price: 660000,
    discount: 30,
    stock: 20,
    rating: 4.6,
    numReviews: 0,
    soldCount: 51,
    isTrending: false,
    isRecommended: false,
    isNewArrival: true,
    specifications: [
      { key: 'Bahan', value: '100% Katun Ring-Spun 12.5 oz' },
      { key: 'Perawatan', value: 'Cuci Air Dingin dengan Bagian Dalam di Luar' },
    ],
    tags: ['jaket', 'denim', 'pria', 'fashion'],
  },
  {
    title: 'Riviera Gaun Midi Lipit Linen Murni',
    description:
      'Gaun midi berbahan linen Eropa yang adem dan jatuh elegan, dilengkapi tali pinggang, saku samping tersembunyi, dan lapisan dalam katun lembut.',
    mainImg:
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80',
    carousel: [
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80',
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    category: 'Fashion',
    subCategory: 'Dresses',
    brand: 'Riviera Edit',
    gender: 'Women',
    price: 700000,
    discount: 32,
    stock: 13,
    rating: 4.8,
    numReviews: 0,
    soldCount: 64,
    isTrending: false,
    isRecommended: true,
    isNewArrival: true,
    specifications: [
      { key: 'Bahan', value: '100% Linen Flax Eropa' },
      { key: 'Potongan', value: 'Siluet Wrap Bisa Disesuaikan' },
    ],
    tags: ['gaun', 'dress', 'wanita', 'linen', 'fashion'],
  },
  {
    title: 'Nordic Hoodie Fleece Tebal 380 GSM — Biru Kobalt',
    description:
      'Hoodie pullover katun fleece organik 380 GSM yang hangat dan lembut, dengan tudung berlapis ganda dan potongan santai uniseks.',
    mainImg:
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80',
    carousel: [
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80',
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    category: 'Fashion',
    subCategory: 'Hoodies',
    brand: 'UrbanLoom',
    gender: 'Unisex',
    price: 440000,
    discount: 25,
    stock: 30,
    rating: 4.7,
    numReviews: 0,
    soldCount: 44,
    isTrending: false,
    isRecommended: false,
    isNewArrival: true,
    specifications: [
      { key: 'Ketebalan Kain', value: '380 GSM Katun Terry Fleece' },
      { key: 'Potongan', value: 'Relaxed Fit Uniseks' },
    ],
    tags: ['hoodie', 'jaket', 'fashion', 'uniseks'],
  },

  // === RUMAH & DAPUR, KECANTIKAN, KEBUTUHAN POKOK ===
  {
    title: 'Philips RapidAir Air Fryer Digital 4.1L (Layar Sentuh)',
    description:
      'Menggoreng renyah hingga 90% lebih sedikit minyak dengan teknologi RapidAir, 7 menu preset sekali sentuh, fitur penghangat, dan keranjang mudah dibersihkan.',
    mainImg:
      'https://images.unsplash.com/photo-1585515320310-259814833e62?auto=format&fit=crop&w=800&q=80',
    carousel: [
      'https://images.unsplash.com/photo-1585515320310-259814833e62?auto=format&fit=crop&w=800&q=80',
    ],
    sizes: ['4.1 Liter'],
    category: 'Home & Living',
    subCategory: 'Kitchen Appliances',
    brand: 'Philips',
    gender: 'Unisex',
    price: 1800000,
    discount: 44,
    stock: 3,
    rating: 4.8,
    numReviews: 1,
    soldCount: 91,
    isTrending: true,
    isRecommended: false,
    isNewArrival: false,
    specifications: [
      { key: 'Kapasitas', value: '4.1 Liter / Daya 1400W' },
      { key: 'Kontrol', value: 'Layar Sentuh LED Digital (7 Preset)' },
    ],
    tags: ['air fryer', 'dapur', 'rumah', 'elektronik dapur'],
  },
  {
    title: 'Nordic Lampu Meja Keramik Cahaya Hangat',
    description:
      'Lampu meja berbahan keramik matte travertine dengan kap kain linen lipit dan bohlam LED filamen hangat 2700K yang dapat diredupkan.',
    mainImg:
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
    carousel: [
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
    ],
    sizes: ['Standar'],
    category: 'Home & Living',
    subCategory: 'Lighting',
    brand: 'CasaNord',
    gender: 'Unisex',
    price: 560000,
    discount: 28,
    stock: 17,
    rating: 4.7,
    numReviews: 0,
    soldCount: 33,
    isTrending: false,
    isRecommended: false,
    isNewArrival: true,
    specifications: [
      { key: 'Tinggi Total', value: '38 cm' },
      { key: 'Bohlam Termasuk', value: 'LED E27 7W Warm White Dimmable' },
    ],
    tags: ['lampu', 'dekorasi', 'rumah', 'pencahayaan'],
  },
  {
    title: 'HydraGlow Paket Serum Vitamin C 15% + Hyaluronic',
    description:
      'Paket serum pencerah dan pelembap gel pelindung skin barrier yang diformulasikan dengan L-Ascorbic Acid stabil, Ferulic Acid, dan Ceramide.',
    mainImg:
      'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=800&q=80',
    carousel: [
      'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=800&q=80',
    ],
    sizes: ['30ml + 50ml'],
    category: 'Beauty',
    subCategory: 'Skincare',
    brand: 'HydraGlow Lab',
    gender: 'Unisex',
    price: 360000,
    discount: 22,
    stock: 26,
    rating: 4.7,
    numReviews: 0,
    soldCount: 57,
    isTrending: false,
    isRecommended: true,
    isNewArrival: false,
    specifications: [
      { key: 'Kandungan Utama', value: 'Vitamin C 15%, Multi-HA, Ceramide NP' },
      { key: 'Formula', value: 'Bebas Parfum, Bebas Paraben, Dermatologi Tested' },
    ],
    tags: ['skincare', 'kecantikan', 'serum', 'kado'],
  },
  {
    title: 'Coorg Estate Kopi Arabika Single-Origin & Paket Kacang Gourmet',
    description:
      'Biji kopi 100% Arabika sangrai medium-dark dipadukan dengan kacang almond panggang, pistachio, dan madu hutan murni dalam kotak hampers.',
    mainImg:
      'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80',
    carousel: [
      'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80',
    ],
    sizes: ['Paket 750g'],
    category: 'Groceries',
    subCategory: 'Gourmet & Beverages',
    brand: 'Harvest & Bean',
    gender: 'Unisex',
    price: 260000,
    discount: 20,
    stock: 40,
    rating: 4.8,
    numReviews: 0,
    soldCount: 79,
    isTrending: false,
    isRecommended: false,
    isNewArrival: false,
    specifications: [
      { key: 'Isi Paket', value: '250g Kopi Arabika + 250g Kacang + 250g Madu Murni' },
      { key: 'Masa Simpan', value: '9 Bulan Sejak Tanggal Sangrai' },
    ],
    tags: ['kopi', 'kebutuhan pokok', 'gourmet', 'organik'],
  },
];

export const SEED_COUPONS = [
  {
    code: 'SHOPEZ20',
    description: 'Diskon 20% untuk belanja di atas Rp 200.000 (maks. Rp 300.000)',
    discountPercent: 20,
    maxDiscount: 300000,
    minOrderAmount: 200000,
    isActive: true,
  },
  {
    code: 'GIFT15',
    description: 'Diskon 15% Spesial Kado untuk belanja di atas Rp 150.000 (maks. Rp 200.000)',
    discountPercent: 15,
    maxDiscount: 200000,
    minOrderAmount: 150000,
    isActive: true,
  },
  {
    code: 'WELCOME10',
    description: 'Diskon 10% Pesanan Pertama di atas Rp 100.000 (maks. Rp 150.000)',
    discountPercent: 10,
    maxDiscount: 150000,
    minOrderAmount: 100000,
    isActive: true,
  },
];

export const ensureSeedData = async ({ force = false } = {}) => {
  const existingProductsCount = await Product.countDocuments();
  if (existingProductsCount > 0 && !force) {
    return { seeded: false, productCount: existingProductsCount };
  }

  await Promise.all([
    User.deleteMany({}),
    Admin.deleteMany({}),
    Product.deleteMany({}),
    Orders.deleteMany({}),
    Coupon.deleteMany({}),
    Review.deleteMany({}),
  ]);

  // 1. Seed Admin config
  await Admin.create(INITIAL_ADMIN_CONFIG);

  // 2. Seed Demo Accounts (Admin + Sarah + Rahul)
  const adminUser = await User.create({
    username: 'Admin ShopEZ',
    email: 'admin@shopez.com',
    password: 'Admin@123',
    usertype: 'admin',
    mobile: '+62 812-0000-1234',
  });

  const sarahUser = await User.create({
    username: 'Sarah Jenkins',
    email: 'sarah@shopez.com',
    password: 'Sarah@123',
    usertype: 'customer',
    mobile: '+62 812-3456-7890',
    addresses: [
      {
        label: 'Sarah (Rumah)',
        fullName: 'Sarah Jenkins',
        mobile: '+62 812-3456-7890',
        address: 'Jl. Kemang Raya No. 42, Mampang Prapatan',
        city: 'Jakarta Selatan',
        state: 'DKI Jakarta',
        pincode: '12730',
        isDefault: true,
      },
      {
        label: 'Alamat Emily (Kado Ulang Tahun)',
        fullName: 'Emily Carter',
        mobile: '+62 813-9876-5432',
        address: 'Jl. R.E. Martadinata (Riau) No. 18, Citarum',
        city: 'Bandung',
        state: 'Jawa Barat',
        pincode: '40115',
        isDefault: false,
      },
    ],
  });

  const rahulUser = await User.create({
    username: 'Rahul Pratama',
    email: 'rahul@shopez.com',
    password: 'Rahul@123',
    usertype: 'customer',
    mobile: '+62 811-2233-4455',
    addresses: [
      {
        label: 'Rumah',
        fullName: 'Rahul Pratama',
        mobile: '+62 811-2233-4455',
        address: 'Jl. Darmo Permai Selatan No. 104',
        city: 'Surabaya',
        state: 'Jawa Timur',
        pincode: '60226',
        isDefault: true,
      },
    ],
  });

  // 3. Seed Products
  const insertedProducts = await Product.insertMany(SEED_PRODUCTS);

  // 4. Seed Coupons
  await Coupon.insertMany(SEED_COUPONS);

  // 5. Seed Clearly Identified Demonstration Reviews
  const bangle = insertedProducts[0];
  const earbuds = insertedProducts[4];
  const iphone = insertedProducts[7];
  const airFryer = insertedProducts[16];

  await Review.insertMany([
    {
      productId: bangle._id,
      userId: sarahUser._id,
      username: 'Sarah Jenkins (Demo)',
      rating: 5,
      title: 'Kado ulang tahun yang sempurna untuk sahabat!',
      comment:
        '[Ulasan Demo] Memesan gelang filigree emas ini untuk ulang tahun Emily. Kotak beludru dan detail ukirannya sangat rapi, pengiriman juga tepat waktu.',
      isVerifiedPurchase: true,
      isDemoData: true,
    },
    {
      productId: bangle._id,
      userId: rahulUser._id,
      username: 'Rahul Pratama (Demo)',
      rating: 5,
      title: 'Finishing elegan dan pengait sangat kokoh',
      comment:
        '[Ulasan Demo] Tampilannya mewah saat dipakai langsung dan terasa nyaman tanpa terasa berat di pergelangan.',
      isVerifiedPurchase: true,
      isDemoData: true,
    },
    {
      productId: earbuds._id,
      userId: rahulUser._id,
      username: 'Rahul Pratama (Demo)',
      rating: 5,
      title: 'ANC mantap dan bass terasa bertenaga',
      comment:
        '[Ulasan Demo] Meredam suara bising kantor dengan sangat baik dan perpindahan koneksi laptop ke HP sangat mulus.',
      isVerifiedPurchase: true,
      isDemoData: true,
    },
    {
      productId: iphone._id,
      userId: sarahUser._id,
      username: 'Sarah Jenkins (Demo)',
      rating: 5,
      title: 'Kamera tajam dan baterai tahan seharian',
      comment:
        '[Ulasan Demo] Port USB-C sangat praktis dan hasil foto potret 48MP jernih sekali.',
      isVerifiedPurchase: true,
      isDemoData: true,
    },
    {
      productId: airFryer._id,
      userId: sarahUser._id,
      username: 'Sarah Jenkins (Demo)',
      rating: 5,
      title: 'Sangat membantu masak cepat sehari-hari',
      comment:
        '[Ulasan Demo] Cepat panas dan sangat mudah dibersihkan dalam hitungan menit. Praktis banget.',
      isVerifiedPurchase: true,
      isDemoData: true,
    },
  ]);

  // 6. Seed Realistic Historical Orders across last 7 days for live DB analytics
  const sampleOrdersData = [
    {
      user: sarahUser,
      product: bangle,
      size: 'M (2.4)',
      qty: 1,
      daysAgo: 6,
      status: 'delivered',
      paymentMethod: 'upi',
      paymentStatus: 'paid',
      recipientName: 'Emily Carter',
      address: 'Jl. R.E. Martadinata (Riau) No. 18, Citarum, Bandung',
      pincode: '40115',
      isGift: true,
      note: 'Selamat Ulang Tahun Emily! Mohon bungkus kado tanpa label harga ya.',
    },
    {
      user: rahulUser,
      product: earbuds,
      size: 'Standar',
      qty: 1,
      daysAgo: 5,
      status: 'delivered',
      paymentMethod: 'card',
      paymentStatus: 'paid',
    },
    {
      user: sarahUser,
      product: insertedProducts[3], // Handbag
      size: 'Standar',
      qty: 1,
      daysAgo: 4,
      status: 'delivered',
      paymentMethod: 'upi',
      paymentStatus: 'paid',
    },
    {
      user: rahulUser,
      product: insertedProducts[11], // Running shoes
      size: 'EU 42',
      qty: 1,
      daysAgo: 3,
      status: 'In-transit',
      paymentMethod: 'netbanking',
      paymentStatus: 'paid',
    },
    {
      user: rahulUser,
      product: insertedProducts[10], // MRF Cricket Bat
      size: 'Short Handle',
      qty: 2,
      daysAgo: 2,
      status: 'In-transit',
      paymentMethod: 'upi',
      paymentStatus: 'paid',
    },
    {
      user: sarahUser,
      product: airFryer,
      size: '4.1 Liter',
      qty: 1,
      daysAgo: 1,
      status: 'processing',
      paymentMethod: 'card',
      paymentStatus: 'paid',
    },
    {
      user: rahulUser,
      product: insertedProducts[5], // Smart Watch
      size: '46mm',
      qty: 1,
      daysAgo: 0,
      status: 'order placed',
      paymentMethod: 'cod',
      paymentStatus: 'cod_pending',
    },
  ];

  const orderDocs = sampleOrdersData.map((entry, idx) => {
    const unitSelling = computeSellingPrice(entry.product.price, entry.product.discount);
    const totalAmount = unitSelling * entry.qty;
    const createdAt = new Date();
    createdAt.setDate(createdAt.getDate() - entry.daysAgo);

    return {
      userId: String(entry.user._id),
      productId: entry.product._id,
      checkoutGroupId: `ORD-DEMO-${1001 + idx}`,
      name: entry.recipientName || entry.user.username,
      email: entry.user.email,
      mobile: entry.user.mobile || '+62 812-3456-7890',
      address:
        entry.address ||
        entry.user.addresses?.[0]?.address ||
        'Jl. Kemang Raya No. 42, Jakarta Selatan',
      city: entry.user.addresses?.[0]?.city || 'Jakarta Selatan',
      pincode: entry.pincode || entry.user.addresses?.[0]?.pincode || '12730',
      title: entry.product.title,
      description: entry.product.description,
      mainImg: entry.product.mainImg,
      size: entry.size,
      quantity: entry.qty,
      price: entry.product.price,
      discount: entry.product.discount,
      finalUnitPrice: unitSelling,
      shippingFee: 0,
      totalAmount,
      paymentMethod: entry.paymentMethod,
      paymentStatus: entry.paymentStatus,
      transactionId:
        entry.paymentStatus === 'paid' ? `TXN-DEMO-${202600 + idx}` : '',
      specialInstructions: entry.note || '',
      isGift: Boolean(entry.isGift),
      orderDate: formatIsoDate(entry.daysAgo),
      deliveryDate: formatIsoDate(Math.max(0, entry.daysAgo - 3)),
      orderStatus: entry.status,
      createdAt,
      updatedAt: createdAt,
    };
  });

  await Orders.insertMany(orderDocs);

  return {
    seeded: true,
    adminEmail: adminUser.email,
    productCount: insertedProducts.length,
    orderCount: orderDocs.length,
  };
};

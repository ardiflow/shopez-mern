export const FREE_SHIPPING_THRESHOLD = 200000;
export const STANDARD_SHIPPING_FEE = 15000;

export const formatPrice = (amount) => {
  const num = Math.round(Number(amount) || 0);
  return `Rp ${num.toLocaleString('id-ID')}`;
};

export const computeSellingPrice = (mrp, discountPercent = 0) => {
  const safeMrp = Math.max(0, Number(mrp) || 0);
  const safeDiscount = Math.min(90, Math.max(0, Number(discountPercent) || 0));
  return Math.round((safeMrp * (100 - safeDiscount)) / 100);
};

export const formatDate = (dateInput) => {
  if (!dateInput) return '-';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return String(dateInput);
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const CATEGORY_LABELS = {
  Accessories: 'Aksesoris',
  Fashion: 'Fashion',
  Mobiles: 'Handphone',
  Electronics: 'Elektronik',
  'Sports-Equipment': 'Olahraga',
  'Home & Living': 'Rumah & Dapur',
  Beauty: 'Kecantikan',
  Groceries: 'Kebutuhan Pokok',
};

export const SUBCATEGORY_LABELS = {
  Bracelets: 'Gelang',
  Handbags: 'Tas Tangan',
  Audio: 'Audio',
  Wearables: 'Smartwatch',
  Headphones: 'Headphone',
  Smartphones: 'Smartphone',
  Cricket: 'Kriket',
  Footwear: 'Sepatu',
  'Indoor Games': 'Permainan Indoor',
  Outerwear: 'Jaket & Luaran',
  Dresses: 'Gaun',
  Hoodies: 'Hoodie',
  'Kitchen Appliances': 'Peralatan Dapur',
  Lighting: 'Lampu & Dekorasi',
  Skincare: 'Perawatan Kulit',
  'Gourmet & Beverages': 'Kopi & Gourmet',
};

export const GENDER_LABELS = {
  Men: 'Pria',
  Women: 'Wanita',
  Unisex: 'Uniseks',
};

export const PAYMENT_METHOD_LABELS = {
  upi: 'QRIS / E-Wallet',
  card: 'Kartu Kredit / Debit',
  netbanking: 'Transfer Bank (VA)',
  cod: 'Bayar di Tempat (COD)',
};

export const PAYMENT_STATUS_LABELS = {
  paid: 'Lunas',
  cod_pending: 'Bayar saat Terima (COD)',
  refunded: 'Dana Dikembalikan',
  pending: 'Menunggu Pembayaran',
  failed: 'Gagal',
};

export const getCategoryLabel = (cat) => CATEGORY_LABELS[cat] || cat || '';
export const getSubCategoryLabel = (sub) => SUBCATEGORY_LABELS[sub] || sub || '';
export const getGenderLabel = (gender) => GENDER_LABELS[gender] || gender || '';
export const getPaymentMethodLabel = (m) => PAYMENT_METHOD_LABELS[m] || m || '';
export const getPaymentStatusLabel = (s) => PAYMENT_STATUS_LABELS[s] || s || '';

export const CATEGORY_VISUALS = {
  Accessories: {
    label: 'Aksesoris & Perhiasan',
    shortLabel: 'Aksesoris',
    subtitle: 'Gelang, Tas & Kado',
    image:
      'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=400&q=80',
    tint: 'bg-amber-50 border-amber-100',
  },
  Mobiles: {
    label: 'Handphone & 5G',
    shortLabel: 'Handphone',
    subtitle: 'Smartphone Flagship',
    image:
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=400&q=80',
    tint: 'bg-blue-50 border-blue-100',
  },
  Electronics: {
    label: 'Elektronik & Audio',
    shortLabel: 'Elektronik',
    subtitle: 'Earbuds, Jam & ANC',
    image:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80',
    tint: 'bg-indigo-50 border-indigo-100',
  },
  Fashion: {
    label: 'Fashion & Pakaian',
    shortLabel: 'Fashion',
    subtitle: 'Pria, Wanita & Uniseks',
    image:
      'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=400&q=80',
    tint: 'bg-sky-50 border-sky-100',
  },
  'Sports-Equipment': {
    label: 'Olahraga & Kebugaran',
    shortLabel: 'Olahraga',
    subtitle: 'Lari, Kriket & Indoor',
    image:
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80',
    tint: 'bg-emerald-50 border-emerald-100',
  },
  'Home & Living': {
    label: 'Rumah & Dapur',
    shortLabel: 'Rumah & Dapur',
    subtitle: 'Elektronik & Lampu',
    image:
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=400&q=80',
    tint: 'bg-orange-50 border-orange-100',
  },
  Beauty: {
    label: 'Kecantikan & Skincare',
    shortLabel: 'Kecantikan',
    subtitle: 'Serum & Perawatan',
    image:
      'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=400&q=80',
    tint: 'bg-rose-50 border-rose-100',
  },
  Groceries: {
    label: 'Kebutuhan Pokok',
    shortLabel: 'Kebutuhan Pokok',
    subtitle: 'Kopi, Kacang & Madu',
    image:
      'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=400&q=80',
    tint: 'bg-teal-50 border-teal-100',
  },
};

export const buildFallbackSvgDataUri = (title = 'Produk ShopEZ', category = 'ShopEZ') => {
  const safeTitle = String(title)
    .replace(/[&<>"]/g, '')
    .slice(0, 28);
  const safeCat = String(getCategoryLabel(category) || category)
    .replace(/[&<>"]/g, '')
    .slice(0, 20);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#EFF6FF"/>
        <stop offset="100%" stop-color="#DBEAFE"/>
      </linearGradient>
    </defs>
    <rect width="600" height="600" fill="url(#g)"/>
    <circle cx="300" cy="250" r="88" fill="#2563EB" opacity="0.12"/>
    <rect x="248" y="210" width="104" height="92" rx="18" fill="#2563EB"/>
    <path d="M274 210v-14a26 26 0 0 1 52 0v14" fill="none" stroke="#1D4ED8" stroke-width="10" stroke-linecap="round"/>
    <text x="300" y="380" text-anchor="middle" font-family="system-ui,sans-serif" font-size="18" font-weight="700" fill="#2563EB">${safeCat}</text>
    <text x="300" y="414" text-anchor="middle" font-family="system-ui,sans-serif" font-size="22" font-weight="600" fill="#0F172A">${safeTitle}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

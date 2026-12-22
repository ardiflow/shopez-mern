import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutGrid,
  ArrowUpRight,
  ShoppingCart,
  Filter,
  ChevronLeft,
  ChevronRight,
  Check,
} from 'lucide-react';
import {
  formatPrice,
  computeSellingPrice,
  getCategoryLabel,
  getSubCategoryLabel,
} from '../../utils/format';
import { useCart } from '../../context/CartContext';

const SLICE_PALETTES = [
  {
    bg: 'bg-gradient-to-b from-blue-600 via-blue-700 to-blue-900',
    numColor: 'text-amber-300',
    pillBg: 'bg-blue-500/30 border-blue-300/30 text-blue-50',
  },
  {
    bg: 'bg-gradient-to-b from-indigo-600 via-violet-700 to-indigo-950',
    numColor: 'text-amber-300',
    pillBg: 'bg-violet-500/30 border-violet-300/30 text-violet-50',
  },
  {
    bg: 'bg-gradient-to-b from-teal-600 via-emerald-700 to-teal-950',
    numColor: 'text-lime-300',
    pillBg: 'bg-emerald-500/30 border-emerald-300/30 text-emerald-50',
  },
  {
    bg: 'bg-gradient-to-b from-sky-600 via-blue-800 to-slate-950',
    numColor: 'text-sky-200',
    pillBg: 'bg-sky-500/30 border-sky-300/30 text-sky-50',
  },
  {
    bg: 'bg-gradient-to-b from-amber-600 via-orange-700 to-amber-950',
    numColor: 'text-amber-200',
    pillBg: 'bg-amber-500/30 border-amber-300/30 text-amber-50',
  },
];

// Map product keywords/subcategories to our bespoke transparent 3D studio PNG cutouts
const resolveCutoutAsset = (productOrKey = {}) => {
  const hay = `${productOrKey.title || ''} ${productOrKey.subCategory || ''} ${
    productOrKey.category || ''
  }`.toLowerCase();

  if (hay.includes('buds') || hay.includes('earbud') || hay.includes('audio')) {
    return { src: '/images/hero-3d/earbuds.png', isCutout: true };
  }
  if (hay.includes('watch') || hay.includes('lunar') || hay.includes('wearable')) {
    return { src: '/images/hero-3d/smartwatch.png', isCutout: true };
  }
  if (hay.includes('headphone') || hay.includes('sony') || hay.includes('ch720')) {
    return { src: '/images/hero-3d/headphones.png', isCutout: true };
  }
  if (hay.includes('bangle') || hay.includes('bracelet') || hay.includes('cuff') || hay.includes('pearl')) {
    return { src: '/images/hero-3d/bangle.png', isCutout: true };
  }
  if (hay.includes('handbag') || hay.includes('tote') || hay.includes('milano')) {
    return { src: '/images/hero-3d/handbag.png', isCutout: true };
  }
  if (hay.includes('shoe') || hay.includes('zoom') || hay.includes('footwear')) {
    return { src: '/images/hero-3d/sneaker.png', isCutout: true };
  }
  if (hay.includes('jacket') || hay.includes('denim') || hay.includes('outerwear')) {
    return { src: '/images/hero-3d/jacket.png', isCutout: true };
  }
  if (
    hay.includes('iphone') ||
    hay.includes('galaxy') ||
    hay.includes('oneplus') ||
    hay.includes('smartphone') ||
    hay.includes('mobile')
  ) {
    return { src: '/images/hero-3d/smartphone.png', isCutout: true };
  }
  if (hay.includes('vitamin') || hay.includes('hydraglow') || hay.includes('skincare') || hay.includes('beauty')) {
    return { src: '/images/hero-3d/skincare.png', isCutout: true };
  }

  return { src: productOrKey.mainImg || '/images/hero-3d/smartwatch.png', isCutout: false };
};

const ALL_DEPARTMENTS_SLICES = [
  {
    id: 'dept-electronics',
    brand: 'Audio & Smartwatch',
    shortTitle: 'ELEKTRONIK & ANC',
    headline: 'TEKNOLOGI PRESISI &\nAUDIO JERNIH',
    description:
      'Earbuds ANC adaptif 50dB, headphone peredam bising Sony V1, dan smartwatch AMOLED 1.43 inci.',
    category: 'Electronics',
    subCategory: '',
    cutout: '/images/hero-3d/earbuds.png',
    bgWatermark:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    price: 520000,
    discount: 35,
  },
  {
    id: 'dept-accessories',
    brand: 'Aurelia & Milano',
    shortTitle: 'EMAS 18K & TAS',
    headline: 'KOLEKSI GELANG &\nKADO SPESIAL',
    description:
      'Gelang bangle filigree lapis emas 18K, cuff rose-gold, dan tas tote kulit elegan lengkap dengan kotak kado.',
    category: 'Accessories',
    subCategory: '',
    cutout: '/images/hero-3d/bangle.png',
    bgWatermark:
      'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=900&q=80',
    price: 420000,
    discount: 30,
  },
  {
    id: 'dept-fashion',
    brand: 'UrbanLoom & Riviera',
    shortTitle: 'FASHION PILIHAN',
    headline: 'JAKET DENIM &\nLINEN PREMIUM',
    description:
      'Jaket denim trucker klasik, gaun midi linen Eropa yang adem, serta hoodie fleece katun tebal 380 GSM.',
    category: 'Fashion',
    subCategory: '',
    cutout: '/images/hero-3d/jacket.png',
    bgWatermark:
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80',
    price: 330000,
    discount: 32,
  },
  {
    id: 'dept-mobiles',
    brand: 'Apple • Samsung • OnePlus',
    shortTitle: 'SMARTPHONE 5G',
    headline: 'FLAGSHIP 5G &\nKAMERA PRO',
    description:
      'Layar Super Retina XDR dan Dynamic AMOLED 120Hz dengan chipset mutakhir serta pengisian cepat 100W.',
    category: 'Mobiles',
    subCategory: '',
    cutout: '/images/hero-3d/smartphone.png',
    bgWatermark:
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=900&q=80',
    price: 4400000,
    discount: 18,
  },
  {
    id: 'dept-sports',
    brand: 'Nike • MRF • Synco',
    shortTitle: 'OLAHRAGA & AKTIF',
    headline: 'SEPATU LARI &\nPERLENGKAPAN PRO',
    description:
      'Sepatu lari bantalan Zoom responsif, pemukul kriket kayu willow pilihan, dan papan karambol turnamen.',
    category: 'Sports-Equipment',
    subCategory: '',
    cutout: '/images/hero-3d/sneaker.png',
    bgWatermark:
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
    price: 350000,
    discount: 30,
  },
];

const EASE_ACCORDION = [0.16, 1, 0.3, 1];

const CategoryHeroBanner = ({
  products = [],
  allCategoryProducts = [],
  selectedCategories = [],
  categoryKey = '',
  selectedSubCategory = '',
  searchQuery = '',
  totalCount = 0,
  onSelectCategory,
  onSelectSubCategory,
}) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [expandedIdx, setExpandedIdx] = useState(null);
  const [addedId, setAddedId] = useState('');

  const isAllCatalogView =
    selectedCategories.length === 0 && !selectedSubCategory && !searchQuery;

  // Build 3 to 5 interactive vertical slices tailored to the current view
  const slices = useMemo(() => {
    if (isAllCatalogView) {
      return ALL_DEPARTMENTS_SLICES.map((s, i) => ({
        ...s,
        num: `0${i + 1}`,
        palette: SLICE_PALETTES[i % SLICE_PALETTES.length],
        isCutout: true,
        isDepartmentSlice: true,
      }));
    }

    const pool =
      allCategoryProducts.length > 0 ? allCategoryProducts : products;

    if (pool.length === 0) {
      return ALL_DEPARTMENTS_SLICES.slice(0, 3).map((s, i) => ({
        ...s,
        num: `0${i + 1}`,
        palette: SLICE_PALETTES[i % SLICE_PALETTES.length],
        isCutout: true,
        isDepartmentSlice: true,
      }));
    }

    return pool.slice(0, 5).map((prod, i) => {
      const asset = resolveCutoutAsset(prod);
      const selling =
        prod.sellingPrice ?? computeSellingPrice(prod.price, prod.discount);
      return {
        id: prod._id,
        product: prod,
        num: `0${i + 1}`,
        brand: prod.subCategory
          ? `${prod.brand || 'ShopEZ'} • ${getSubCategoryLabel(prod.subCategory)}`
          : prod.brand || getCategoryLabel(prod.category),
        shortTitle: (prod.subCategory ? getSubCategoryLabel(prod.subCategory) : prod.title).toUpperCase(),
        verticalTitle: prod.title.toUpperCase(),
        headline: prod.title.toUpperCase(),
        description: prod.description,
        category: prod.category,
        subCategory: prod.subCategory || '',
        cutout: asset.src,
        isCutout: asset.isCutout,
        bgWatermark: prod.carousel?.[1] || prod.mainImg,
        price: selling,
        mrp: prod.price,
        discount: prod.discount || 0,
        palette: SLICE_PALETTES[i % SLICE_PALETTES.length],
        isDepartmentSlice: false,
      };
    });
  }, [isAllCatalogView, allCategoryProducts, products]);

  // Auto-expand matching slice if a specific subCategory is selected (or if only 1 slice exists)
  useEffect(() => {
    if (selectedSubCategory) {
      const matchIdx = slices.findIndex(
        (s) => s.subCategory?.toLowerCase() === selectedSubCategory.toLowerCase()
      );
      setExpandedIdx(matchIdx >= 0 ? matchIdx : 0);
    } else if (slices.length === 1) {
      setExpandedIdx(0);
    } else {
      setExpandedIdx(null);
    }
  }, [categoryKey, selectedSubCategory, searchQuery, slices]);

  const activeSlice =
    expandedIdx !== null && slices[expandedIdx] ? slices[expandedIdx] : null;

  const handleSliceActivate = (idx) => {
    setExpandedIdx(idx);
  };

  const handleQuickAdd = async (slice) => {
    if (!slice.product) {
      if (slice.category && onSelectCategory) {
        onSelectCategory(slice.category);
      }
      return;
    }
    const ok = await addToCart(
      slice.product,
      slice.product.sizes?.[0] || 'Standard',
      1,
      { openDrawer: true }
    );
    if (ok) {
      setAddedId(slice.id);
      setTimeout(() => setAddedId(''), 1500);
    }
  };

  const departmentHeading = selectedSubCategory
    ? `Koleksi ${getSubCategoryLabel(selectedSubCategory)}`
    : selectedCategories.length === 1
    ? `Koleksi Interaktif ${getCategoryLabel(selectedCategories[0])}`
    : searchQuery
    ? `Hasil Pencarian: "${searchQuery}"`
    : 'Kategori Unggulan ShopEZ';

  return (
    <section aria-label={`${departmentHeading} Banner`} className="mb-7 space-y-3">
      {/* Compact Header Strip Above the Multi-Slice Stage */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-blue-600" />
          <h1 className="font-heading text-lg sm:text-xl font-bold text-slate-900">
            {departmentHeading}
          </h1>
          <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold tabular-nums">
            {totalCount} Produk
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs">
          {expandedIdx !== null && slices.length > 1 ? (
            <button
              type="button"
              onClick={() => {
                setExpandedIdx(null);
                if (selectedSubCategory && onSelectSubCategory) {
                  onSelectSubCategory('');
                }
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-900 hover:bg-blue-600 text-white font-bold transition-colors shadow-2xs"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Semua {slices.length} Panel</span>
            </button>
          ) : (
            <span className="text-slate-500 font-medium hidden sm:inline">
              Klik salah satu panel nomor untuk melihat detail produk
            </span>
          )}
        </div>
      </div>

      {/* MAIN PINTEREST-STYLE MULTI-PANEL SLICE ACCORDION STAGE */}
      <div className="relative rounded-3xl overflow-hidden shadow-xl border border-slate-200/90 bg-slate-950 h-[340px] sm:h-[390px] flex">
        {expandedIdx === null ? (
          /* ================================================================
             MODE A: MULTI-COLUMN VERTICAL SLICE GALLERY (01 | 02 | 03 | 04...)
             ================================================================ */
          <div className="w-full h-full flex overflow-x-auto no-scrollbar">
            {slices.map((slice, idx) => (
              <motion.button
                layout
                key={slice.id}
                type="button"
                onClick={() => handleSliceActivate(idx)}
                transition={{ duration: 0.6, ease: EASE_ACCORDION }}
                className={`group relative flex-1 hover:flex-[1.45] min-w-[155px] sm:min-w-[180px] h-full ${slice.palette.bg} border-r border-white/15 last:border-r-0 p-4 sm:p-5 flex flex-col justify-between text-left overflow-hidden transition-[flex] duration-500 ease-out`}
              >
                {/* Subtle Top Highlight Glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-radial from-white/12 via-transparent to-black/25 opacity-70 group-hover:opacity-100 transition-opacity"
                />

                {/* Top Row: Bold Number (Left) + Vertical Rotated Title (Right) */}
                <div className="relative z-10 flex items-start justify-between w-full">
                  <div>
                    <div className="w-7 h-0.5 bg-white/60 mb-1.5" />
                    <span
                      className={`font-heading text-2xl sm:text-3xl font-extrabold tabular-nums tracking-tight ${slice.palette.numColor}`}
                    >
                      {slice.num}
                    </span>
                  </div>

                  {/* Signature Rotated Vertical Typography (writing-mode: vertical-rl) */}
                  <div
                    style={{ writingMode: 'vertical-rl' }}
                    className="max-h-44 overflow-hidden text-right leading-tight select-none"
                  >
                    <span className="block text-[10px] font-semibold text-white/65 tracking-wider">
                      {slice.brand}
                    </span>
                    <span className="block text-[11px] sm:text-xs font-extrabold text-white tracking-widest uppercase truncate">
                      {slice.verticalTitle || slice.shortTitle}
                    </span>
                  </div>
                </div>

                {/* Center-Bottom Tall Floating Product Showcase + Contact Shadow */}
                <div className="relative z-10 flex-1 flex flex-col items-center justify-end pb-1">
                  {slice.isCutout ? (
                    <img
                      src={slice.cutout}
                      alt={slice.headline}
                      draggable={false}
                      className="w-36 h-36 sm:w-46 sm:h-46 object-contain drop-shadow-[0_22px_24px_rgba(0,0,0,0.45)] transition-transform duration-500 group-hover:scale-110 group-hover:-translate-y-2 select-none"
                    />
                  ) : (
                    <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-2xl overflow-hidden border-2 border-white/30 shadow-2xl transition-transform duration-500 group-hover:scale-105 group-hover:-translate-y-1.5">
                      <img
                        src={slice.cutout}
                        alt={slice.headline}
                        draggable={false}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  {/* Ground Contact Shadow */}
                  <div
                    aria-hidden="true"
                    className="w-24 h-3 rounded-full bg-black/35 blur-xs mt-1 transition-transform duration-500 group-hover:scale-90"
                  />

                  {/* Bottom Price & Discount Micro-Tag */}
                  <div className="mt-2 flex items-center gap-1.5 tabular-nums">
                    <span className="text-xs sm:text-sm font-extrabold text-white">
                      {formatPrice(slice.price)}
                    </span>
                    {slice.discount > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-white/20 text-[10px] font-bold text-amber-200">
                        -{slice.discount}%
                      </span>
                    )}
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        ) : (
          /* ================================================================
             MODE B: EXPANDED CINEMATIC PANEL + LEFT/RIGHT NEIGHBOR PEEK STRIPS
             ================================================================ */
          <div className="w-full h-full flex">
            {/* Left Neighbor Peek Strip (if previous slice exists) */}
            {slices.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setExpandedIdx((expandedIdx - 1 + slices.length) % slices.length)
                }
                aria-label="Previous showcase panel"
                className={`hidden sm:flex flex-col items-center justify-between w-12 md:w-14 h-full ${
                  slices[(expandedIdx - 1 + slices.length) % slices.length].palette.bg
                } border-r border-white/20 py-5 px-1 hover:w-16 transition-all shrink-0 overflow-hidden group`}
              >
                <span className="font-heading text-sm font-extrabold text-white/90 tabular-nums">
                  {slices[(expandedIdx - 1 + slices.length) % slices.length].num}
                </span>
                <span
                  style={{ writingMode: 'vertical-rl' }}
                  className="text-[10px] font-extrabold uppercase tracking-widest text-white/80 group-hover:text-white truncate max-h-48"
                >
                  {slices[(expandedIdx - 1 + slices.length) % slices.length].shortTitle}
                </span>
                <ChevronLeft className="w-4 h-4 text-white/80 group-hover:-translate-x-0.5 transition-transform" />
              </button>
            )}

            {/* Center Wide Expanded Panel */}
            {activeSlice && (
              <div
                className={`relative flex-1 h-full ${activeSlice.palette.bg} text-white p-5 sm:p-8 lg:px-10 flex items-center overflow-hidden`}
              >
                {/* Right-Half Duotone Atmospheric Watermark Photo (Matches Pinterest Video!) */}
                {activeSlice.bgWatermark && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute right-0 top-0 bottom-0 w-1/2 hidden md:block overflow-hidden"
                  >
                    <img
                      src={activeSlice.bgWatermark}
                      alt=""
                      className="w-full h-full object-cover grayscale contrast-125 mix-blend-luminosity opacity-20 scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-current via-transparent to-transparent opacity-85" />
                  </div>
                )}

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeSlice.id}
                    initial={{ opacity: 0, x: 28 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ duration: 0.5, ease: EASE_ACCORDION }}
                    className="relative z-10 w-full grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
                  >
                    {/* Left Editorial Typography Column (Never Overlapped by Product!) */}
                    <div className="md:col-span-7 space-y-3">
                      <div className="flex items-center gap-3">
                        <div>
                          <div className="w-8 h-0.5 bg-white/70 mb-1" />
                          <span
                            className={`font-heading text-2xl sm:text-3xl font-extrabold tabular-nums ${activeSlice.palette.numColor}`}
                          >
                            {activeSlice.num}
                          </span>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold border ${activeSlice.palette.pillBg}`}
                        >
                          {activeSlice.brand}
                        </span>
                      </div>

                      <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-extrabold uppercase tracking-tight leading-[1.08] whitespace-pre-line line-clamp-2">
                        {activeSlice.headline}
                      </h2>

                      <p className="text-xs sm:text-sm text-white/85 max-w-lg line-clamp-2 leading-relaxed">
                        {activeSlice.description}
                      </p>

                      {/* Editorial Action Links */}
                      <div className="flex flex-wrap items-center gap-4 pt-1">
                        {activeSlice.isDepartmentSlice ? (
                          <button
                            type="button"
                            onClick={() =>
                              onSelectCategory && onSelectCategory(activeSlice.category)
                            }
                            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white border-b-2 border-amber-300 pb-0.5 hover:text-amber-200 transition-colors"
                          >
                            <Filter className="w-3.5 h-3.5" />
                            <span>Jelajahi {getCategoryLabel(activeSlice.category)}</span>
                            <ArrowUpRight className="w-4 h-4" />
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => navigate(`/product/${activeSlice.id}`)}
                              className="inline-flex items-center gap-1 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white border-b-2 border-amber-300 pb-0.5 hover:text-amber-200 transition-colors"
                            >
                              <span>Lihat Detail Lengkap</span>
                              <ArrowUpRight className="w-4 h-4" />
                            </button>

                            {activeSlice.subCategory && onSelectSubCategory && (
                              <button
                                type="button"
                                onClick={() =>
                                  onSelectSubCategory(
                                    selectedSubCategory.toLowerCase() ===
                                      activeSlice.subCategory.toLowerCase()
                                      ? ''
                                      : activeSlice.subCategory
                                  )
                                }
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-xs font-bold text-white transition-colors"
                              >
                                <Filter className="w-3 h-3" />
                                <span>
                                  {selectedSubCategory.toLowerCase() ===
                                  activeSlice.subCategory.toLowerCase()
                                    ? `Menampilkan ${getSubCategoryLabel(activeSlice.subCategory)} (Reset)`
                                    : `Filter Khusus ${getSubCategoryLabel(activeSlice.subCategory)}`}
                                </span>
                              </button>
                            )}
                          </>
                        )}
                      </div>

                      {/* Bottom-Left Equalizer / Live Price Action Bar (Inspired by Pinterest Reference) */}
                      <div className="pt-2 flex items-center gap-3.5">
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(activeSlice)}
                          aria-label={
                            activeSlice.isDepartmentSlice
                              ? `Filter ${activeSlice.category}`
                              : `Add ${activeSlice.headline} to cart`
                          }
                          className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-105 shrink-0 ${
                            addedId === activeSlice.id
                              ? 'bg-emerald-500 text-white'
                              : 'bg-white text-slate-900 hover:bg-amber-300'
                          }`}
                        >
                          {addedId === activeSlice.id ? (
                            <Check className="w-4 h-4" />
                          ) : activeSlice.isDepartmentSlice ? (
                            <ArrowUpRight className="w-4 h-4" />
                          ) : (
                            <ShoppingCart className="w-4 h-4" />
                          )}
                        </button>

                        {/* Decorative Pulse Bars (Visual Rhythm from Reference) */}
                        <div
                          aria-hidden="true"
                          className="hidden sm:flex items-center gap-0.5 h-6 px-1"
                        >
                          {[45, 85, 60, 100, 50, 78, 40, 90, 62, 35].map((h, i) => (
                            <span
                              key={i}
                              style={{ height: `${h}%` }}
                              className="w-0.5 rounded-full bg-white/55"
                            />
                          ))}
                        </div>

                        <div className="tabular-nums">
                          <span className="block text-[10px] font-bold uppercase tracking-wider text-white/65">
                            {activeSlice.isDepartmentSlice ? 'Mulai Dari' : 'Harga Terverifikasi'}
                          </span>
                          <div className="flex items-baseline gap-2">
                            <span className="text-lg sm:text-xl font-extrabold text-white">
                              {formatPrice(activeSlice.price)}
                            </span>
                            {activeSlice.discount > 0 && (
                              <span className="text-xs font-bold text-amber-300">
                                Diskon {activeSlice.discount}%
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right Dramatic Product Cutout Stage (Strictly Separated from Text) */}
                    <div className="hidden md:flex md:col-span-5 items-center justify-center relative">
                      {activeSlice.isCutout ? (
                        <motion.img
                          initial={{ scale: 0.85, rotate: -4, opacity: 0 }}
                          animate={{ scale: 1, rotate: 0, opacity: 1 }}
                          transition={{ duration: 0.6, ease: EASE_ACCORDION }}
                          src={activeSlice.cutout}
                          alt={activeSlice.headline}
                          draggable={false}
                          onClick={() =>
                            !activeSlice.isDepartmentSlice &&
                            navigate(`/product/${activeSlice.id}`)
                          }
                          className="w-60 h-60 lg:w-72 lg:h-72 object-contain drop-shadow-[0_28px_36px_rgba(0,0,0,0.50)] cursor-pointer hover:scale-105 transition-transform select-none"
                        />
                      ) : (
                        <div
                          onClick={() =>
                            !activeSlice.isDepartmentSlice &&
                            navigate(`/product/${activeSlice.id}`)
                          }
                          className="w-56 h-56 lg:w-64 lg:h-64 rounded-3xl overflow-hidden border-2 border-white/35 shadow-2xl cursor-pointer hover:scale-105 transition-transform"
                        >
                          <img
                            src={activeSlice.cutout}
                            alt={activeSlice.headline}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Mobile Next/Prev Overlay Controls */}
                {slices.length > 1 && (
                  <div className="sm:hidden absolute bottom-3 right-3 z-20 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedIdx((expandedIdx - 1 + slices.length) % slices.length)
                      }
                      aria-label="Previous panel"
                      className="w-8 h-8 rounded-full bg-black/35 text-white flex items-center justify-center"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedIdx((expandedIdx + 1) % slices.length)}
                      aria-label="Next panel"
                      className="w-8 h-8 rounded-full bg-black/35 text-white flex items-center justify-center"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Right Neighbor Peek Strip */}
            {slices.length > 1 && (
              <button
                type="button"
                onClick={() => setExpandedIdx((expandedIdx + 1) % slices.length)}
                aria-label="Next showcase panel"
                className={`hidden sm:flex flex-col items-center justify-between w-12 md:w-14 h-full ${
                  slices[(expandedIdx + 1) % slices.length].palette.bg
                } border-l border-white/20 py-5 px-1 hover:w-16 transition-all shrink-0 overflow-hidden group`}
              >
                <span className="font-heading text-sm font-extrabold text-white/90 tabular-nums">
                  {slices[(expandedIdx + 1) % slices.length].num}
                </span>
                <span
                  style={{ writingMode: 'vertical-rl' }}
                  className="text-[10px] font-extrabold uppercase tracking-widest text-white/80 group-hover:text-white truncate max-h-48"
                >
                  {slices[(expandedIdx + 1) % slices.length].shortTitle}
                </span>
                <ChevronRight className="w-4 h-4 text-white/80 group-hover:translate-x-0.5 transition-transform" />
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default CategoryHeroBanner;

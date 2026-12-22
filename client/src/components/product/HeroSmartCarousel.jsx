import { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  ShoppingCart,
  ArrowRight,
  Truck,
  ShieldCheck,
  Headphones,
  Check,
  Sparkles,
} from 'lucide-react';
import { formatPrice, computeSellingPrice } from '../../utils/format';
import { useCart } from '../../context/CartContext';

const HERO_SLIDES_PRESET = [
  {
    key: 'smartwatch',
    num: '01',
    png: '/images/hero-3d/smartwatch.png',
    matchKeyword: 'lunar vista',
    eyebrow: 'Smartwatch • Seri AMOLED',
    headline: 'Waktu Presisi.',
    highlight: 'Hidup Lebih Cerdas.',
    shortName: 'Smartwatch AMOLED',
    fallbackTitle: 'boAt Lunar Vista Smartwatch AMOLED 1.43" Bluetooth',
    fallbackDesc:
      'Layar AMOLED 1.43 inci tajam dengan bezel metalik, panggilan Bluetooth, lebih dari 100 mode olahraga, dan baterai tahan 7 hari.',
    fallbackCategory: 'Electronics',
    fallbackPrice: 800000,
    fallbackDiscount: 35,
    auraFrom: 'from-blue-200/65',
    auraVia: 'via-sky-100/40',
    cardBg: 'from-blue-600 to-indigo-700',
  },
  {
    key: 'headphones',
    num: '02',
    png: '/images/hero-3d/headphones.png',
    matchKeyword: 'sony',
    eyebrow: 'Audio Unggulan • Hening Maksimal',
    headline: 'Suara Studio.',
    highlight: 'Tanpa Gangguan.',
    shortName: 'Headphone Sony ANC',
    fallbackTitle: 'Sony WH-CH720N Headphone Nirkabel Noise Cancelling',
    fallbackDesc:
      'Headphone over-ear ringan dengan prosesor Sony V1 untuk peredam bising jernih dan daya tahan baterai hingga 35 jam.',
    fallbackCategory: 'Electronics',
    fallbackPrice: 3000000,
    fallbackDiscount: 33,
    auraFrom: 'from-indigo-200/65',
    auraVia: 'via-blue-100/40',
    cardBg: 'from-slate-800 to-blue-900',
  },
  {
    key: 'bangle',
    num: '03',
    png: '/images/hero-3d/bangle.png',
    matchKeyword: 'aurelia',
    eyebrow: 'Koleksi Kado Spesial • Kode: GIFT15',
    headline: 'Karya Elegan.',
    highlight: 'Hadiah Penuh Makna.',
    shortName: 'Gelang Emas 18K',
    fallbackTitle: 'Aurelia Gelang Bangle Filigree Lapis Emas 18K',
    fallbackDesc:
      'Gelang bangle filigree lapis emas 18K buatan tangan berbahan anti-alergi, lengkap dengan kotak kado beludru eksklusif.',
    fallbackCategory: 'Accessories',
    fallbackPrice: 600000,
    fallbackDiscount: 30,
    auraFrom: 'from-amber-100/80',
    auraVia: 'via-blue-50/40',
    cardBg: 'from-amber-600 to-yellow-700',
  },
  {
    key: 'sneaker',
    num: '04',
    png: '/images/hero-3d/sneaker.png',
    matchKeyword: 'air zoom',
    eyebrow: 'Performa Aktif • Lari Harian',
    headline: 'Langkah Ringan.',
    highlight: 'Laju Tanpa Batas.',
    shortName: 'Sepatu Air Zoom',
    fallbackTitle: 'Nike Air Zoom Velocity Sepatu Lari Pria',
    fallbackDesc:
      'Upper mesh sejuk berpadu bantalan busa Zoom responsif dan sol karet tahan gesek untuk kecepatan lari harian.',
    fallbackCategory: 'Sports-Equipment',
    fallbackPrice: 500000,
    fallbackDiscount: 30,
    auraFrom: 'from-sky-200/70',
    auraVia: 'via-blue-100/40',
    cardBg: 'from-blue-700 to-sky-700',
  },
  {
    key: 'handbag',
    num: '05',
    png: '/images/hero-3d/handbag.png',
    matchKeyword: 'milano',
    eyebrow: 'Koleksi Atelier • Gaya Harian',
    headline: 'Desain Berkelas.',
    highlight: 'Tampil Percaya Diri.',
    shortName: 'Tas Tote Milano',
    fallbackTitle: 'Milano Tas Tote Kulit Pebbled Elegan',
    fallbackDesc:
      'Tas tote kulit vegan anti-gores beraksen logam emas, dilengkapi ruang tablet empuk dan tali selempang lepas-pasang.',
    fallbackCategory: 'Accessories',
    fallbackPrice: 500000,
    fallbackDiscount: 28,
    auraFrom: 'from-blue-200/70',
    auraVia: 'via-indigo-100/35',
    cardBg: 'from-indigo-700 to-blue-800',
  },
];

const AUTO_ADVANCE_MS = 5800;
const SMART_EASE = [0.16, 1, 0.3, 1];

const HeroSmartCarousel = ({ catalogProducts = [] }) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [addedKey, setAddedKey] = useState('');

  // Bind each slide to its real MongoDB product document
  const slides = useMemo(() => {
    return HERO_SLIDES_PRESET.map((preset) => {
      const matched = catalogProducts.find((p) =>
        p.title?.toLowerCase().includes(preset.matchKeyword)
      );
      const price = matched?.price ?? preset.fallbackPrice;
      const discount = matched?.discount ?? preset.fallbackDiscount;
      const sellingPrice =
        matched?.sellingPrice ?? computeSellingPrice(price, discount);

      return {
        ...preset,
        product: matched || null,
        productId: matched?._id || null,
        title: matched?.title || preset.fallbackTitle,
        description: matched?.description || preset.fallbackDesc,
        category: matched?.category || preset.fallbackCategory,
        price,
        discount,
        sellingPrice,
      };
    });
  }, [catalogProducts]);

  const total = slides.length;
  const safeIdx = ((activeIndex % total) + total) % total;
  const current = slides[safeIdx];

  // Build ordered queue starting at current active slide (matches Figma Smart-Animate card queue!)
  const orderedQueue = useMemo(() => {
    return Array.from({ length: Math.min(4, total) }, (_, offset) => {
      const idx = (safeIdx + offset) % total;
      return {
        ...slides[idx],
        originalIndex: idx,
        isLead: offset === 0,
      };
    });
  }, [slides, safeIdx, total]);

  const selectSlide = useCallback(
    (nextIdx) => {
      setActiveIndex(((nextIdx % total) + total) % total);
      setProgress(0);
    },
    [total]
  );

  const handleNext = useCallback(() => {
    selectSlide(safeIdx + 1);
  }, [selectSlide, safeIdx]);

  const handlePrev = useCallback(() => {
    selectSlide(safeIdx - 1);
  }, [selectSlide, safeIdx]);

  // Smooth auto-advance + progress line fill
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (isPaused || mq?.matches) return undefined;

    const tickMs = 50;
    const step = (tickMs / AUTO_ADVANCE_MS) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev + step >= 100) {
          setActiveIndex((curr) => (curr + 1) % total);
          return 0;
        }
        return prev + step;
      });
    }, tickMs);

    return () => clearInterval(timer);
  }, [isPaused, total]);

  const targetUrl = current.productId
    ? `/product/${current.productId}`
    : `/products?category=${encodeURIComponent(current.category)}`;

  const handleQuickAdd = async () => {
    if (!current.product) {
      navigate(targetUrl);
      return;
    }
    const ok = await addToCart(
      current.product,
      current.product.sizes?.[0] || 'Standard',
      1,
      { openDrawer: true }
    );
    if (ok) {
      setAddedKey(current.key);
      setTimeout(() => setAddedKey(''), 1500);
    }
  };

  return (
    <section
      aria-label="Featured Product Showcase"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative bg-gradient-to-br from-blue-50 via-white to-sky-50/90 border-b border-blue-100/90 overflow-hidden"
    >
      {/* Subtle Theme-Matched Ambient Radial Glow restricted strictly to Right Side */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-24 top-1/2 -translate-y-1/2 w-[520px] h-[520px] lg:w-[680px] lg:h-[680px] rounded-full bg-radial ${current.auraFrom} ${current.auraVia} to-transparent blur-3xl transition-colors duration-700`}
      />

      <div className="shopez-container py-8 sm:py-10 lg:py-12 relative z-10">
        {/* Strictly Separated 12-Column Grid so Right Product NEVER Overlaps Left Copy */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
          {/* LEFT COLUMN (Cols 1-5): Clean, High-Contrast Unobstructed Editorial Text */}
          <div className="lg:col-span-5 relative z-20 space-y-4 sm:space-y-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.key}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.55, ease: SMART_EASE }}
                className="space-y-4"
              >
                {/* Department Crest Pill */}
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-blue-200 text-xs font-bold text-blue-700 shadow-2xs">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                  <span>{current.eyebrow}</span>
                </div>

                {/* Display Headline */}
                <h1 className="font-heading text-3xl sm:text-5xl lg:text-[3.1rem] font-bold text-slate-900 leading-[1.1] tracking-tight">
                  {current.headline}
                  <span className="block text-blue-600 mt-1">{current.highlight}</span>
                </h1>

                {/* Product Name & Crisp Readable Summary */}
                <div className="space-y-1.5">
                  <Link
                    to={targetUrl}
                    className="inline-block text-sm sm:text-base font-bold text-slate-800 hover:text-blue-600 transition-colors"
                  >
                    {current.title}
                  </Link>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md">
                    {current.description}
                  </p>
                </div>

                {/* Live Price & Savings Pill */}
                <div className="flex flex-wrap items-center gap-3 pt-0.5 tabular-nums">
                  <span className="text-2xl sm:text-3xl font-extrabold text-blue-700">
                    {formatPrice(current.sellingPrice)}
                  </span>
                  {current.discount > 0 && (
                    <>
                      <span className="text-sm text-slate-400 line-through">
                        {formatPrice(current.price)}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-red-500 text-white text-xs font-bold">
                        Hemat {current.discount}%
                      </span>
                    </>
                  )}
                </div>

                {/* Primary & Secondary Action Buttons */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    to={targetUrl}
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-md shadow-blue-600/20 transition-all"
                  >
                    <span>Lihat & Beli</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <button
                    type="button"
                    onClick={handleQuickAdd}
                    className={`inline-flex items-center gap-2 px-5 py-3.5 rounded-full border text-sm font-bold transition-colors ${
                      addedKey === current.key
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-white hover:bg-blue-50 border-slate-200 hover:border-blue-300 text-slate-800'
                    }`}
                  >
                    {addedKey === current.key ? (
                      <>
                        <Check className="w-4 h-4" /> Ditambahkan
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-4 h-4 text-blue-600" /> Tambah Keranjang
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* ShopEZ Value Guarantee Strip */}
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-blue-100 max-w-md">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-white border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                  <Truck className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Gratis Ongkir</p>
                  <p className="text-[11px] text-slate-500">Min. Rp 200rb</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-white border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Bayar Aman</p>
                  <p className="text-[11px] text-slate-500">100% Terjamin</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-white border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                  <Headphones className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Bantuan 24/7</p>
                  <p className="text-[11px] text-slate-500">Siap Membantu</p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (Cols 6-12): Large Featured Cutout Product + Figma-Style Expanding Card Queue */}
          <div className="lg:col-span-7 relative flex flex-col justify-between min-h-[410px] sm:min-h-[460px]">
            {/* Upper-Right Stage: Big Transparent Product Image (Never touches left column!) */}
            <div className="relative flex items-center justify-center lg:justify-end h-[250px] sm:h-[295px] pr-0 lg:pr-4">
              {/* Soft Decorative Circle Pedestal Aura strictly behind the big product */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute lg:right-12 w-56 h-56 sm:w-72 sm:h-72 rounded-full bg-gradient-to-tr from-blue-100/90 via-white to-sky-100/80 border border-blue-200/50 shadow-inner"
              />

              <AnimatePresence mode="wait">
                <motion.div
                  key={current.key}
                  initial={{ opacity: 0, x: 54, scale: 0.84 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -36, scale: 0.88 }}
                  transition={{ duration: 0.72, ease: SMART_EASE }}
                  onClick={() => navigate(targetUrl)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') navigate(targetUrl);
                  }}
                  aria-label={`Open ${current.title}`}
                  className="relative z-10 w-60 h-60 sm:w-76 sm:h-76 lg:mr-8 flex items-center justify-center cursor-pointer group"
                >
                  <img
                    src={current.png}
                    alt={current.title}
                    className="w-full h-full object-contain drop-shadow-[0_22px_32px_rgba(30,64,175,0.20)] transition-transform duration-500 group-hover:scale-105 select-none"
                    draggable={false}
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Bottom-Right Interactive Expanding Card Queue + Controls (Inspired by Pinterest Reference) */}
            <div className="relative z-20 mt-2 space-y-4">
              {/* Horizontal Smart-Animate Card Strip: Lead Card Expanded, Following Cards Compact */}
              <div className="flex items-end gap-3 overflow-x-auto no-scrollbar py-2 px-1">
                {orderedQueue.map((item) => (
                  <motion.button
                    layout
                    key={item.key}
                    type="button"
                    onClick={() => selectSlide(item.originalIndex)}
                    transition={{ duration: 0.7, ease: SMART_EASE }}
                    aria-label={`Switch showcase to ${item.shortName}`}
                    className={`relative shrink-0 rounded-2xl overflow-hidden text-left transition-shadow flex flex-col justify-between p-3 ${
                      item.isLead
                        ? `w-40 sm:w-44 h-44 sm:h-48 bg-gradient-to-br ${item.cardBg} text-white ring-3 ring-blue-500/40 shadow-xl shadow-blue-600/20`
                        : 'w-28 sm:w-32 h-36 sm:h-38 bg-white/95 hover:bg-white text-slate-800 border border-blue-100 shadow-md hover:border-blue-300'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span
                        className={`text-[10px] font-extrabold tabular-nums px-2 py-0.5 rounded-full ${
                          item.isLead
                            ? 'bg-white/20 text-white'
                            : 'bg-blue-50 text-blue-700'
                        }`}
                      >
                        -{item.discount}%
                      </span>
                      <span
                        className={`text-[10px] font-bold tabular-nums ${
                          item.isLead ? 'text-blue-100' : 'text-slate-400'
                        }`}
                      >
                        {item.num}
                      </span>
                    </div>

                    <div className="w-full flex-1 flex items-center justify-center my-1 overflow-hidden">
                      <img
                        src={item.png}
                        alt={item.shortName}
                        draggable={false}
                        className={`object-contain transition-transform duration-500 ${
                          item.isLead ? 'w-24 h-24 sm:w-26 sm:h-26 scale-105' : 'w-18 h-18 opacity-90'
                        }`}
                      />
                    </div>

                    <div>
                      <p
                        className={`text-[11px] font-bold leading-tight line-clamp-1 ${
                          item.isLead ? 'text-white' : 'text-slate-800'
                        }`}
                      >
                        {item.shortName}
                      </p>
                      <p
                        className={`text-[11px] font-extrabold tabular-nums mt-0.5 ${
                          item.isLead ? 'text-amber-300' : 'text-blue-700'
                        }`}
                      >
                        {formatPrice(item.sellingPrice)}
                      </p>
                    </div>
                  </motion.button>
                ))}
              </div>

              {/* Bottom Controls Row: Circular < > Buttons + Progress Line + Bold Slide Number */}
              <div className="flex items-center gap-4 pt-1">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous showcase product"
                    className="w-10 h-10 rounded-full bg-white hover:bg-blue-600 text-slate-800 hover:text-white border border-blue-200 hover:border-blue-600 shadow-xs flex items-center justify-center transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next showcase product"
                    className="w-10 h-10 rounded-full bg-white hover:bg-blue-600 text-slate-800 hover:text-white border border-blue-200 hover:border-blue-600 shadow-xs flex items-center justify-center transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Animated Progress Track */}
                <div className="flex-1 h-1 rounded-full bg-blue-100 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full transition-all duration-75"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                {/* Editorial Slide Counter (Matches Pinterest Reference) */}
                <div className="font-heading text-xl sm:text-2xl font-bold text-blue-700 tabular-nums shrink-0">
                  {current.num}
                  <span className="text-xs font-semibold text-slate-400 ml-1">
                    / 0{total}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSmartCarousel;

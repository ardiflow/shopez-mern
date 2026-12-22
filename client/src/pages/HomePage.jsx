import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Flame,
  Sparkles,
  Gift,
  Copy,
  Check,
  Send,
  Star,
} from 'lucide-react';
import api from '../services/api';
import { useStoreConfig } from '../context/StoreConfigContext';
import { useToast } from '../context/ToastContext';
import ProductCard from '../components/product/ProductCard';
import HeroSmartCarousel from '../components/product/HeroSmartCarousel';
import ProductImage from '../components/ui/ProductImage';
import { ProductCardSkeleton } from '../components/ui/Primitives';
import { CATEGORY_VISUALS } from '../utils/format';

const TRUSTED_BRANDS = [
  'Apple',
  'Samsung',
  'Sony',
  'Realme',
  'boAt',
  'Nike',
  'Philips',
  'Aurelia Studio',
];

const DEMO_TESTIMONIALS = [
  {
    id: 't1',
    name: 'Sarah Jenkins',
    role: 'Pembeli Terverifikasi (Demo)',
    quote:
      'Menemukan gelang filigree lapis emas 18K di bagian Rekomendasi Untuk Anda dan langsung mengirimnya ke Emily lengkap dengan kartu ucapan dalam hitungan menit.',
    rating: 5,
  },
  {
    id: 't2',
    name: 'Rahul Pratama',
    role: 'Pembeli Terverifikasi (Demo)',
    quote:
      'Filter harga dan diskon sangat rapi, mudah sekali membandingkan earbuds ANC dan sepatu lari. Pelacakan status pengirimannya juga sangat jelas.',
    rating: 5,
  },
  {
    id: 't3',
    name: 'Nadia Putri',
    role: 'Pembeli Terverifikasi (Demo)',
    quote:
      'Rincian harga normal, potongan diskon, dan kode promo di keranjang sangat transparan tanpa biaya tersembunyi saat checkout.',
    rating: 5,
  },
];

const HomePage = () => {
  const navigate = useNavigate();
  const { config, categorySummary } = useStoreConfig();
  const { showToast } = useToast();

  const [trending, setTrending] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [allCatalogSample, setAllCatalogSample] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [copiedCode, setCopiedCode] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');

  useEffect(() => {
    const fetchSections = async () => {
      setLoadingCatalog(true);
      try {
        const [trendRes, recRes, newRes, fullRes] = await Promise.all([
          api.get('/products?featured=trending&limit=5'),
          api.get('/products/recommended?limit=4'),
          api.get('/products?featured=new&limit=4'),
          api.get('/products?limit=25'),
        ]);
        setTrending(trendRes.data.products || []);
        setRecommended(recRes.data.products || []);
        setNewArrivals(newRes.data.products || []);
        setAllCatalogSample(fullRes.data.products || []);
      } catch {
        // Fallback silently handled
      } finally {
        setLoadingCatalog(false);
      }
    };
    fetchSections();
  }, []);

  const copyPromo = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    showToast(`Kode promo ${code} disalin! Gunakan di keranjang atau checkout.`);
    setTimeout(() => setCopiedCode(''), 2200);
  };

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) {
      showToast('Masukkan alamat email yang valid.', 'error');
      return;
    }
    showToast('Berhasil berlangganan! Info promo ShopEZ akan dikirim ke email Anda.');
    setNewsletterEmail('');
  };

  const categoriesToDisplay = (
    config.categories && config.categories.length > 0
      ? config.categories
      : Object.keys(CATEGORY_VISUALS)
  ).slice(0, 8);

  return (
    <div className="space-y-12 sm:space-y-14 pb-6">
      {/* 1. HERO SMART CAROUSEL (Pinterest Smart-Animate Card Queue + Large Unobstructed Right Product) */}
      <HeroSmartCarousel catalogProducts={allCatalogSample} />

      {/* 2. SHOP BY CATEGORY (8-Card Visual Strip Matching UI Reference) */}
      <section className="shopez-container">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900">
              Belanja per <span className="text-blue-600">Kategori</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Jelajahi pilihan kategori produk untuk berbagai kebutuhan harian Anda
            </p>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-white border border-slate-200 hover:border-blue-300 text-xs sm:text-sm font-semibold text-slate-700 hover:text-blue-600 transition-colors shrink-0"
          >
            Lihat Semua <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
          {categoriesToDisplay.map((catName) => {
            const visual = CATEGORY_VISUALS[catName] || {
              shortLabel: catName,
              image:
                categorySummary.find((c) => c.name === catName)?.image ||
                'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=400&q=80',
            };
            const countObj = categorySummary.find((c) => c.name === catName);

            return (
              <Link
                key={catName}
                to={`/products?category=${encodeURIComponent(catName)}`}
                className="shopez-card shopez-card-hover p-3 flex flex-col items-center text-center group"
              >
                <div className="w-full aspect-square rounded-xl bg-slate-100 overflow-hidden mb-2.5">
                  <ProductImage
                    src={visual.image}
                    alt={catName}
                    category={catName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <span className="text-xs font-bold text-slate-800 group-hover:text-blue-600 line-clamp-1">
                  {visual.shortLabel || catName}
                </span>
                {countObj && (
                  <span className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                    {countObj.count} produk
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. TRENDING PRODUCTS (5-Column Retail Showcase Matching UI Reference) */}
      <section className="shopez-container">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900">
                Produk Populer
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Produk paling diminati pelanggan ShopEZ minggu ini
              </p>
            </div>
          </div>
          <Link
            to="/products?sort=popular"
            className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-white border border-slate-200 hover:border-blue-300 text-xs sm:text-sm font-semibold text-slate-700 hover:text-blue-600 transition-colors shrink-0"
          >
            Lihat Semua Produk <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {loadingCatalog
            ? Array.from({ length: 5 }).map((_, idx) => <ProductCardSkeleton key={idx} />)
            : trending.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
        </div>
      </section>

      {/* 4. DUAL PROMOTIONAL BANNERS (Matches UI Reference Split Banners) */}
      <section className="shopez-container">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Left Promo: Diskon 20% */}
          <div className="rounded-3xl bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-md">
            <div className="space-y-2.5 max-w-md">
              <span className="inline-block px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold">
                Promo Hemat Spesial!
              </span>
              <h3 className="font-heading text-2xl sm:text-3xl font-bold leading-tight">
                Diskon <span className="text-amber-300">20%</span> untuk Belanja di Atas Rp 200.000
              </h3>
              <p className="text-xs sm:text-sm text-blue-100">
                Gabungkan potongan harga produk dengan ekstra diskon checkout memakai kode promo{' '}
                <strong className="text-white">SHOPEZ20</strong>.
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => copyPromo('SHOPEZ20')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-blue-700 text-xs font-bold hover:bg-blue-50 transition-colors"
                >
                  {copiedCode === 'SHOPEZ20' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" /> SHOPEZ20 Disalin
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Salin Kode: SHOPEZ20
                    </>
                  )}
                </button>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition-colors"
                >
                  Belanja Sekarang <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Right Promo: Koleksi Kado Gelang */}
          <div className="rounded-3xl bg-gradient-to-r from-indigo-700 to-blue-900 text-white p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-md">
            <div className="space-y-2.5 max-w-md">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-semibold">
                <Gift className="w-3.5 h-3.5 text-amber-300" /> Koleksi Kado Spesial
              </span>
              <h3 className="font-heading text-2xl sm:text-3xl font-bold leading-tight">
                Gelang & Aksesoris Siap Kirim untuk Kado
              </h3>
              <p className="text-xs sm:text-sm text-indigo-100">
                Kirim langsung ke orang tersayang lengkap dengan catatan ucapan dan ekstra diskon 15% kode{' '}
                <strong className="text-white">GIFT15</strong>.
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/products?subCategory=Bracelets')}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-white text-indigo-800 text-xs font-bold hover:bg-indigo-50 transition-colors"
                >
                  Lihat Koleksi Gelang <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => copyPromo('GIFT15')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" /> Kode: GIFT15
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. RECOMMENDED FOR YOU (ShopEZ PDF Scenario Step #2) */}
      <section className="shopez-container">
        <div className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-8 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-heading text-2xl font-bold text-slate-900">
                  Rekomendasi Untuk Anda
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Pilihan kado favorit, gelang elegan, dan produk berperingkat tinggi
                </p>
              </div>
            </div>
            <Link
              to="/products?category=Accessories"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Jelajahi Aksesoris Fashion <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {loadingCatalog
              ? Array.from({ length: 4 }).map((_, idx) => <ProductCardSkeleton key={idx} />)
              : recommended.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
          </div>
        </div>
      </section>

      {/* 6. NEW ARRIVALS */}
      {newArrivals.length > 0 && (
        <section className="shopez-container">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-heading text-2xl font-bold text-slate-900">Produk Terbaru</h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Koleksi terbaru dari kategori smartphone, fashion, dan perlengkapan rumah
              </p>
            </div>
            <Link
              to="/products?sort=newest"
              className="text-xs sm:text-sm font-semibold text-blue-600 hover:underline"
            >
              Lihat Semua Terbaru →
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {newArrivals.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* 7. TRUSTED BRANDS STRIP (Matches UI Reference) */}
      <section className="shopez-container">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-5 px-6 rounded-2xl bg-white border border-slate-200">
          <div className="shrink-0">
            <h3 className="text-base font-bold text-slate-900">Merek Pilihan Kami</h3>
            <p className="text-xs text-slate-500">Mitra Katalog 100% Original</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            {TRUSTED_BRANDS.map((brand) => (
              <Link
                key={brand}
                to={`/products?search=${encodeURIComponent(brand)}`}
                className="px-4 py-2 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200/80 hover:border-blue-200 text-xs sm:text-sm font-bold text-slate-700 hover:text-blue-700 transition-colors"
              >
                {brand}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CUSTOMER EXPERIENCES (Clearly Labeled Academic Demo Reviews) */}
      <section className="shopez-container">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <h2 className="font-heading text-2xl font-bold text-slate-900">
              Pengalaman Pelanggan
            </h2>
            <p className="text-xs text-slate-500">
              Contoh ulasan demo yang menggambarkan skenario belanja di ShopEZ
            </p>
          </div>
          <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200 self-start sm:self-auto">
            Data Demonstrasi Akademik
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {DEMO_TESTIMONIALS.map((item) => (
            <div key={item.id} className="shopez-card p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1 text-amber-400 mb-3">
                  {Array.from({ length: item.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-slate-700 leading-relaxed mb-4">“{item.quote}”</p>
              </div>
              <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
                <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center">
                  {item.name.slice(0, 1)}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">{item.name}</p>
                  <p className="text-[11px] text-slate-500">{item.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 9. NEWSLETTER CALLOUT (Matches UI Reference) */}
      <section className="shopez-container">
        <div className="rounded-3xl bg-gradient-to-r from-blue-50 via-blue-100/70 to-blue-50 border border-blue-200 p-6 sm:p-8 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Send className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-heading text-xl font-bold text-slate-900">
                Berlangganan Newsletter Kami
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                Dapatkan info flash sale, panduan kado musiman, dan kode promo langsung di email Anda.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleNewsletter}
            className="w-full lg:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 min-w-0 lg:min-w-[420px]"
          >
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Masukkan alamat email Anda"
              aria-label="Alamat email untuk newsletter"
              className="flex-1 h-11 px-4 rounded-full bg-white border border-slate-200 text-sm text-slate-900 focus:border-blue-500"
            />
            <button
              type="submit"
              className="h-11 px-6 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold transition-colors shrink-0"
            >
              Langganan
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};

export default HomePage;

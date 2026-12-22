import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingBag,
  Search,
  User,
  Heart,
  ShoppingCart,
  LayoutGrid,
  Menu,
  X,
  Truck,
  Sparkles,
  LayoutDashboard,
  LogOut,
  Package,
  ChevronDown,
  Check,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useStoreConfig } from '../../context/StoreConfigContext';
import { formatPrice, getCategoryLabel, getSubCategoryLabel } from '../../utils/format';
import ProductImage from '../ui/ProductImage';

const SUBCATEGORY_TO_CATEGORY = {
  bracelets: 'accessories',
  handbags: 'accessories',
  audio: 'electronics',
  wearables: 'electronics',
  headphones: 'electronics',
  smartphones: 'mobiles',
  cricket: 'sports-equipment',
  footwear: 'sports-equipment',
  'indoor games': 'sports-equipment',
  outerwear: 'fashion',
  dresses: 'fashion',
  hoodies: 'fashion',
  'kitchen appliances': 'home & living',
  lighting: 'home & living',
  skincare: 'beauty',
  'gourmet & beverages': 'groceries',
};

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { summary, setIsDrawerOpen } = useCart();
  const { wishlistCount } = useWishlist();
  const { config, activeProductCategory } = useStoreConfig();

  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState({ products: [], categories: [] });
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showCategoriesMenu, setShowCategoriesMenu] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const searchRef = useRef(null);
  const catMenuRef = useRef(null);
  const accountMenuRef = useRef(null);

  // Determine current active navigation states from URL & active PDP category
  const urlParams = new URLSearchParams(location.search);
  const urlSearchParam = urlParams.get('search') || '';
  const selectedCategories = (urlParams.get('category') || '')
    .split(',')
    .map((c) => c.trim().toLowerCase())
    .filter(Boolean);
  const selectedSubCategory = (urlParams.get('subCategory') || '').trim().toLowerCase();

  const isHomeActive = location.pathname === '/';
  const isAllProductsActive =
    location.pathname === '/products' &&
    selectedCategories.length === 0 &&
    !selectedSubCategory;

  const isCategoryActive = (catName) => {
    const normalized = String(catName || '').trim().toLowerCase();
    if (!normalized) return false;

    if (location.pathname === '/products') {
      if (selectedCategories.includes(normalized)) return true;
      if (
        selectedCategories.length === 0 &&
        selectedSubCategory &&
        SUBCATEGORY_TO_CATEGORY[selectedSubCategory] === normalized
      ) {
        return true;
      }
      return false;
    }

    if (location.pathname.startsWith('/product/') && activeProductCategory) {
      return activeProductCategory.trim().toLowerCase() === normalized;
    }

    return false;
  };

  const isGiftFinderActive =
    location.pathname === '/products' && selectedSubCategory === 'bracelets';
  const isTrackOrderActive =
    location.pathname === '/profile' && (urlParams.get('tab') || 'orders') === 'orders';
  const isWishlistActive =
    location.pathname === '/profile' && urlParams.get('tab') === 'wishlist';
  const isCartRouteActive =
    location.pathname === '/cart' || location.pathname === '/checkout';

  // Keep search input synchronized with URL search parameter when navigating menus
  useEffect(() => {
    setQuery(urlSearchParam);
  }, [location.pathname, urlSearchParam]);

  // Debounced search suggestions
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions({ products: [], categories: [] });
      return undefined;
    }

    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get(`/products/suggestions?q=${encodeURIComponent(trimmed)}`);
        setSuggestions({
          products: data.products || [],
          categories: data.categories || [],
        });
      } catch {
        // Ignore silent autocomplete errors
      }
    }, 240);

    return () => clearTimeout(timer);
  }, [query]);

  // Close popovers on outside click
  useEffect(() => {
    const onDocClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
      if (catMenuRef.current && !catMenuRef.current.contains(e.target)) {
        setShowCategoriesMenu(false);
      }
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target)) {
        setShowAccountMenu(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setShowSuggestions(false);
    setMobileMenuOpen(false);
    if (query.trim()) {
      navigate(`/products?search=${encodeURIComponent(query.trim())}`);
    } else {
      navigate('/products');
    }
  };

  const categories = config.categories || [
    'Accessories',
    'Fashion',
    'Mobiles',
    'Electronics',
    'Sports-Equipment',
    'Home & Living',
    'Beauty',
    'Groceries',
  ];

  const anyCategorySelected = categories.some((c) => isCategoryActive(c));
  const activeCategoryLabel = categories.find((c) => isCategoryActive(c));

  const getDesktopNavLinkClass = (active) =>
    `relative px-3 py-1.5 rounded-full text-xs lg:text-sm transition-all whitespace-nowrap ${
      active
        ? 'text-blue-700 bg-blue-50 font-bold ring-1 ring-blue-200 shadow-2xs'
        : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50 font-medium'
    }`;

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-full focus:bg-blue-600 focus:text-white focus:text-sm focus:font-semibold"
      >
        Lewati ke konten utama
      </a>

      {/* Top Announcement Utility Bar */}
      <div className="bg-blue-50 border-b border-blue-100 text-xs text-slate-700">
        <div className="shopez-container py-2 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-medium truncate">
            <Truck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span className="truncate">{config.announcement}</span>
          </div>
          <div className="hidden md:flex items-center gap-4 shrink-0 font-medium text-slate-600">
            <Link
              to="/products?subCategory=Bracelets"
              aria-current={isGiftFinderActive ? 'page' : undefined}
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full transition-colors ${
                isGiftFinderActive
                  ? 'bg-blue-600 text-white font-bold'
                  : 'text-blue-700 hover:bg-blue-100/70'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" /> Cari Kado
            </Link>
            <span className="text-slate-300">|</span>
            <Link
              to={isAuthenticated ? '/profile?tab=orders' : '/login'}
              aria-current={isTrackOrderActive ? 'page' : undefined}
              className={`px-2 py-0.5 rounded-full transition-colors ${
                isTrackOrderActive
                  ? 'bg-blue-600 text-white font-bold'
                  : 'hover:text-blue-600'
              }`}
            >
              Lacak Pesanan
            </Link>
            {isAdmin && (
              <>
                <span className="text-slate-300">|</span>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1 text-blue-700 font-semibold hover:underline"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" /> Dasbor Admin
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
        <div className="shopez-container py-3.5 flex items-center justify-between gap-3 sm:gap-6">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs group-hover:bg-blue-700 transition-colors">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <span className="block font-heading text-xl font-bold tracking-tight text-slate-900 leading-none">
                Shop<span className="text-blue-600">EZ</span>
              </span>
              <span className="hidden sm:block text-[11px] font-medium text-slate-500 mt-0.5">
                Belanja Cerdas, Hidup Lebih Baik
              </span>
            </div>
          </Link>

          {/* Pill Search Bar (Desktop & Tablet) */}
          <div ref={searchRef} className="hidden md:block flex-1 max-w-xl relative">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <input
                type="search"
                value={query}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder="Cari elektronik, gelang, fashion, handphone..."
                aria-label="Cari produk"
                className="w-full h-11 pl-4 pr-13 rounded-full bg-slate-100/90 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 transition-colors"
              />
              <button
                type="submit"
                aria-label="Submit search"
                className="absolute right-1.5 w-8 h-8 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center transition-colors"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            {/* Live Search Dropdown */}
            {showSuggestions &&
              query.trim().length >= 2 &&
              (suggestions.products.length > 0 || suggestions.categories.length > 0) && (
                <div className="absolute left-0 right-0 top-12 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-50">
                  {suggestions.categories.length > 0 && (
                    <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-100 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-semibold text-slate-500 mr-1">
                        Kategori:
                      </span>
                      {suggestions.categories.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            setShowSuggestions(false);
                            navigate(`/products?category=${encodeURIComponent(cat)}`);
                          }}
                          className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100"
                        >
                          {getCategoryLabel(cat)}
                        </button>
                      ))}
                    </div>
                  )}
                  <ul className="divide-y divide-slate-100">
                    {suggestions.products.map((item) => (
                      <li key={item._id}>
                        <Link
                          to={`/product/${item._id}`}
                          onClick={() => setShowSuggestions(false)}
                          className="flex items-center gap-3 px-4 py-2.5 hover:bg-blue-50/50 transition-colors"
                        >
                          <ProductImage
                            src={item.mainImg}
                            alt={item.title}
                            category={item.category}
                            className="w-10 h-10 rounded-lg object-cover bg-slate-100 shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-slate-900 truncate">
                              {item.title}
                            </p>
                            <p className="text-xs text-slate-500">
                              {item.subCategory ? getSubCategoryLabel(item.subCategory) : getCategoryLabel(item.category)}
                            </p>
                          </div>
                          <span className="text-sm font-bold text-blue-700 tabular-nums">
                            {formatPrice(item.sellingPrice)}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
          </div>

          {/* Right User Actions */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            {/* Account Menu */}
            {isAuthenticated ? (
              <div ref={accountMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setShowAccountMenu((v) => !v)}
                  className={`inline-flex items-center gap-2 px-3 py-2 rounded-full text-sm font-semibold transition-colors ${
                    location.pathname === '/profile'
                      ? 'bg-blue-50 text-blue-700 ring-1 ring-blue-200'
                      : 'hover:bg-slate-100 text-slate-800'
                  }`}
                >
                  <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">
                    {user.username?.slice(0, 1).toUpperCase()}
                  </div>
                  <span className="hidden lg:inline max-w-[110px] truncate">
                    {user.username.split(' ')[0]}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500 hidden sm:block" />
                </button>

                {showAccountMenu && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-sm font-bold text-slate-900 truncate">{user.username}</p>
                      <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    </div>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setShowAccountMenu(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-50"
                      >
                        <LayoutDashboard className="w-4 h-4" /> Dasbor Admin
                      </Link>
                    )}
                    <Link
                      to="/profile"
                      onClick={() => setShowAccountMenu(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <User className="w-4 h-4 text-slate-400" /> Profil Saya
                    </Link>
                    <Link
                      to="/profile?tab=orders"
                      onClick={() => setShowAccountMenu(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <Package className="w-4 h-4 text-slate-400" /> Pesanan Saya
                    </Link>
                    <button
                      type="button"
                      onClick={async () => {
                        setShowAccountMenu(false);
                        await logout();
                        navigate('/');
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 border-t border-slate-100 mt-1"
                    >
                      <LogOut className="w-4 h-4" /> Keluar
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
                  location.pathname === '/login' || location.pathname === '/register'
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-50 hover:bg-blue-100 text-blue-700'
                }`}
              >
                <User className="w-4 h-4" />
                <span>Masuk</span>
              </Link>
            )}

            {/* Wishlist Button */}
            <Link
              to={isAuthenticated ? '/profile?tab=wishlist' : '/login'}
              aria-label={`Wishlist (${wishlistCount} items)`}
              className={`relative p-2.5 rounded-full transition-colors ${
                isWishlistActive
                  ? 'bg-red-50 text-red-600 ring-1 ring-red-200'
                  : 'hover:bg-slate-100 text-slate-700'
              }`}
            >
              <Heart className={`w-5 h-5 ${isWishlistActive ? 'fill-red-500 text-red-500' : ''}`} />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart Trigger */}
            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              aria-label={`Shopping cart (${summary.totalQuantity} items)`}
              className={`relative inline-flex items-center gap-2 px-3 py-2 rounded-full transition-colors ${
                isCartRouteActive
                  ? 'bg-blue-50 text-blue-700 ring-1 ring-blue-200'
                  : 'hover:bg-slate-100 text-slate-800'
              }`}
            >
              <div className="relative">
                <ShoppingCart className="w-5 h-5" />
                <span className="absolute -top-2 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {summary.totalQuantity}
                </span>
              </div>
              <span className="hidden xl:inline text-xs font-bold tabular-nums">
                {formatPrice(summary.finalPrice)}
              </span>
            </button>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="md:hidden px-4 pb-3">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari produk, gelang, handphone..."
              aria-label="Cari produk"
              className="w-full h-10 pl-4 pr-11 rounded-full bg-slate-100 border border-slate-200 text-sm"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute right-1.5 w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

        {/* Secondary Category Navigation Bar (Desktop) */}
        <nav
          aria-label="Primary categories"
          className="hidden md:block border-t border-slate-100 bg-white"
        >
          <div className="shopez-container py-2 flex items-center gap-2 lg:gap-2.5">
            {/* All Categories Pill Dropdown */}
            <div ref={catMenuRef} className="relative shrink-0 mr-1">
              <button
                type="button"
                onClick={() => setShowCategoriesMenu((v) => !v)}
                className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  anyCategorySelected
                    ? 'bg-slate-900 hover:bg-slate-800 text-white'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>
                  {activeCategoryLabel
                    ? `Kategori: ${getCategoryLabel(activeCategoryLabel)}`
                    : 'Semua Kategori'}
                </span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {showCategoriesMenu && (
                <div className="absolute left-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50">
                  <Link
                    to="/products"
                    onClick={() => setShowCategoriesMenu(false)}
                    className={`flex items-center justify-between px-4 py-2 text-sm transition-colors ${
                      isAllProductsActive
                        ? 'bg-blue-50 text-blue-700 font-bold'
                        : 'font-medium text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>Semua Produk</span>
                    {isAllProductsActive && <Check className="w-4 h-4 text-blue-600" />}
                  </Link>
                  <div className="my-1 border-t border-slate-100" />
                  {categories.map((cat) => {
                    const active = isCategoryActive(cat);
                    return (
                      <Link
                        key={cat}
                        to={`/products?category=${encodeURIComponent(cat)}`}
                        onClick={() => setShowCategoriesMenu(false)}
                        aria-current={active ? 'page' : undefined}
                        className={`flex items-center justify-between px-4 py-2 text-sm transition-colors ${
                          active
                            ? 'bg-blue-50 text-blue-700 font-bold'
                            : 'font-medium text-slate-700 hover:bg-blue-50/60 hover:text-blue-700'
                        }`}
                      >
                        <span>{getCategoryLabel(cat)}</span>
                        {active && <Check className="w-4 h-4 text-blue-600" />}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Horizontal Menu Items with Explicit Active Indicator */}
            <div className="flex items-center gap-1 lg:gap-1.5 overflow-x-auto overflow-y-hidden no-scrollbar py-1">
              <Link
                to="/"
                aria-current={isHomeActive ? 'page' : undefined}
                className={getDesktopNavLinkClass(isHomeActive)}
              >
                Beranda
              </Link>

              <Link
                to="/products"
                aria-current={isAllProductsActive ? 'page' : undefined}
                className={getDesktopNavLinkClass(isAllProductsActive)}
              >
                Semua Produk
              </Link>

              {categories.map((cat) => {
                const active = isCategoryActive(cat);
                return (
                  <Link
                    key={cat}
                    to={`/products?category=${encodeURIComponent(cat)}`}
                    aria-current={active ? 'page' : undefined}
                    className={getDesktopNavLinkClass(active)}
                  >
                    {getCategoryLabel(cat)}
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3 shadow-lg">
            <div className="flex flex-col gap-1">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                aria-current={isHomeActive ? 'page' : undefined}
                className={`px-3 py-2 rounded-xl text-sm font-semibold ${
                  isHomeActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-900 hover:bg-blue-50'
                }`}
              >
                Beranda
              </Link>
              <Link
                to="/products"
                onClick={() => setMobileMenuOpen(false)}
                aria-current={isAllProductsActive ? 'page' : undefined}
                className={`px-3 py-2 rounded-xl text-sm font-semibold ${
                  isAllProductsActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-900 hover:bg-blue-50'
                }`}
              >
                Semua Produk
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-xl text-sm font-semibold text-blue-700 bg-blue-50"
                >
                  Dasbor Admin
                </Link>
              )}
            </div>
            <div className="pt-2 border-t border-slate-100">
              <p className="px-3 text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Kategori
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {categories.map((cat) => {
                  const active = isCategoryActive(cat);
                  return (
                    <Link
                      key={cat}
                      to={`/products?category=${encodeURIComponent(cat)}`}
                      onClick={() => setMobileMenuOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'bg-slate-50 text-slate-700 hover:bg-blue-50 hover:text-blue-700'
                      }`}
                    >
                      {getCategoryLabel(cat)}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
};

export default Navbar;

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  SlidersHorizontal,
  X,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import ProductCard from '../components/product/ProductCard';
import CategoryHeroBanner from '../components/product/CategoryHeroBanner';
import {
  Breadcrumbs,
  ProductCardSkeleton,
  EmptyState,
  ErrorState,
  Pagination,
} from '../components/ui/Primitives';

import {
  formatPrice,
  getCategoryLabel,
  getSubCategoryLabel,
  getGenderLabel,
} from '../utils/format';

const SORT_OPTIONS = [
  { value: 'popular', label: 'Paling Populer' },
  { value: 'price_asc', label: 'Harga (Termurah)' },
  { value: 'price_desc', label: 'Harga (Termahal)' },
  { value: 'discount', label: 'Diskon Terbesar' },
  { value: 'rating', label: 'Rating Pelanggan' },
  { value: 'newest', label: 'Produk Terbaru' },
];

const GENDER_OPTIONS = ['Men', 'Women', 'Unisex'];

const BUDGET_PRESETS = [
  { label: 'Di bawah Rp 300rb', min: '', max: '300000' },
  { label: 'Rp 300rb – Rp 600rb', min: '300000', max: '600000' },
  { label: 'Rp 600rb – Rp 3jt', min: '600000', max: '3000000' },
  { label: 'Di atas Rp 3jt', min: '3000000', max: '' },
];

const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Read filters from URL search params
  const categoryParam = searchParams.get('category') || '';
  const genderParam = searchParams.get('gender') || '';
  const selectedCategories = categoryParam.split(',').filter(Boolean);
  const selectedGenders = genderParam.split(',').filter(Boolean);
  const selectedSubCategory = searchParams.get('subCategory') || '';
  const searchQuery = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || 'popular';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const minRating = searchParams.get('minRating') || '';
  const inStockOnly = searchParams.get('inStock') === 'true';
  const page = Number(searchParams.get('page') || '1');

  const [products, setProducts] = useState([]);
  const [bannerPool, setBannerPool] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1, limit: 12 });
  const [facets, setFacets] = useState({
    categories: [
      'Accessories',
      'Electronics',
      'Fashion',
      'Groceries',
      'Home & Living',
      'Beauty',
      'Mobiles',
      'Sports-Equipment',
    ],
    subCategories: ['Bracelets', 'Handbags', 'Audio', 'Smartphones', 'Footwear', 'Cricket'],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [localMinPrice, setLocalMinPrice] = useState(minPrice);
  const [localMaxPrice, setLocalMaxPrice] = useState(maxPrice);

  useEffect(() => {
    setLocalMinPrice(minPrice);
    setLocalMaxPrice(maxPrice);
  }, [minPrice, maxPrice]);

  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.set('search', searchQuery);
      if (categoryParam) params.set('category', categoryParam);
      if (selectedSubCategory) params.set('subCategory', selectedSubCategory);
      if (genderParam) params.set('gender', genderParam);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (minRating) params.set('minRating', minRating);
      if (inStockOnly) params.set('inStock', 'true');
      params.set('sort', sort);
      params.set('page', String(page));
      params.set('limit', '12');

      const { data } = await api.get(`/products?${params.toString()}`);
      setProducts(data.products || []);
      setPagination(data.pagination || { total: 0, page: 1, pages: 1, limit: 12 });
      if (data.facets) {
        setFacets((prev) => ({
          ...prev,
          categories: data.facets.categories?.length ? data.facets.categories : prev.categories,
          subCategories: data.facets.subCategories?.length
            ? data.facets.subCategories
            : prev.subCategories,
        }));
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal memuat daftar produk.'));
    } finally {
      setLoading(false);
    }
  }, [
    searchQuery,
    categoryParam,
    selectedSubCategory,
    genderParam,
    minPrice,
    maxPrice,
    minRating,
    inStockOnly,
    sort,
    page,
  ]);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  // Keep full department product lineup available so multi-slice banner retains neighbor peek strips even when filtering a subcategory
  useEffect(() => {
    const SUB_PARENT = {
      bracelets: 'Accessories',
      handbags: 'Accessories',
      audio: 'Electronics',
      wearables: 'Electronics',
      headphones: 'Electronics',
      smartphones: 'Mobiles',
      footwear: 'Sports-Equipment',
      cricket: 'Sports-Equipment',
      'indoor games': 'Sports-Equipment',
      dresses: 'Fashion',
      outerwear: 'Fashion',
      hoodies: 'Fashion',
      'kitchen appliances': 'Home & Living',
      lighting: 'Home & Living',
      skincare: 'Beauty',
      'gourmet & beverages': 'Groceries',
    };
    const resolvedCategory =
      categoryParam ||
      (selectedSubCategory ? SUB_PARENT[selectedSubCategory.toLowerCase()] || '' : '');

    if (!resolvedCategory) {
      setBannerPool([]);
      return;
    }

    let active = true;
    api
      .get(`/products?category=${encodeURIComponent(resolvedCategory)}&limit=8`)
      .then(({ data }) => {
        if (active) setBannerPool(data.products || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [categoryParam, selectedSubCategory]);

  const updateParams = (mutator) => {
    const next = new URLSearchParams(searchParams);
    mutator(next);
    next.set('page', '1');
    setSearchParams(next);
  };

  const toggleMultiParam = (key, value, currentList) => {
    updateParams((next) => {
      const updated = currentList.includes(value)
        ? currentList.filter((item) => item !== value)
        : [...currentList, value];
      if (updated.length > 0) next.set(key, updated.join(','));
      else next.delete(key);
    });
  };

  const applyPriceRange = (e) => {
    e.preventDefault();
    updateParams((next) => {
      if (localMinPrice) next.set('minPrice', localMinPrice);
      else next.delete('minPrice');
      if (localMaxPrice) next.set('maxPrice', localMaxPrice);
      else next.delete('maxPrice');
    });
  };

  const clearAllFilters = () => {
    setSearchParams({});
  };

  const hasActiveFilters =
    selectedCategories.length > 0 ||
    selectedGenders.length > 0 ||
    Boolean(selectedSubCategory) ||
    Boolean(searchQuery) ||
    Boolean(minPrice) ||
    Boolean(maxPrice) ||
    Boolean(minRating) ||
    inStockOnly;

  const renderFilterControls = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <span className="text-base font-bold text-slate-900">Filter</span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Semua
          </button>
        )}
      </div>

      {/* Sort By */}
      <div>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
          Urutkan
        </h3>
        <div className="space-y-2">
          {SORT_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer hover:text-blue-600"
            >
              <input
                type="radio"
                name="catalog-sort"
                checked={sort === opt.value}
                onChange={() =>
                  updateParams((next) => {
                    next.set('sort', opt.value);
                  })
                }
                className="w-4 h-4 accent-blue-600"
              />
              <span className={sort === opt.value ? 'font-semibold text-blue-700' : ''}>
                {opt.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Categories */}
      <div>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
          Kategori
        </h3>
        <div className="space-y-2">
          {facets.categories.map((cat) => {
            const checked = selectedCategories.includes(cat);
            return (
              <label
                key={cat}
                className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer hover:text-blue-600"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleMultiParam('category', cat, selectedCategories)}
                  className="w-4 h-4 rounded accent-blue-600"
                />
                <span className={checked ? 'font-semibold text-blue-700' : ''}>
                  {getCategoryLabel(cat)}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Sub-Collection / Style Quick Pills */}
      {facets.subCategories.length > 0 && (
        <div>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
            Gaya & Subkategori
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {facets.subCategories.map((sub) => {
              const active = selectedSubCategory.toLowerCase() === sub.toLowerCase();
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() =>
                    updateParams((next) => {
                      if (active) next.delete('subCategory');
                      else next.set('subCategory', sub);
                    })
                  }
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors ${
                    active
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300'
                  }`}
                >
                  {getSubCategoryLabel(sub)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Gender */}
      <div>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
          Gender
        </h3>
        <div className="space-y-2">
          {GENDER_OPTIONS.map((gen) => {
            const checked = selectedGenders.includes(gen);
            return (
              <label
                key={gen}
                className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer hover:text-blue-600"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleMultiParam('gender', gen, selectedGenders)}
                  className="w-4 h-4 rounded accent-blue-600"
                />
                <span className={checked ? 'font-semibold text-blue-700' : ''}>
                  {getGenderLabel(gen)}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Price / Budget Filter */}
      <div>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
          Rentang Harga (Rp)
        </h3>
        <div className="grid grid-cols-2 gap-1.5 mb-2.5">
          {BUDGET_PRESETS.map((preset) => {
            const active = minPrice === preset.min && maxPrice === preset.max;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  updateParams((next) => {
                    if (active) {
                      next.delete('minPrice');
                      next.delete('maxPrice');
                    } else {
                      if (preset.min) next.set('minPrice', preset.min);
                      else next.delete('minPrice');
                      if (preset.max) next.set('maxPrice', preset.max);
                      else next.delete('maxPrice');
                    }
                  })
                }
                className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold border text-left transition-colors ${
                  active
                    ? 'bg-blue-50 border-blue-500 text-blue-700'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
        <form onSubmit={applyPriceRange} className="flex items-center gap-1.5">
          <input
            type="number"
            min="0"
            placeholder="Min"
            aria-label="Minimum price"
            value={localMinPrice}
            onChange={(e) => setLocalMinPrice(e.target.value)}
            className="w-full h-9 px-2.5 rounded-lg border border-slate-200 text-xs tabular-nums"
          />
          <span className="text-slate-400 text-xs">–</span>
          <input
            type="number"
            min="0"
            placeholder="Max"
            aria-label="Maximum price"
            value={localMaxPrice}
            onChange={(e) => setLocalMaxPrice(e.target.value)}
            className="w-full h-9 px-2.5 rounded-lg border border-slate-200 text-xs tabular-nums"
          />
          <button
            type="submit"
            className="h-9 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shrink-0"
          >
            Terapkan
          </button>
        </form>
      </div>

      {/* Rating & Availability */}
      <div className="space-y-2.5 pt-2 border-t border-slate-100">
        <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={minRating === '4.5'}
            onChange={() =>
              updateParams((next) => {
                if (minRating === '4.5') next.delete('minRating');
                else next.set('minRating', '4.5');
              })
            }
            className="w-4 h-4 rounded accent-blue-600"
          />
          <span>Rating 4.5★ ke atas</span>
        </label>

        <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={() =>
              updateParams((next) => {
                if (inStockOnly) next.delete('inStock');
                else next.set('inStock', 'true');
              })
            }
            className="w-4 h-4 rounded accent-blue-600"
          />
          <span>Hanya Stok Tersedia</span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="shopez-container py-6 sm:py-8">
      <Breadcrumbs
        items={[
          { label: 'Semua Produk', to: '/products' },
          ...(selectedCategories.length === 1
            ? [{ label: getCategoryLabel(selectedCategories[0]) }]
            : []),
          ...(selectedSubCategory ? [{ label: getSubCategoryLabel(selectedSubCategory) }] : []),
        ]}
      />

      {/* Contextual Multi-Slice Accordion Category / Subcategory Banner */}
      <CategoryHeroBanner
        products={products}
        allCategoryProducts={bannerPool}
        selectedCategories={selectedCategories}
        categoryKey={categoryParam}
        selectedSubCategory={selectedSubCategory}
        searchQuery={searchQuery}
        totalCount={pagination.total}
        onSelectCategory={(cat) =>
          updateParams((next) => {
            next.delete('subCategory');
            if (cat) next.set('category', cat);
            else next.delete('category');
          })
        }
        onSelectSubCategory={(sub) =>
          updateParams((next) => {
            if (!sub) next.delete('subCategory');
            else next.set('subCategory', sub);
          })
        }
      />

      {/* Compact Results Count & Mobile Filter Trigger */}
      <div className="flex items-center justify-between gap-4 mb-5">
        <p className="text-xs sm:text-sm font-medium text-slate-600 tabular-nums">
          Menampilkan <strong className="text-slate-900">{products.length}</strong> dari{' '}
          <strong className="text-slate-900">{pagination.total}</strong> produk terverifikasi
        </p>

        <button
          type="button"
          onClick={() => setMobileFiltersOpen(true)}
          className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-800 shadow-2xs"
        >
          <SlidersHorizontal className="w-4 h-4 text-blue-600" />
          Filter & Urutkan
        </button>
      </div>

      {/* Active Filter Chips */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 mb-5">
          {searchQuery && (
            <button
              type="button"
              onClick={() => updateParams((n) => n.delete('search'))}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200"
            >
              Pencarian: {searchQuery} <X className="w-3.5 h-3.5" />
            </button>
          )}
          {selectedCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => toggleMultiParam('category', cat, selectedCategories)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200"
            >
              {getCategoryLabel(cat)} <X className="w-3.5 h-3.5" />
            </button>
          ))}
          {selectedSubCategory && (
            <button
              type="button"
              onClick={() => updateParams((n) => n.delete('subCategory'))}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-semibold border border-amber-200"
            >
              <Sparkles className="w-3 h-3" /> {getSubCategoryLabel(selectedSubCategory)}{' '}
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          {selectedGenders.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => toggleMultiParam('gender', g, selectedGenders)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200"
            >
              {getGenderLabel(g)} <X className="w-3.5 h-3.5" />
            </button>
          ))}
          {(minPrice || maxPrice) && (
            <button
              type="button"
              onClick={() =>
                updateParams((n) => {
                  n.delete('minPrice');
                  n.delete('maxPrice');
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200 tabular-nums"
            >
              {minPrice ? formatPrice(minPrice) : 'Rp 0'} –{' '}
              {maxPrice ? formatPrice(maxPrice) : 'Semua'} <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Main Grid with Desktop Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 shopez-card p-5 sticky top-28">
          {renderFilterControls()}
        </aside>

        {/* Product Listing */}
        <div className="lg:col-span-9">
          {error ? (
            <ErrorState message={error} onRetry={fetchCatalog} />
          ) : loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, idx) => (
                <ProductCardSkeleton key={idx} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              icon={Search}
              title="Produk tidak ditemukan"
              description="Coba sesuaikan rentang harga, hapus filter kategori, atau jelajahi seluruh katalog kami."
              actionLabel="Reset Semua Filter"
              onAction={clearAllFilters}
            />
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-4">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
              <Pagination
                page={pagination.page}
                pages={pagination.pages}
                onPageChange={(nextPage) => {
                  const next = new URLSearchParams(searchParams);
                  next.set('page', String(nextPage));
                  setSearchParams(next);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex justify-end bg-slate-900/50 backdrop-blur-xs"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Product filters"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs bg-white h-full p-5 overflow-y-auto shadow-2xl flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                <h2 className="text-base font-bold text-slate-900">Filter & Urutkan</h2>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Tutup filter"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {renderFilterControls()}
            </div>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full py-3 rounded-full bg-blue-600 text-white text-sm font-bold"
            >
              Tampilkan {pagination.total} Produk
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductsPage;

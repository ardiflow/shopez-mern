import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  Search,
  Pencil,
  Trash2,
  Package,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import ProductImage from '../../components/ui/ProductImage';
import { Badge, PageLoader, EmptyState } from '../../components/ui/Primitives';
import { formatPrice, getCategoryLabel, getGenderLabel } from '../../utils/format';

const AdminProductsPage = () => {
  const { showToast } = useToast();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [genderFilter, setGenderFilter] = useState('');
  const [includeArchived, setIncludeArchived] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (categoryFilter) params.set('category', categoryFilter);
      if (genderFilter) params.set('gender', genderFilter);
      if (includeArchived) params.set('includeArchived', 'true');

      const { data } = await api.get(`/admin/products?${params.toString()}`);
      setProducts(data.products || []);
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not load catalog.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, genderFilter, includeArchived, showToast]);

  useEffect(() => {
    const timer = setTimeout(fetchProducts, 200);
    return () => clearTimeout(timer);
  }, [fetchProducts]);

  const handleDeleteOrArchive = async (product) => {
    try {
      const { data } = await api.delete(`/admin/products/${product._id}`);
      showToast(data.message);
      fetchProducts();
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not delete product.'), 'error');
    }
  };

  const categories = [
    'Accessories',
    'Electronics',
    'Fashion',
    'Mobiles',
    'Sports-Equipment',
    'Home & Living',
    'Beauty',
    'Groceries',
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900">
            Semua Produk ({products.length})
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Kelola harga katalog, diskon, varian ukuran, foto produk, dan stok langsung
          </p>
        </div>
        <Link
          to="/admin/new-product"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" /> Produk Baru
        </Link>
      </div>

      {/* Filters Toolbar */}
      <div className="shopez-card p-4 flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari berdasarkan nama, merek, atau kategori..."
            aria-label="Cari produk admin"
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 text-sm"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter kategori"
          className="h-10 px-3.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
        >
          <option value="">Semua Kategori</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {getCategoryLabel(cat)}
            </option>
          ))}
        </select>

        <select
          value={genderFilter}
          onChange={(e) => setGenderFilter(e.target.value)}
          aria-label="Filter gender"
          className="h-10 px-3.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
        >
          <option value="">Semua Gender</option>
          <option value="Men">Pria</option>
          <option value="Women">Wanita</option>
          <option value="Unisex">Uniseks</option>
        </select>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 px-2">
          <input
            type="checkbox"
            checked={includeArchived}
            onChange={(e) => setIncludeArchived(e.target.checked)}
            className="w-4 h-4 rounded accent-blue-600"
          />
          <span>Tampilkan Arsip</span>
        </label>
      </div>

      {/* Product Grid */}
      {loading ? (
        <PageLoader label="Memuat inventaris..." />
      ) : products.length === 0 ? (
        <EmptyState
          icon={Package}
          title="Tidak ada produk yang cocok"
          description="Coba bersihkan filter pencarian atau tambahkan produk baru ke katalog."
          actionLabel="Tambah Produk Baru"
          actionTo="/admin/new-product"
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {products.map((prod) => (
            <div
              key={prod._id}
              className={`shopez-card p-4 flex flex-col justify-between ${
                prod.isArchived ? 'opacity-60 bg-slate-100' : ''
              }`}
            >
              <div>
                <div className="relative aspect-square rounded-xl bg-slate-100 overflow-hidden mb-3">
                  <ProductImage
                    src={prod.mainImg}
                    alt={prod.title}
                    category={prod.category}
                    className="w-full h-full object-cover"
                  />
                  {prod.discount > 0 && (
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-red-500 text-white text-[11px] font-bold">
                      -{prod.discount}%
                    </span>
                  )}
                  <span
                    className={`absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                      prod.stock <= 5
                        ? 'bg-amber-500 text-white'
                        : 'bg-white/95 text-slate-800 border border-slate-200'
                    }`}
                  >
                    Stok: {prod.stock}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                  <Badge variant="primary">{getCategoryLabel(prod.category)}</Badge>
                  <Badge variant="neutral">{getGenderLabel(prod.gender)}</Badge>
                  {prod.isArchived && <Badge variant="danger">Diarsipkan</Badge>}
                </div>

                <h3 className="text-sm font-bold text-slate-900 line-clamp-2 mb-1.5">
                  {prod.title}
                </h3>

                <div className="flex items-baseline gap-2 tabular-nums mb-3">
                  <span className="text-base font-extrabold text-blue-700">
                    {formatPrice(prod.sellingPrice)}
                  </span>
                  {prod.discount > 0 && (
                    <span className="text-xs text-slate-400 line-through">
                      {formatPrice(prod.price)}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100">
                <Link
                  to={`/admin/edit-product/${prod._id}`}
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" /> Ubah
                </Link>
                <button
                  type="button"
                  onClick={() => handleDeleteOrArchive(prod)}
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminProductsPage;

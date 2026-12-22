import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  Wallet,
  ClipboardList,
  Package,
  Users,
  PlusCircle,
  AlertTriangle,
  Image,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useStoreConfig } from '../../context/StoreConfigContext';
import { useToast } from '../../context/ToastContext';
import ProductImage from '../../components/ui/ProductImage';
import { PageLoader, ErrorState, OrderStatusBadge } from '../../components/ui/Primitives';
import { formatPrice, formatDate, getCategoryLabel } from '../../utils/format';

const AdminDashboardPage = () => {
  const { refreshStoreConfig } = useStoreConfig();
  const { showToast } = useToast();

  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Storefront Banner & Categories form (Matches ShopEZ PDF Page 18 "Update banner")
  const [bannerUrl, setBannerUrl] = useState('');
  const [announcementText, setAnnouncementText] = useState('');
  const [categoriesInput, setCategoriesInput] = useState('');
  const [savingBanner, setSavingBanner] = useState(false);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/admin/analytics');
      setAnalytics(data);
      setBannerUrl(data.storeConfig?.banner || '');
      setAnnouncementText(data.storeConfig?.announcement || '');
      setCategoriesInput((data.storeConfig?.categories || []).join(', '));
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load dashboard analytics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const handleUpdateStoreConfig = async (e) => {
    e.preventDefault();
    setSavingBanner(true);
    try {
      const parsedCategories = categoriesInput
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);

      const { data } = await api.put('/admin/store-config', {
        banner: bannerUrl.trim(),
        announcement: announcementText.trim(),
        ...(parsedCategories.length > 0 ? { categories: parsedCategories } : {}),
      });
      await refreshStoreConfig();
      showToast(data.message || 'Banner & categories updated!');
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not update banner.'), 'error');
    } finally {
      setSavingBanner(false);
    }
  };

  if (loading) return <PageLoader label="Menghitung metrik langsung dari MongoDB..." />;
  if (error || !analytics) return <ErrorState message={error} onRetry={loadAnalytics} />;

  const {
    metrics,
    salesTrend,
    categoryDistribution,
    lowStockProducts,
    recentOrders,
  } = analytics;

  const localizedCategoryDist = (categoryDistribution || []).map((item) => ({
    ...item,
    categoryLabel: getCategoryLabel(item.category),
  }));

  const kpiCards = [
    {
      label: 'Total Pendapatan',
      value: formatPrice(metrics.totalRevenue),
      sub: `${metrics.deliveredOrders} terkirim • ${metrics.activeOrders} aktif`,
      icon: Wallet,
      tint: 'bg-blue-50 text-blue-600',
      link: '/admin/orders',
      linkText: 'Lihat Pesanan',
    },
    {
      label: 'Total Pesanan',
      value: metrics.totalOrders,
      sub: `${metrics.cancelledOrders} dibatalkan`,
      icon: ClipboardList,
      tint: 'bg-indigo-50 text-indigo-600',
      link: '/admin/orders',
      linkText: 'Kelola Semua',
    },
    {
      label: 'Total Produk',
      value: metrics.totalProducts,
      sub: `${metrics.lowStockCount} peringatan stok menipis`,
      icon: Package,
      tint: 'bg-emerald-50 text-emerald-600',
      link: '/admin/products',
      linkText: 'Lihat Katalog',
    },
    {
      label: 'Total Pengguna',
      value: metrics.totalUsers,
      sub: `${metrics.totalCustomers} pembeli terdaftar`,
      icon: Users,
      tint: 'bg-amber-50 text-amber-600',
      link: '/admin/users',
      linkText: 'Lihat Pengguna',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page Title & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900">
            Dasbor Penjual & Admin
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Metrik langsung dari MongoDB, tren penjualan, stok inventaris, dan pengaturan toko
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadAnalytics}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-slate-200 hover:border-blue-300 text-xs font-bold text-slate-700"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Muat Ulang Data
          </button>
          <Link
            to="/admin/new-product"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs"
          >
            <PlusCircle className="w-4 h-4" /> Tambah Produk
          </Link>
        </div>
      </div>

      {/* 1. KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const IconComp = card.icon;
          return (
            <div key={card.label} className="shopez-card p-5 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    {card.label}
                  </p>
                  <p className="font-heading text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                    {card.value}
                  </p>
                </div>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.tint}`}>
                  <IconComp className="w-5 h-5" />
                </div>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                <span className="text-slate-500">{card.sub}</span>
                <Link
                  to={card.link}
                  className="font-bold text-blue-600 hover:underline inline-flex items-center gap-0.5"
                >
                  {card.linkText} <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* 2. Live Analytics Charts (Recharts) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 7-Day Revenue Trend */}
        <div className="lg:col-span-7 shopez-card p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Tren Pendapatan 7 Hari Terakhir</h2>
              <p className="text-xs text-slate-500">
                Dihitung dari pesanan aktif di MongoDB (tidak termasuk yang dibatalkan)
              </p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesTrend} margin={{ top: 8, right: 12, left: 12, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  tickFormatter={(v) =>
                    v >= 1000000
                      ? `Rp ${(v / 1000000).toFixed(1)}jt`
                      : v >= 1000
                      ? `Rp ${Math.round(v / 1000)}rb`
                      : `Rp ${v}`
                  }
                />
                <Tooltip
                  formatter={(value) => [formatPrice(value), 'Pendapatan']}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  fill="url(#revGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Performance */}
        <div className="lg:col-span-5 shopez-card p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">Unit Terjual per Kategori</h2>
            <p className="text-xs text-slate-500">Distribusi permintaan langsung tiap kategori</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={localizedCategoryDist}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 16, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis
                  type="category"
                  dataKey="categoryLabel"
                  width={110}
                  tick={{ fontSize: 11, fill: '#334155', fontWeight: 600 }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="sold" name="Unit Terjual" fill="#2563EB" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 3. Update Banner & Categories + Low-Stock Inventory Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleUpdateStoreConfig}
          className="lg:col-span-6 shopez-card p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Image className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Perbarui Banner & Kategori Toko
              </h2>
              <p className="text-xs text-slate-500">
                Tersimpan di koleksi <code>admin</code> MongoDB
              </p>
            </div>
          </div>

          <div>
            <label htmlFor="adm-banner" className="block text-xs font-semibold text-slate-700 mb-1">
              URL Gambar Banner Utama
            </label>
            <input
              id="adm-banner"
              type="url"
              value={bannerUrl}
              onChange={(e) => setBannerUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-xs"
            />
          </div>

          <div>
            <label htmlFor="adm-ann" className="block text-xs font-semibold text-slate-700 mb-1">
              Teks Bar Pengumuman Atas
            </label>
            <input
              id="adm-ann"
              type="text"
              value={announcementText}
              onChange={(e) => setAnnouncementText(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-xs"
            />
          </div>

          <div>
            <label htmlFor="adm-cats" className="block text-xs font-semibold text-slate-700 mb-1">
              Kategori Aktif Toko (pisahkan dengan koma)
            </label>
            <input
              id="adm-cats"
              type="text"
              value={categoriesInput}
              onChange={(e) => setCategoriesInput(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-xs"
            />
          </div>

          <button
            type="submit"
            disabled={savingBanner}
            className="px-6 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
          >
            {savingBanner ? 'Menyimpan...' : 'Perbarui Toko'}
          </button>
        </form>

        {/* Low-Stock Alerts */}
        <div className="lg:col-span-6 shopez-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Peringatan Stok Menipis</h2>
                <p className="text-xs text-slate-500">Produk dengan sisa stok 5 unit atau kurang</p>
              </div>
            </div>
            <Link to="/admin/products" className="text-xs font-bold text-blue-600 hover:underline">
              Semua Stok →
            </Link>
          </div>

          {lowStockProducts.length === 0 ? (
            <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 p-4 rounded-xl">
              Seluruh produk di katalog memiliki stok aman (&gt; 5 unit).
            </p>
          ) : (
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
              {lowStockProducts.map((item) => (
                <div key={item._id} className="p-3.5 flex items-center gap-3 bg-white">
                  <ProductImage
                    src={item.mainImg}
                    alt={item.title}
                    category={item.category}
                    className="w-12 h-12 rounded-lg object-cover bg-slate-100 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{item.title}</p>
                    <p className="text-[11px] text-slate-500">{getCategoryLabel(item.category)}</p>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold tabular-nums ${
                      item.stock === 0
                        ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    Sisa {item.stock}
                  </span>
                  <Link
                    to={`/admin/edit-product/${item._id}`}
                    className="px-3 py-1.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
                  >
                    Isi Stok
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 4. Recent Orders Table */}
      <div className="shopez-card p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-slate-900">Pesanan Pelanggan Terbaru</h2>
          <Link to="/admin/orders" className="text-xs font-bold text-blue-600 hover:underline">
            Kelola Semua Pesanan →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-bold text-slate-500 uppercase">
                <th className="py-3 pr-4">Produk</th>
                <th className="py-3 px-4">Pelanggan</th>
                <th className="py-3 px-4">Tanggal</th>
                <th className="py-3 px-4">Nominal</th>
                <th className="py-3 pl-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentOrders.map((ord) => (
                <tr key={ord._id} className="hover:bg-slate-50/80">
                  <td className="py-3 pr-4 font-semibold text-slate-900 max-w-[240px] truncate">
                    {ord.title}
                  </td>
                  <td className="py-3 px-4 text-slate-600">{ord.name}</td>
                  <td className="py-3 px-4 text-slate-500">{formatDate(ord.orderDate)}</td>
                  <td className="py-3 px-4 font-bold text-blue-700 tabular-nums">
                    {formatPrice(ord.totalAmount)}
                  </td>
                  <td className="py-3 pl-4">
                    <OrderStatusBadge status={ord.orderStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;

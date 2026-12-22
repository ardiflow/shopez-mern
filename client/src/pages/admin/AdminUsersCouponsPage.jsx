import { useState, useEffect, useCallback } from 'react';
import { Users, Tag, Plus } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Badge, PageLoader } from '../../components/ui/Primitives';
import { formatPrice, formatDate } from '../../utils/format';

const AdminUsersCouponsPage = () => {
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  const [couponForm, setCouponForm] = useState({
    code: '',
    description: '',
    discountPercent: 15,
    maxDiscount: 200000,
    minOrderAmount: 150000,
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [uRes, cRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/coupons'),
      ]);
      setUsers(uRes.data.users || []);
      setCoupons(cRes.data.coupons || []);
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load customers & coupons.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/admin/coupons', couponForm);
      showToast(data.message);
      setCouponForm({
        code: '',
        description: '',
        discountPercent: 15,
        maxDiscount: 200000,
        minOrderAmount: 150000,
      });
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not create coupon.'), 'error');
    }
  };

  const handleToggleCoupon = async (id) => {
    try {
      const { data } = await api.put(`/admin/coupons/${id}/toggle`);
      showToast(data.message);
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not update coupon.'), 'error');
    }
  };

  if (loading) return <PageLoader label="Memuat data pengguna dan kupon..." />;

  return (
    <div className="space-y-10">
      {/* 1. Customers & Accounts Table */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-heading text-2xl font-bold text-slate-900">
              Pengguna Terdaftar ({users.length})
            </h1>
            <p className="text-xs text-slate-500">
              Aktivitas pelanggan dan total transaksi langsung dari MongoDB
            </p>
          </div>
        </div>

        <div className="shopez-card p-5 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-bold text-slate-500 uppercase">
                <th className="py-3 pr-4">Nama</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Peran</th>
                <th className="py-3 px-4">Pesanan</th>
                <th className="py-3 px-4">Total Belanja</th>
                <th className="py-3 pl-4">Bergabung</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-slate-50/80">
                  <td className="py-3 pr-4 font-bold text-slate-900">{u.username}</td>
                  <td className="py-3 px-4 text-slate-600">{u.email}</td>
                  <td className="py-3 px-4">
                    <Badge variant={u.usertype === 'admin' ? 'primary' : 'neutral'}>
                      {u.usertype === 'admin' ? 'Admin' : 'Pelanggan'}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 font-semibold tabular-nums">{u.orderCount}</td>
                  <td className="py-3 px-4 font-bold text-blue-700 tabular-nums">
                    {formatPrice(u.totalSpent)}
                  </td>
                  <td className="py-3 pl-4 text-slate-500">{formatDate(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Promotional Coupons Management */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Tag className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-heading text-2xl font-bold text-slate-900">
              Kupon Promo ({coupons.length})
            </h2>
            <p className="text-xs text-slate-500">
              Kelola kode diskon checkout yang divalidasi di server
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Create Coupon Form */}
          <form onSubmit={handleCreateCoupon} className="lg:col-span-5 shopez-card p-5 space-y-3.5">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-blue-600" /> Buat Kode Promo
            </h3>
            <input
              type="text"
              required
              placeholder="Kode (cth. HEMAT25)"
              value={couponForm.code}
              onChange={(e) =>
                setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })
              }
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-xs font-bold uppercase"
            />
            <input
              type="text"
              required
              placeholder="Deskripsi (cth. Diskon 25% Promo Spesial)"
              value={couponForm.description}
              onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })}
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-xs"
            />
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Diskon %
                </label>
                <input
                  type="number"
                  min="1"
                  max="80"
                  required
                  value={couponForm.discountPercent}
                  onChange={(e) =>
                    setCouponForm({ ...couponForm, discountPercent: Number(e.target.value) })
                  }
                  className="w-full h-9 px-2.5 rounded-xl border border-slate-200 text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Min. Belanja Rp
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={couponForm.minOrderAmount}
                  onChange={(e) =>
                    setCouponForm({ ...couponForm, minOrderAmount: Number(e.target.value) })
                  }
                  className="w-full h-9 px-2.5 rounded-xl border border-slate-200 text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Maks. Diskon Rp
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={couponForm.maxDiscount}
                  onChange={(e) =>
                    setCouponForm({ ...couponForm, maxDiscount: Number(e.target.value) })
                  }
                  className="w-full h-9 px-2.5 rounded-xl border border-slate-200 text-xs tabular-nums"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
            >
              Tambah Kupon
            </button>
          </form>

          {/* Coupons List */}
          <div className="lg:col-span-7 space-y-3">
            {coupons.map((c) => (
              <div
                key={c._id}
                className="shopez-card p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-heading text-sm font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-lg">
                      {c.code}
                    </span>
                    <Badge variant={c.isActive ? 'success' : 'neutral'}>
                      {c.isActive ? 'Aktif' : 'Nonaktif'}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{c.description}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                    Diskon {c.discountPercent}% • Min. Belanja {formatPrice(c.minOrderAmount)} • Maks.{' '}
                    {formatPrice(c.maxDiscount)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleCoupon(c._id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border ${
                    c.isActive
                      ? 'border-slate-200 text-slate-700 hover:bg-slate-100'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  }`}
                >
                  {c.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default AdminUsersCouponsPage;

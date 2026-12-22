import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import {
  User,
  Package,
  MapPin,
  Heart,
  Settings,
  LogOut,
  Trash2,
  Plus,
  ExternalLink,
  XCircle,
} from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import ProductImage from '../components/ui/ProductImage';
import ProductCard from '../components/product/ProductCard';
import {
  Breadcrumbs,
  OrderStatusBadge,
  EmptyState,
  PageLoader,
} from '../components/ui/Primitives';
import {
  formatPrice,
  formatDate,
  getPaymentMethodLabel,
  getPaymentStatusLabel,
} from '../utils/format';

const ORDER_STEPS = [
  { key: 'order placed', label: 'Pesanan Dibuat' },
  { key: 'processing', label: 'Diproses' },
  { key: 'In-transit', label: 'Dalam Pengiriman' },
  { key: 'delivered', label: 'Terkirim' },
];

const ProfilePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'orders';
  const navigate = useNavigate();

  const { user, logout, updateUserLocal, refreshProfile } = useAuth();
  const { wishlistItems } = useWishlist();
  const { showToast } = useToast();

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  // Profile edit state
  const [username, setUsername] = useState(user?.username || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // New Address state
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: 'Rumah',
    fullName: '',
    mobile: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    isDefault: false,
  });

  const fetchOrders = useCallback(async () => {
    setLoadingOrders(true);
    try {
      const { data } = await api.get('/orders/my-orders');
      setOrders(data.orders || []);
    } catch {
      // Ignore silent fetch error
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleCancelOrder = async (orderId) => {
    try {
      const { data } = await api.put(`/orders/${orderId}/cancel`);
      showToast(data.message);
      fetchOrders();
      refreshProfile();
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not cancel order.'), 'error');
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/auth/profile', { username, mobile });
      updateUserLocal(data.user);
      showToast(data.message);
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update profile.'), 'error');
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/auth/password', { currentPassword, newPassword });
      showToast(data.message);
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to change password.'), 'error');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/addresses', addrForm);
      updateUserLocal({ ...user, addresses: data.addresses });
      showToast(data.message);
      setShowAddrForm(false);
      setAddrForm({
        label: 'Home',
        fullName: '',
        mobile: '',
        address: '',
        city: '',
        state: '',
        pincode: '',
        isDefault: false,
      });
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not save address.'), 'error');
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      const { data } = await api.delete(`/auth/addresses/${addressId}`);
      updateUserLocal({ ...user, addresses: data.addresses });
      showToast(data.message, 'info');
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not delete address.'), 'error');
    }
  };

  const tabs = [
    { id: 'orders', label: `Pesanan (${orders.length})`, icon: Package },
    { id: 'addresses', label: `Alamat (${user?.addresses?.length || 0})`, icon: MapPin },
    { id: 'wishlist', label: `Wishlist (${wishlistItems.length})`, icon: Heart },
    { id: 'settings', label: 'Pengaturan Akun', icon: Settings },
  ];

  return (
    <div className="shopez-container py-6 sm:py-8">
      <Breadcrumbs items={[{ label: 'Profil Saya' }]} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar */}
        <aside className="lg:col-span-3 shopez-card p-5 space-y-5">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white font-heading text-lg font-bold flex items-center justify-center shrink-0">
              {user?.username?.slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h1 className="text-base font-bold text-slate-900 truncate">{user?.username}</h1>
              <p className="text-xs text-slate-500 truncate">{user?.email}</p>
            </div>
          </div>

          <div className="text-xs text-slate-600 space-y-1.5 pb-3 border-b border-slate-100">
            <div className="flex justify-between">
              <span>Peran Akun</span>
              <strong className="uppercase text-blue-700">
                {user?.usertype === 'admin' ? 'Admin' : 'Pelanggan'}
              </strong>
            </div>
            <div className="flex justify-between tabular-nums">
              <span>Total Pesanan</span>
              <strong className="text-slate-900">{orders.length}</strong>
            </div>
          </div>

          <nav aria-label="Account sections" className="space-y-1">
            {tabs.map((tab) => {
              const IconComp = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSearchParams({ tab: tab.id })}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <IconComp className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={async () => {
              await logout();
              navigate('/');
            }}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold transition-colors"
          >
            <LogOut className="w-4 h-4" /> Keluar
          </button>
        </aside>

        {/* Main Content Panel */}
        <div className="lg:col-span-9">
          {/* TAB 1: ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <h2 className="font-heading text-2xl font-bold text-slate-900">Pesanan Saya</h2>
              {loadingOrders ? (
                <PageLoader label="Memuat riwayat pesanan..." />
              ) : orders.length === 0 ? (
                <EmptyState
                  icon={Package}
                  title="Belum ada pesanan"
                  description="Setelah Anda melakukan pemesanan di ShopEZ, Anda bisa melacak status pengiriman dan melihat struk transaksi di sini."
                  actionLabel="Jelajahi Produk"
                  actionTo="/products"
                />
              ) : (
                orders.map((order) => {
                  const stepIdx = ORDER_STEPS.findIndex((s) => s.key === order.orderStatus);
                  const canCancel =
                    order.orderStatus !== 'delivered' && order.orderStatus !== 'cancelled';

                  return (
                    <div key={order._id} className="shopez-card p-4 sm:p-5 space-y-4">
                      <div className="flex flex-col sm:flex-row gap-4">
                        <Link
                          to={order.productId ? `/product/${order.productId}` : '/products'}
                          className="w-24 h-24 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0"
                        >
                          <ProductImage
                            src={order.mainImg}
                            alt={order.title}
                            className="w-full h-full object-cover"
                          />
                        </Link>

                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <h3 className="text-base font-bold text-slate-900">{order.title}</h3>
                            <OrderStatusBadge status={order.orderStatus} />
                          </div>

                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 tabular-nums">
                            <span>
                              Ukuran: <strong>{order.size}</strong>
                            </span>
                            <span>
                              Jumlah: <strong>{order.quantity}</strong>
                            </span>
                            <span>
                              Total: <strong className="text-blue-700">{formatPrice(order.totalAmount)}</strong>
                            </span>
                            <span>
                              Pembayaran:{' '}
                              <strong>{getPaymentMethodLabel(order.paymentMethod)}</strong> (
                              {getPaymentStatusLabel(order.paymentStatus)})
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                            <span>
                              Kirim ke: <strong>{order.name}</strong>, {order.address} ({order.pincode})
                            </span>
                            <span>Tanggal Pesan: {formatDate(order.orderDate)}</span>
                          </div>

                          {order.specialInstructions && (
                            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-100 px-2.5 py-1 rounded-lg inline-block">
                              Catatan: “{order.specialInstructions}”
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Visual Order Status Timeline */}
                      {order.orderStatus !== 'cancelled' && (
                        <div className="grid grid-cols-4 gap-2 pt-3 border-t border-slate-100">
                          {ORDER_STEPS.map((st, idx) => {
                            const reached = stepIdx >= idx;
                            return (
                              <div key={st.key} className="space-y-1">
                                <div
                                  className={`h-1.5 rounded-full ${
                                    reached ? 'bg-blue-600' : 'bg-slate-200'
                                  }`}
                                />
                                <p
                                  className={`text-[10px] sm:text-xs font-semibold ${
                                    reached ? 'text-blue-700' : 'text-slate-400'
                                  }`}
                                >
                                  {st.label}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Footer Buttons */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                        {order.checkoutGroupId ? (
                          <Link
                            to={`/order-confirmation/${order.checkoutGroupId}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                          >
                            Lihat Struk Pesanan <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        ) : (
                          <span />
                        )}

                        {canCancel && (
                          <button
                            type="button"
                            onClick={() => handleCancelOrder(order._id)}
                            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold transition-colors"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Batalkan Pesanan
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* TAB 2: SAVED ADDRESSES */}
          {activeTab === 'addresses' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-2xl font-bold text-slate-900">Alamat Tersimpan</h2>
                <button
                  type="button"
                  onClick={() => setShowAddrForm((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
                >
                  <Plus className="w-4 h-4" /> Tambah Alamat Baru
                </button>
              </div>

              {showAddrForm && (
                <form onSubmit={handleAddAddress} className="shopez-card p-5 space-y-4">
                  <h3 className="text-sm font-bold text-slate-900">Alamat Pengiriman / Kado Baru</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Label (cth. Rumah, Kado Emily)"
                      value={addrForm.label}
                      onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                      className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Nama Penerima"
                      value={addrForm.fullName}
                      onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                      className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Nomor HP"
                      value={addrForm.mobile}
                      onChange={(e) => setAddrForm({ ...addrForm, mobile: e.target.value })}
                      className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Nama Jalan, Nomor Rumah, Patokan"
                    value={addrForm.address}
                    onChange={(e) => setAddrForm({ ...addrForm, address: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  />
                  <div className="grid grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Kota"
                      value={addrForm.city}
                      onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                      className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Provinsi"
                      value={addrForm.state}
                      onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                      className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Kode Pos"
                      value={addrForm.pincode}
                      onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })}
                      className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddrForm(false)}
                      className="px-4 py-2 rounded-full border border-slate-200 text-xs font-semibold"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-full bg-blue-600 text-white text-xs font-bold"
                    >
                      Simpan Alamat
                    </button>
                  </div>
                </form>
              )}

              {!user?.addresses?.length ? (
                <EmptyState
                  icon={MapPin}
                  title="Belum ada alamat tersimpan"
                  description="Tambahkan alamat rumah, kantor, atau penerima kado untuk checkout cepat 1 klik."
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {user.addresses.map((addr) => (
                    <div key={addr._id} className="shopez-card p-5 flex flex-col justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold">
                            {addr.label}
                          </span>
                          {addr.isDefault && (
                            <span className="text-[11px] font-semibold text-emerald-700">
                              Utama
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-bold text-slate-900 pt-1">{addr.fullName}</p>
                        <p className="text-xs text-slate-600">{addr.address}</p>
                        <p className="text-xs text-slate-600">
                          {addr.city} {addr.state ? `, ${addr.state}` : ''} — {addr.pincode}
                        </p>
                        <p className="text-xs text-slate-500">HP: {addr.mobile}</p>
                      </div>
                      <div className="pt-3 mt-3 border-t border-slate-100 flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleDeleteAddress(addr._id)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Hapus
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: WISHLIST */}
          {activeTab === 'wishlist' && (
            <div className="space-y-4">
              <h2 className="font-heading text-2xl font-bold text-slate-900">Wishlist Tersimpan</h2>
              {wishlistItems.length === 0 ? (
                <EmptyState
                  icon={Heart}
                  title="Wishlist Anda masih kosong"
                  description="Klik ikon hati pada kartu produk untuk menyimpannya agar mudah ditemukan kembali."
                  actionLabel="Jelajahi Katalog"
                  actionTo="/products"
                />
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {wishlistItems.map((item) => (
                    <ProductCard key={item._id} product={item} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: ACCOUNT SETTINGS */}
          {activeTab === 'settings' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <form onSubmit={handleProfileSave} className="shopez-card p-6 space-y-4">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <User className="w-4 h-4 text-blue-600" /> Informasi Pribadi
                </h2>
                <div>
                  <label htmlFor="prof-name" className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Lengkap
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="prof-mobile" className="block text-xs font-semibold text-slate-700 mb-1">
                    Nomor HP
                  </label>
                  <input
                    id="prof-mobile"
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="+62 812-3456-7890"
                    className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
                >
                  Simpan Perubahan Profil
                </button>
              </form>

              <form onSubmit={handlePasswordSave} className="shopez-card p-6 space-y-4">
                <h2 className="text-base font-bold text-slate-900">Ubah Kata Sandi</h2>
                <div>
                  <label htmlFor="curr-pwd" className="block text-xs font-semibold text-slate-700 mb-1">
                    Kata Sandi Saat Ini
                  </label>
                  <input
                    id="curr-pwd"
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="new-pwd" className="block text-xs font-semibold text-slate-700 mb-1">
                    Kata Sandi Baru (min. 6 karakter)
                  </label>
                  <input
                    id="new-pwd"
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
                >
                  Perbarui Kata Sandi
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;

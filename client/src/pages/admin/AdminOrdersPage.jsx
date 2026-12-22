import { useState, useEffect, useCallback } from 'react';
import { Search, ClipboardList, Gift } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import ProductImage from '../../components/ui/ProductImage';
import { OrderStatusBadge, PageLoader, EmptyState } from '../../components/ui/Primitives';
import {
  formatPrice,
  formatDate,
  getPaymentMethodLabel,
  getPaymentStatusLabel,
} from '../../utils/format';

const STATUS_FILTERS = [
  { value: 'all', label: 'Semua Pesanan' },
  { value: 'order placed', label: 'Pesanan Dibuat' },
  { value: 'processing', label: 'Diproses' },
  { value: 'In-transit', label: 'Dalam Pengiriman' },
  { value: 'delivered', label: 'Terkirim' },
  { value: 'cancelled', label: 'Dibatalkan' },
];

const VALID_STATUS_TRANSITIONS = [
  { value: 'order placed', label: 'Pesanan Dibuat' },
  { value: 'processing', label: 'Diproses' },
  { value: 'In-transit', label: 'Dalam Pengiriman' },
  { value: 'delivered', label: 'Terkirim' },
  { value: 'cancelled', label: 'Dibatalkan' },
];

const AdminOrdersPage = () => {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [draftStatuses, setDraftStatuses] = useState({});

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());

      const { data } = await api.get(`/admin/orders?${params.toString()}`);
      setOrders(data.orders || []);
      const initialDrafts = {};
      (data.orders || []).forEach((o) => {
        initialDrafts[o._id] = o.orderStatus;
      });
      setDraftStatuses(initialDrafts);
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to fetch orders.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, showToast]);

  useEffect(() => {
    const timer = setTimeout(fetchOrders, 200);
    return () => clearTimeout(timer);
  }, [fetchOrders]);

  const handleStatusUpdate = async (orderId, nextStatus) => {
    try {
      const { data } = await api.put(`/admin/orders/${orderId}/status`, {
        orderStatus: nextStatus,
      });
      showToast(data.message);
      fetchOrders();
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not update order status.'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900">
          Semua Pesanan ({orders.length})
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Pantau pesanan pelanggan, status pembayaran, alamat tujuan, dan pembaruan pengiriman
        </p>
      </div>

      {/* Search & Status Filter Bar */}
      <div className="shopez-card p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari berdasarkan nama pelanggan, email, produk, ID pesanan, atau kode pos..."
            aria-label="Cari pesanan"
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st.value}
              type="button"
              onClick={() => setStatusFilter(st.value)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                statusFilter === st.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Order Cards (Matches & Elevates ShopEZ PDF Page 18 All Orders) */}
      {loading ? (
        <PageLoader label="Memuat pesanan pelanggan..." />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="Tidak ada pesanan yang cocok"
          description="Coba bersihkan kata kunci pencarian atau pilih filter status lainnya."
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const draft = draftStatuses[order._id] || order.orderStatus;
            const isCancelled = order.orderStatus === 'cancelled';

            return (
              <div key={order._id} className="shopez-card p-4 sm:p-5">
                <div className="flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
                  <div className="flex flex-col sm:flex-row gap-4 flex-1 min-w-0">
                    <ProductImage
                      src={order.mainImg}
                      alt={order.title}
                      className="w-24 h-24 rounded-xl object-cover bg-slate-100 border border-slate-200 shrink-0"
                    />
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900">{order.title}</h3>
                        <OrderStatusBadge status={order.orderStatus} />
                        {order.checkoutGroupId && (
                          <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                            {order.checkoutGroupId}
                          </span>
                        )}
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
                          Pembayaran: <strong>{getPaymentMethodLabel(order.paymentMethod)}</strong> (
                          {getPaymentStatusLabel(order.paymentStatus)})
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                        <span>
                          Pelanggan: <strong className="text-slate-700">{order.name}</strong> ({order.email})
                        </span>
                        <span>HP: {order.mobile}</span>
                      </div>

                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                        <span>
                          Tanggal: <strong>{formatDate(order.orderDate)}</strong>
                        </span>
                        <span>
                          Alamat: {order.address} {order.city ? `, ${order.city}` : ''} — Kode Pos:{' '}
                          <strong>{order.pincode}</strong>
                        </span>
                      </div>

                      {(order.isGift || order.specialInstructions) && (
                        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg">
                          <Gift className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span>
                            {order.isGift ? 'Bungkus Kado • ' : ''}
                            {order.specialInstructions || 'Permintaan kemasan kado'}
                          </span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Admin Fulfillment Controls */}
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100 shrink-0">
                    <select
                      disabled={isCancelled}
                      value={draft}
                      aria-label="Perbarui status pesanan"
                      onChange={(e) =>
                        setDraftStatuses((prev) => ({
                          ...prev,
                          [order._id]: e.target.value,
                        }))
                      }
                      className="h-9 px-3 rounded-xl border border-slate-200 text-xs font-semibold bg-white disabled:opacity-50"
                    >
                      {VALID_STATUS_TRANSITIONS.map((st) => (
                        <option key={st.value} value={st.value}>
                          {st.label}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      disabled={isCancelled || draft === order.orderStatus}
                      onClick={() => handleStatusUpdate(order._id, draft)}
                      className="h-9 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-bold transition-colors"
                    >
                      Perbarui
                    </button>

                    {!isCancelled && order.orderStatus !== 'delivered' && (
                      <button
                        type="button"
                        onClick={() => handleStatusUpdate(order._id, 'cancelled')}
                        className="h-9 px-3.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold transition-colors"
                      >
                        Batalkan
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminOrdersPage;

import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  CheckCircle2,
  Package,
  MapPin,
  CreditCard,
  Gift,
  ArrowRight,
  ShoppingBag,
} from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import ProductImage from '../components/ui/ProductImage';
import { PageLoader, ErrorState, OrderStatusBadge } from '../components/ui/Primitives';
import {
  formatPrice,
  formatDate,
  getPaymentMethodLabel,
  getPaymentStatusLabel,
} from '../utils/format';

const OrderConfirmationPage = () => {
  const { groupId } = useParams();
  const [orderData, setOrderData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReceipt = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/orders/${groupId}`);
        setOrderData(data);
      } catch (err) {
        setError(getErrorMessage(err, 'Gagal memuat konfirmasi pesanan.'));
      } finally {
        setLoading(false);
      }
    };
    fetchReceipt();
  }, [groupId]);

  if (loading) return <PageLoader label="Memuat bukti konfirmasi pesanan..." />;
  if (error || !orderData) {
    return (
      <div className="shopez-container py-10">
        <ErrorState message={error} />
      </div>
    );
  }

  const primary = orderData.orders[0];
  const { summary } = orderData;

  return (
    <div className="shopez-container py-8 sm:py-10 max-w-4xl">
      <div className="shopez-card p-6 sm:p-10 space-y-8">
        {/* Top Banner */}
        <div className="text-center space-y-2 pb-6 border-b border-slate-100">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <span className="inline-block px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold">
            Kode Pesanan: {orderData.checkoutGroupId}
          </span>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900">
            Terima Kasih! Pesanan Anda Dikonfirmasi
          </h1>
          <p className="text-sm text-slate-600 max-w-lg mx-auto">
            Ringkasan pesanan telah dicatat untuk <strong>{primary.email}</strong>. Anda dapat
            memantau status pengiriman kapan saja melalui halaman profil.
          </p>
        </div>

        {/* Shipping & Payment Meta */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase">
              <MapPin className="w-4 h-4 text-blue-600" /> Alamat Tujuan
            </div>
            <p className="text-sm font-bold text-slate-900">{primary.name}</p>
            <p className="text-xs text-slate-600">{primary.address}</p>
            <p className="text-xs text-slate-600">
              {primary.city ? `${primary.city} — ` : ''}Kode Pos: {primary.pincode}
            </p>
            <p className="text-xs text-slate-500">HP: {primary.mobile}</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase">
              <CreditCard className="w-4 h-4 text-blue-600" /> Pembayaran & Pengiriman
            </div>
            <p className="text-sm font-bold text-slate-900">
              Metode: {getPaymentMethodLabel(primary.paymentMethod)}
            </p>
            <p className="text-xs text-slate-600">
              Status Pembayaran:{' '}
              <strong className="text-emerald-700">
                {getPaymentStatusLabel(primary.paymentStatus)}
              </strong>
            </p>
            {primary.transactionId && (
              <p className="text-xs text-slate-500 tabular-nums">
                ID Transaksi: {primary.transactionId}
              </p>
            )}
            <p className="text-xs text-slate-600">
              Estimasi Tiba: <strong>{formatDate(primary.deliveryDate)}</strong>
            </p>
          </div>
        </div>

        {/* Gift / Special Note */}
        {(primary.isGift || primary.specialInstructions) && (
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 flex items-start gap-3">
            <Gift className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-800">
              <p className="font-bold">
                {primary.isGift ? 'Permintaan Bungkus Kado' : 'Catatan Khusus Pesanan'}
              </p>
              {primary.specialInstructions && (
                <p className="mt-0.5 text-slate-600">“{primary.specialInstructions}”</p>
              )}
            </div>
          </div>
        )}

        {/* Ordered Items */}
        <div>
          <h2 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
            <Package className="w-4 h-4 text-blue-600" /> Daftar Produk ({orderData.orders.length})
          </h2>
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
            {orderData.orders.map((item) => (
              <div key={item._id} className="p-4 flex items-center gap-4 bg-white">
                <ProductImage
                  src={item.mainImg}
                  alt={item.title}
                  className="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">{item.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Ukuran: {item.size} • Jumlah: {item.quantity}
                  </p>
                  <div className="mt-1.5">
                    <OrderStatusBadge status={item.orderStatus} />
                  </div>
                </div>
                <div className="text-right tabular-nums">
                  <p className="text-sm font-extrabold text-blue-700">
                    {formatPrice(item.finalUnitPrice * item.quantity)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Receipt Breakdown */}
        <div className="p-5 rounded-2xl bg-blue-50/50 border border-blue-100 space-y-2 text-sm tabular-nums">
          <div className="flex justify-between text-slate-600">
            <span>Total Harga Normal</span>
            <span>{formatPrice(summary.totalMrp)}</span>
          </div>
          <div className="flex justify-between text-emerald-700">
            <span>Diskon Produk</span>
            <span>- {formatPrice(summary.discountOnMrp)}</span>
          </div>
          {summary.couponDiscount > 0 && (
            <div className="flex justify-between text-emerald-700 font-semibold">
              <span>Potongan Kupon</span>
              <span>- {formatPrice(summary.couponDiscount)}</span>
            </div>
          )}
          <div className="flex justify-between text-slate-600">
            <span>Ongkos Kirim</span>
            <span>{summary.shippingFee === 0 ? 'GRATIS' : formatPrice(summary.shippingFee)}</span>
          </div>
          <div className="flex justify-between text-lg font-extrabold text-slate-900 pt-2.5 border-t border-blue-200">
            <span>Total Pembayaran</span>
            <span className="text-blue-700">{formatPrice(summary.finalPaid)}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            to="/profile?tab=orders"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold transition-colors"
          >
            <span>Lacak Pesanan di Profil</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/products"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-slate-300 bg-white hover:border-blue-400 text-slate-800 text-sm font-bold transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Lanjut Belanja</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmationPage;

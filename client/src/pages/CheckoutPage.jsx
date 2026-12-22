import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  MapPin,
  CreditCard,
  Smartphone,
  Building2,
  Banknote,
  Gift,
  Lock,
  Tag,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import ProductImage from '../components/ui/ProductImage';
import { Breadcrumbs, PageLoader } from '../components/ui/Primitives';
import {
  formatPrice,
  computeSellingPrice,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
} from '../utils/format';

const PAYMENT_METHODS = [
  {
    id: 'upi',
    label: 'QRIS / E-Wallet Instan (Sandbox)',
    desc: 'GoPay, OVO, DANA, ShopeePay, QRIS',
    icon: Smartphone,
  },
  {
    id: 'card',
    label: 'Kartu Kredit / Debit (Sandbox)',
    desc: 'Visa, Mastercard, kartu uji coba',
    icon: CreditCard,
  },
  {
    id: 'netbanking',
    label: 'Transfer Bank / Virtual Account (Sandbox)',
    desc: 'BCA, Mandiri, BNI, BRI',
    icon: Building2,
  },
  {
    id: 'cod',
    label: 'Bayar di Tempat (COD)',
    desc: 'Bayar tunai saat paket diterima di alamat tujuan',
    icon: Banknote,
  },
];

const CheckoutPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const { items: cartItems, summary: cartSummary, activeCouponCode, refreshCart } = useCart();
  const { showToast } = useToast();

  // Direct "Shop Now" query params (ShopEZ PDF Feature #2 & #3)
  const directProductId = searchParams.get('productId');
  const directSize = searchParams.get('size') || 'Standard';
  const directQty = Math.max(1, Number(searchParams.get('qty') || '1'));

  const [directProduct, setDirectProduct] = useState(null);
  const [loadingDirect, setLoadingDirect] = useState(Boolean(directProductId));
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [upiId, setUpiId] = useState('081234567890 (GoPay/OVO)');
  const [bankName, setBankName] = useState('BCA Virtual Account (Sandbox)');
  const [simulateDecline, setSimulateDecline] = useState(false);

  const [couponInput, setCouponInput] = useState(activeCouponCode || '');
  const [directCouponDiscount, setDirectCouponDiscount] = useState(0);
  const [appliedDirectCoupon, setAppliedDirectCoupon] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Unique idempotency key per checkout mount prevents duplicate order creation
  const idempotencyKey = useMemo(
    () => `IDEMP-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    []
  );

  const defaultAddr = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0];

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: defaultAddr?.fullName || user?.username || '',
      email: user?.email || '',
      mobile: defaultAddr?.mobile || user?.mobile || '',
      address: defaultAddr?.address || '',
      city: defaultAddr?.city || '',
      pincode: defaultAddr?.pincode || '',
      isGift: false,
      specialInstructions: '',
    },
  });

  const isGiftChecked = watch('isGift');

  useEffect(() => {
    if (!directProductId) return;
    let active = true;
    const fetchDirect = async () => {
      setLoadingDirect(true);
      try {
        const { data } = await api.get(`/products/${directProductId}`);
        if (active) setDirectProduct(data.product);
      } catch (err) {
        showToast(getErrorMessage(err, 'Could not load product for checkout.'), 'error');
        navigate('/products');
      } finally {
        if (active) setLoadingDirect(false);
      }
    };
    fetchDirect();
    return () => {
      active = false;
    };
  }, [directProductId, navigate, showToast]);

  if (authLoading || loadingDirect) return <PageLoader label="Menyiapkan halaman checkout..." />;

  if (!isAuthenticated) {
    const redirectTarget = `/checkout${window.location.search}`;
    return <Navigate to={`/login?redirect=${encodeURIComponent(redirectTarget)}`} replace />;
  }

  // Compute display items & summary
  const isDirectMode = Boolean(directProductId && directProduct);
  const displayItems = isDirectMode
    ? [
        {
          _id: directProduct._id,
          productId: directProduct._id,
          title: directProduct.title,
          mainImg: directProduct.mainImg,
          category: directProduct.category,
          size: directSize,
          quantity: directQty,
          price: directProduct.price,
          discount: directProduct.discount,
          unitSellingPrice: computeSellingPrice(directProduct.price, directProduct.discount),
          lineSelling:
            computeSellingPrice(directProduct.price, directProduct.discount) * directQty,
        },
      ]
    : cartItems;

  if (displayItems.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  const directTotalMrp = isDirectMode ? directProduct.price * directQty : 0;
  const directSellingSubtotal = isDirectMode ? displayItems[0].lineSelling : 0;
  const directAfterCoupon = Math.max(0, directSellingSubtotal - directCouponDiscount);
  const directDelivery = directAfterCoupon >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;

  const checkoutSummary = isDirectMode
    ? {
        totalMrp: directTotalMrp,
        discountOnMrp: directTotalMrp - directSellingSubtotal,
        couponDiscount: directCouponDiscount,
        appliedCode: appliedDirectCoupon,
        deliveryCharges: directDelivery,
        finalPrice: directAfterCoupon + directDelivery,
      }
    : {
        totalMrp: cartSummary.totalMrp,
        discountOnMrp: cartSummary.discountOnMrp,
        couponDiscount: cartSummary.couponDiscount,
        appliedCode: cartSummary.appliedCoupon?.code || activeCouponCode,
        deliveryCharges: cartSummary.deliveryCharges,
        finalPrice: cartSummary.finalPrice,
      };

  const applySavedAddress = (addr) => {
    setValue('name', addr.fullName);
    setValue('mobile', addr.mobile);
    setValue('address', addr.address);
    setValue('city', addr.city || '');
    setValue('pincode', addr.pincode);
    if (
      addr.label?.toLowerCase().includes('gift') ||
      addr.label?.toLowerCase().includes('kado') ||
      addr.label?.toLowerCase().includes('emily')
    ) {
      setValue('isGift', true);
    }
    showToast(`Alamat pengiriman diisi: ${addr.label}`);
  };

  const handleDirectCouponApply = async () => {
    if (!couponInput.trim()) return;
    try {
      const subtotalToTest = isDirectMode
        ? directSellingSubtotal
        : cartSummary.subtotalAfterMrpDiscount;
      const { data } = await api.post('/cart/validate-coupon', {
        code: couponInput.trim(),
        ...(isDirectMode ? { subtotal: subtotalToTest } : {}),
      });
      if (isDirectMode) {
        setDirectCouponDiscount(data.couponDiscount || 0);
        setAppliedDirectCoupon(couponInput.trim().toUpperCase());
      } else {
        await refreshCart();
      }
      showToast(data.message);
    } catch (err) {
      showToast(getErrorMessage(err, 'Coupon could not be applied.'), 'error');
    }
  };

  const onSubmitOrder = async (formData) => {
    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        paymentMethod,
        couponCode: checkoutSummary.appliedCode || couponInput.trim() || '',
        idempotencyKey,
        paymentSimulation: {
          upiId,
          bankName,
          cardLast4: '4242',
          simulateFailure: simulateDecline,
        },
        ...(isDirectMode
          ? {
              directItem: {
                productId: directProduct._id,
                size: directSize,
                quantity: directQty,
              },
            }
          : {}),
      };

      const { data } = await api.post('/orders/checkout', payload);
      await refreshCart();
      showToast('Pesanan berhasil dibuat! Membuka halaman konfirmasi...');
      navigate(`/order-confirmation/${data.checkoutGroupId}`, { replace: true });
    } catch (err) {
      showToast(getErrorMessage(err, 'Checkout pesanan gagal.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="shopez-container py-6 sm:py-8">
      <Breadcrumbs
        items={[
          { label: isDirectMode ? 'Beli Langsung' : 'Keranjang', to: '/cart' },
          { label: 'Detail Pesanan & Checkout' },
        ]}
      />

      <div className="mb-6">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900">
          {isDirectMode ? 'Detail Pesanan — Beli Langsung' : 'Checkout Aman'}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Semua harga dan ketersediaan stok diverifikasi langsung di server sebelum transaksi dikonfirmasi.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmitOrder)}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        {/* Left: Shipping + Gift Options + Payment */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Saved Address Picker */}
          {user?.addresses?.length > 0 && (
            <div className="shopez-card p-5">
              <h2 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-600" /> Pilih Cepat Alamat Tersimpan
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {user.addresses.map((addr) => (
                  <button
                    key={addr._id || addr.label}
                    type="button"
                    onClick={() => applySavedAddress(addr)}
                    className="p-3.5 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/40 text-left transition-colors"
                  >
                    <span className="inline-block px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-bold mb-1">
                      {addr.label}
                    </span>
                    <p className="text-xs font-bold text-slate-900">{addr.fullName}</p>
                    <p className="text-xs text-slate-500 line-clamp-1">{addr.address}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {addr.city} • {addr.pincode}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 2. Delivery Recipient & Shipping Form */}
          <div className="shopez-card p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              1. Penerima & Alamat Pengiriman
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="chk-name" className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Lengkap Penerima *
                </label>
                <input
                  id="chk-name"
                  type="text"
                  {...register('name', {
                    required: 'Nama penerima wajib diisi',
                    minLength: { value: 2, message: 'Minimal 2 karakter' },
                  })}
                  placeholder="cth. Emily Carter"
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm"
                />
                {errors.name && (
                  <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="chk-email" className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Konfirmasi *
                </label>
                <input
                  id="chk-email"
                  type="email"
                  {...register('email', {
                    required: 'Email wajib diisi',
                  })}
                  placeholder="sarah@shopez.com"
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm"
                />
                {errors.email && (
                  <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="chk-mobile" className="block text-xs font-semibold text-slate-700 mb-1">
                  Nomor HP / WhatsApp *
                </label>
                <input
                  id="chk-mobile"
                  type="tel"
                  {...register('mobile', {
                    required: 'Nomor HP wajib diisi',
                    minLength: { value: 7, message: 'Masukkan nomor HP yang valid' },
                  })}
                  placeholder="+62 813-9876-5432"
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm"
                />
                {errors.mobile && (
                  <p className="text-xs text-red-600 mt-1">{errors.mobile.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="chk-city" className="block text-xs font-semibold text-slate-700 mb-1">
                    Kota / Kabupaten
                  </label>
                  <input
                    id="chk-city"
                    type="text"
                    {...register('city')}
                    placeholder="Bandung"
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="chk-pincode" className="block text-xs font-semibold text-slate-700 mb-1">
                    Kode Pos *
                  </label>
                  <input
                    id="chk-pincode"
                    type="text"
                    {...register('pincode', {
                      required: 'Kode pos wajib diisi',
                      minLength: { value: 4, message: 'Masukkan kode pos yang valid' },
                    })}
                    placeholder="40115"
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                  {errors.pincode && (
                    <p className="text-xs text-red-600 mt-1">{errors.pincode.message}</p>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="chk-address" className="block text-xs font-semibold text-slate-700 mb-1">
                Alamat Lengkap & Patokan *
              </label>
              <textarea
                id="chk-address"
                rows={2}
                {...register('address', {
                  required: 'Alamat pengiriman wajib diisi',
                  minLength: { value: 5, message: 'Masukkan alamat lengkap' },
                })}
                placeholder="Nama Jalan, Nomor Rumah, RT/RW, Kecamatan"
                className="w-full p-3.5 rounded-xl border border-slate-200 text-sm"
              />
              {errors.address && (
                <p className="text-xs text-red-600 mt-1">{errors.address.message}</p>
              )}
            </div>

            {/* Gift & Special Product Requirements */}
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  {...register('isGift')}
                  className="w-4 h-4 rounded accent-blue-600"
                />
                <Gift className="w-4 h-4 text-blue-600" />
                <span>Kirim sebagai Kado (sembunyikan label harga & gratis bungkus kado)</span>
              </label>

              <div>
                <label
                  htmlFor="chk-notes"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  {isGiftChecked
                    ? 'Pesan Kartu Ucapan untuk Penerima'
                    : 'Catatan Produk atau Pengiriman (Opsional)'}
                </label>
                <input
                  id="chk-notes"
                  type="text"
                  {...register('specialInstructions')}
                  placeholder={
                    isGiftChecked
                      ? 'cth. Selamat Ulang Tahun Emily! Semoga harimu menyenangkan — Sarah'
                      : 'cth. Kirim antara pukul 10.00 – 17.00 WIB'
                  }
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>
          </div>

          {/* 3. Payment Method */}
          <div className="shopez-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900">2. Metode Pembayaran</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-bold">
                Mode Simulasi Sandbox
              </span>
            </div>

            <div className="space-y-2.5">
              {PAYMENT_METHODS.map((pm) => {
                const IconComp = pm.icon;
                const active = paymentMethod === pm.id;
                return (
                  <div
                    key={pm.id}
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                      active
                        ? 'border-blue-600 bg-blue-50/50 ring-1 ring-blue-600'
                        : 'border-slate-200 hover:border-blue-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="payment-method"
                        checked={active}
                        onChange={() => setPaymentMethod(pm.id)}
                        className="w-4 h-4 accent-blue-600"
                      />
                      <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-blue-600 flex items-center justify-center shrink-0">
                        <IconComp className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{pm.label}</p>
                        <p className="text-xs text-slate-500">{pm.desc}</p>
                      </div>
                    </div>

                    {active && pm.id === 'upi' && (
                      <div className="mt-3 pl-7">
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="Nomor E-Wallet / QRIS"
                          aria-label="ID E-Wallet Sandbox"
                          className="w-full max-w-xs h-9 px-3 rounded-lg border border-blue-200 bg-white text-xs font-medium"
                        />
                      </div>
                    )}

                    {active && pm.id === 'card' && (
                      <div className="mt-3 pl-7 text-xs text-slate-600 bg-white p-3 rounded-xl border border-blue-100">
                        Kartu Uji Coba Sandbox Aktif: <strong>•••• •••• •••• 4242</strong> (Tanpa tagihan nyata)
                      </div>
                    )}

                    {active && pm.id === 'netbanking' && (
                      <div className="mt-3 pl-7">
                        <select
                          value={bankName}
                          onChange={(e) => setBankName(e.target.value)}
                          aria-label="Pilih bank sandbox"
                          className="h-9 px-3 rounded-lg border border-blue-200 bg-white text-xs font-semibold"
                        >
                          <option>BCA Virtual Account (Sandbox)</option>
                          <option>Mandiri Virtual Account (Sandbox)</option>
                          <option>BNI Virtual Account (Sandbox)</option>
                          <option>BRI Virtual Account (Sandbox)</option>
                        </select>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* QA Negative Test Toggle */}
            <div className="pt-2 border-t border-slate-100">
              <label className="inline-flex items-center gap-2 text-xs text-slate-500 cursor-pointer">
                <input
                  type="checkbox"
                  checked={simulateDecline}
                  onChange={(e) => setSimulateDecline(e.target.checked)}
                  className="w-3.5 h-3.5 rounded accent-red-600"
                />
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                <span>Mode Uji QA: Simulasikan pembayaran ditolak (HTTP 402)</span>
              </label>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5 shopez-card p-5 sm:p-6 space-y-5 sticky top-28">
          <h2 className="text-base font-bold text-slate-900">Ringkasan Pesanan</h2>

          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {displayItems.map((item) => (
              <div
                key={`${item._id}-${item.size}`}
                className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200/70"
              >
                <ProductImage
                  src={item.mainImg}
                  alt={item.title}
                  category={item.category}
                  className="w-14 h-14 rounded-lg object-cover bg-white border border-slate-200 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-900 line-clamp-1">{item.title}</p>
                  <p className="text-[11px] text-slate-500">
                    Ukuran: {item.size} • Jml: {item.quantity}
                  </p>
                </div>
                <span className="text-xs font-extrabold text-blue-700 tabular-nums">
                  {formatPrice(item.lineSelling)}
                </span>
              </div>
            ))}
          </div>

          {/* Promo Input */}
          <div className="pt-3 border-t border-slate-100">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-blue-600 absolute left-3 top-3" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Kode promo (SHOPEZ20 / GIFT15)"
                  aria-label="Kode promo"
                  className="w-full h-9 pl-8 pr-3 rounded-xl border border-slate-200 text-xs font-bold uppercase"
                />
              </div>
              <button
                type="button"
                onClick={handleDirectCouponApply}
                className="h-9 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
              >
                Terapkan
              </button>
            </div>
          </div>

          {/* Totals */}
          <div className="space-y-2 text-sm text-slate-600 pt-3 border-t border-slate-100 tabular-nums">
            <div className="flex justify-between">
              <span>Total Harga Normal</span>
              <span>{formatPrice(checkoutSummary.totalMrp)}</span>
            </div>
            <div className="flex justify-between text-emerald-700">
              <span>Diskon Produk</span>
              <span>- {formatPrice(checkoutSummary.discountOnMrp)}</span>
            </div>
            {checkoutSummary.couponDiscount > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Kupon ({checkoutSummary.appliedCode})</span>
                <span>- {formatPrice(checkoutSummary.couponDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Ongkos Kirim</span>
              <span>
                {checkoutSummary.deliveryCharges === 0 ? (
                  <span className="text-emerald-700 font-bold">GRATIS</span>
                ) : (
                  formatPrice(checkoutSummary.deliveryCharges)
                )}
              </span>
            </div>
            <div className="flex justify-between items-baseline pt-3 border-t border-slate-200 text-lg font-extrabold text-slate-900">
              <span>Total Dibayar</span>
              <span className="text-blue-700">{formatPrice(checkoutSummary.finalPrice)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-bold shadow-md shadow-blue-600/20 transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {submitting
                ? 'Memproses Pesanan Aman...'
                : `Konfirmasi & Bayar ${formatPrice(checkoutSummary.finalPrice)}`}
            </span>
          </button>

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
            <Lock className="w-3.5 h-3.5 text-blue-600" />
            <span>Dilindungi proteksi anti-duplikasi transaksi ShopEZ</span>
          </div>
        </aside>
      </form>
    </div>
  );
};

export default CheckoutPage;

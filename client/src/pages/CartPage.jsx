import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  Tag,
  Truck,
  ShieldCheck,
  ArrowRight,
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProductImage from '../components/ui/ProductImage';
import { Breadcrumbs, EmptyState } from '../components/ui/Primitives';
import { formatPrice } from '../utils/format';

const CartPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const {
    items,
    summary,
    activeCouponCode,
    updateQuantity,
    removeItem,
    applyCoupon,
    clearCoupon,
  } = useCart();

  const [couponInput, setCouponInput] = useState(activeCouponCode || '');
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login?redirect=/cart');
      return;
    }
    setApplyingCoupon(true);
    await applyCoupon(couponInput);
    setApplyingCoupon(false);
  };

  if (items.length === 0) {
    return (
      <div className="shopez-container py-8">
        <Breadcrumbs items={[{ label: 'Keranjang Belanja' }]} />
        <EmptyState
          icon={ShoppingBag}
          title="Keranjang ShopEZ Anda Kosong"
          description="Sepertinya Anda belum menambahkan produk apa pun. Jelajahi elektronik populer, aksesoris fashion, dan koleksi gelang kami."
          actionLabel="Mulai Belanja"
          actionTo="/products"
        />
      </div>
    );
  }

  return (
    <div className="shopez-container py-6 sm:py-8">
      <Breadcrumbs items={[{ label: 'Keranjang Belanja' }]} />

      <div className="flex items-baseline justify-between mb-6">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900">
          Keranjang Belanja
        </h1>
        <span className="text-xs sm:text-sm font-semibold text-slate-500 tabular-nums">
          {summary.totalQuantity} produk
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Cart Items */}
        <div className="lg:col-span-8 space-y-4">
          {/* Free Shipping Banner */}
          <div className="p-4 rounded-2xl bg-blue-50 border border-blue-100 flex items-center gap-3">
            <Truck className="w-5 h-5 text-blue-600 shrink-0" />
            <p className="text-xs sm:text-sm text-slate-700">
              {summary.amountForFreeShipping > 0 ? (
                <>
                  Tambah <strong className="text-blue-700 tabular-nums">{formatPrice(summary.amountForFreeShipping)}</strong> lagi untuk mendapatkan{' '}
                  <strong className="text-emerald-700">GRATIS Ongkir</strong>!
                </>
              ) : (
                <strong className="text-emerald-700">
                  Mantap! Pesanan Anda memenuhi syarat GRATIS Ongkir Reguler.
                </strong>
              )}
            </p>
          </div>

          {items.map((item) => (
            <div
              key={item._id}
              className="shopez-card p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center"
            >
              <Link
                to={`/product/${item.productId}`}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0"
              >
                <ProductImage
                  src={item.mainImg}
                  alt={item.title}
                  category={item.category}
                  className="w-full h-full object-cover"
                />
              </Link>

              <div className="flex-1 min-w-0">
                <Link
                  to={`/product/${item.productId}`}
                  className="text-base font-bold text-slate-900 hover:text-blue-600 line-clamp-1"
                >
                  {item.title}
                </Link>
                <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{item.description}</p>
                <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-600">
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-100 font-semibold">
                    Ukuran: {item.size}
                  </span>
                  {item.availableStock !== undefined && (
                    <span className="text-emerald-700 font-medium">
                      Stok Tersedia ({item.availableStock} unit)
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 mt-4">
                  {/* Quantity Stepper */}
                  <div className="inline-flex items-center rounded-full border border-slate-200 bg-white">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      disabled={item.quantity <= 1}
                      onClick={() => updateQuantity(item._id, item.quantity - 1)}
                      className="w-8 h-8 flex items-center justify-center text-slate-700 hover:text-blue-600 disabled:opacity-40"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3.5 text-sm font-bold tabular-nums">{item.quantity}</span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => updateQuantity(item._id, item.quantity + 1)}
                      className="w-8 h-8 flex items-center justify-center text-slate-700 hover:text-blue-600"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Line Price & Remove */}
                  <div className="flex items-center gap-4">
                    <div className="text-right tabular-nums">
                      <span className="block text-base font-extrabold text-blue-700">
                        {formatPrice(item.lineSelling)}
                      </span>
                      {item.discount > 0 && (
                        <span className="text-xs text-slate-400 line-through">
                          {formatPrice(item.lineMrp)}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item._id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:bg-red-50 px-2.5 py-1.5 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" /> Hapus
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right: Price Details & Coupon (Matches ShopEZ PDF Page 17) */}
        <aside className="lg:col-span-4 shopez-card p-5 sm:p-6 space-y-5 sticky top-28">
          {/* Promo Coupon Box */}
          <div>
            <label
              htmlFor="cart-coupon"
              className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-wider mb-2"
            >
              <Tag className="w-3.5 h-3.5 text-blue-600" /> Gunakan Kode Promo
            </label>
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <input
                id="cart-coupon"
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="cth. SHOPEZ20 atau GIFT15"
                className="flex-1 h-10 px-3.5 rounded-xl border border-slate-200 text-xs font-bold uppercase"
              />
              <button
                type="submit"
                disabled={applyingCoupon}
                className="h-10 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shrink-0"
              >
                Terapkan
              </button>
            </form>
            {summary.appliedCoupon && (
              <div className="mt-2 flex items-center justify-between px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold">
                <span>
                  {summary.appliedCoupon.code} (Diskon {summary.appliedCoupon.discountPercent}%)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setCouponInput('');
                    clearCoupon();
                  }}
                  aria-label="Hapus kupon"
                  className="text-emerald-700 hover:text-red-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Price Details Breakdown */}
          <div className="pt-4 border-t border-slate-100">
            <h2 className="text-base font-bold text-slate-900 mb-3.5">Rincian Harga</h2>
            <div className="space-y-2.5 text-sm text-slate-600 tabular-nums">
              <div className="flex justify-between">
                <span>Total Harga Normal</span>
                <span className="font-medium text-slate-900">{formatPrice(summary.totalMrp)}</span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span>Diskon Produk</span>
                <span className="font-semibold">- {formatPrice(summary.discountOnMrp)}</span>
              </div>
              {summary.couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Diskon Kupon ({summary.appliedCoupon?.code})</span>
                  <span className="font-semibold">- {formatPrice(summary.couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Ongkos Kirim</span>
                <span>
                  {summary.deliveryCharges === 0 ? (
                    <span className="text-emerald-700 font-bold">+ Rp 0 (GRATIS)</span>
                  ) : (
                    `+ ${formatPrice(summary.deliveryCharges)}`
                  )}
                </span>
              </div>

              <div className="flex justify-between items-baseline pt-3.5 border-t border-slate-200 text-lg font-extrabold text-slate-900">
                <span>Total Pembayaran</span>
                <span className="text-blue-700">{formatPrice(summary.finalPrice)}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              navigate(isAuthenticated ? '/checkout' : '/login?redirect=/checkout')
            }
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-md shadow-blue-600/20 transition-colors"
          >
            <span>Lanjut ke Checkout</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Harga diverifikasi server & checkout aman</span>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CartPage;

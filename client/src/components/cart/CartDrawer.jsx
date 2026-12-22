import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, ShoppingBag, Plus, Minus, Trash2, Truck, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import ProductImage from '../ui/ProductImage';
import { formatPrice, FREE_SHIPPING_THRESHOLD } from '../../utils/format';

const CartDrawer = () => {
  const navigate = useNavigate();
  const {
    items,
    summary,
    isDrawerOpen,
    setIsDrawerOpen,
    updateQuantity,
    removeItem,
  } = useCart();

  useEffect(() => {
    if (!isDrawerOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') setIsDrawerOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isDrawerOpen, setIsDrawerOpen]);

  if (!isDrawerOpen) return null;

  const progressPct = Math.min(
    100,
    Math.round(
      ((summary.subtotalAfterMrpDiscount || 0) /
        (summary.freeShippingThreshold || FREE_SHIPPING_THRESHOLD)) *
        100
    )
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-xs"
      onClick={() => setIsDrawerOpen(false)}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart drawer"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-slate-200"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Keranjang Anda</h2>
              <p className="text-xs text-slate-500 tabular-nums">
                {summary.totalQuantity} produk
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsDrawerOpen(false)}
            aria-label="Tutup keranjang"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping progress bar */}
        {items.length > 0 && (
          <div className="px-5 py-3 bg-blue-50/70 border-b border-blue-100">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-700 mb-1.5">
              <Truck className="w-4 h-4 text-blue-600 shrink-0" />
              {summary.amountForFreeShipping > 0 ? (
                <span>
                  Tambah <strong className="text-blue-700 tabular-nums">{formatPrice(summary.amountForFreeShipping)}</strong> lagi untuk{' '}
                  <strong className="text-emerald-700">GRATIS Ongkir</strong>!
                </span>
              ) : (
                <span className="text-emerald-700 font-semibold">
                  Selamat! Anda mendapatkan GRATIS Ongkir!
                </span>
              )}
            </div>
            <div className="w-full h-1.5 rounded-full bg-blue-100 overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3.5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <p className="text-base font-bold text-slate-900 mb-1">Keranjang masih kosong</p>
              <p className="text-xs text-slate-500 max-w-xs mb-5">
                Jelajahi katalog kami untuk menemukan aksesoris fashion, elektronik, dan promo menarik.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsDrawerOpen(false);
                  navigate('/products');
                }}
                className="px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
              >
                Jelajahi Produk
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item._id}
                className="flex gap-3.5 p-3 rounded-2xl border border-slate-200/80 bg-slate-50/50"
              >
                <Link
                  to={`/product/${item.productId}`}
                  onClick={() => setIsDrawerOpen(false)}
                  className="w-18 h-18 rounded-xl bg-white border border-slate-200 overflow-hidden shrink-0"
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
                    onClick={() => setIsDrawerOpen(false)}
                    className="text-sm font-semibold text-slate-900 hover:text-blue-600 line-clamp-1"
                  >
                    {item.title}
                  </Link>
                  <p className="text-xs text-slate-500 mt-0.5">Varian: {item.size}</p>
                  <div className="flex items-baseline gap-2 mt-1 tabular-nums">
                    <span className="text-sm font-bold text-blue-700">
                      {formatPrice(item.unitSellingPrice)}
                    </span>
                    {item.discount > 0 && (
                      <span className="text-xs text-slate-400 line-through">
                        {formatPrice(item.price)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-2.5">
                    <div className="inline-flex items-center rounded-full border border-slate-200 bg-white">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        disabled={item.quantity <= 1}
                        onClick={() => updateQuantity(item._id, item.quantity - 1)}
                        className="w-7 h-7 flex items-center justify-center text-slate-600 hover:text-blue-600 disabled:opacity-40"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-bold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => updateQuantity(item._id, item.quantity + 1)}
                        className="w-7 h-7 flex items-center justify-center text-slate-600 hover:text-blue-600"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item._id)}
                      aria-label={`Remove ${item.title}`}
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Totals */}
        {items.length > 0 && (
          <div className="p-5 border-t border-slate-200 bg-slate-50/70 space-y-3">
            <div className="space-y-1.5 text-xs text-slate-600 tabular-nums">
              <div className="flex justify-between">
                <span>Total Harga Normal</span>
                <span>{formatPrice(summary.totalMrp)}</span>
              </div>
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>Diskon Produk</span>
                <span>- {formatPrice(summary.discountOnMrp)}</span>
              </div>
              <div className="flex justify-between">
                <span>Ongkos Kirim</span>
                <span>
                  {summary.deliveryCharges === 0 ? (
                    <span className="text-emerald-700 font-semibold">GRATIS</span>
                  ) : (
                    formatPrice(summary.deliveryCharges)
                  )}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-200">
                <span>Total Akhir</span>
                <span className="text-blue-700">{formatPrice(summary.finalPrice)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                to="/cart"
                onClick={() => setIsDrawerOpen(false)}
                className="inline-flex items-center justify-center py-2.5 px-4 rounded-full border border-slate-300 bg-white hover:border-blue-400 text-slate-800 text-xs sm:text-sm font-semibold transition-colors"
              >
                Lihat Keranjang
              </Link>
              <button
                type="button"
                onClick={() => {
                  setIsDrawerOpen(false);
                  navigate('/checkout');
                }}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold transition-colors shadow-xs"
              >
                Checkout <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};

export default CartDrawer;

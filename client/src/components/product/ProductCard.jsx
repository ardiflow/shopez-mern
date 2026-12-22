import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Zap, Check } from 'lucide-react';
import ProductImage from '../ui/ProductImage';
import { RatingStars } from '../ui/Primitives';
import {
  formatPrice,
  computeSellingPrice,
  getCategoryLabel,
  getSubCategoryLabel,
} from '../../utils/format';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [justAdded, setJustAdded] = useState(false);

  const sellingPrice =
    product.sellingPrice ?? computeSellingPrice(product.price, product.discount);
  const outOfStock = (product.stock ?? 1) <= 0;
  const lowStock = !outOfStock && product.stock !== undefined && product.stock <= 5;
  const wished = isInWishlist(product._id);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const ok = await addToCart(product, product.sizes?.[0] || 'Standard', 1, {
      openDrawer: false,
    });
    if (ok) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1400);
    }
  };

  const handleShopNow = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    const defaultSize = product.sizes?.[0] || 'Standard';
    navigate(
      `/checkout?productId=${product._id}&size=${encodeURIComponent(defaultSize)}&qty=1`
    );
  };

  return (
    <article className="shopez-card shopez-card-hover group flex flex-col p-3 sm:p-3.5 h-full relative">
      {/* Image Stage */}
      <Link
        to={`/product/${product._id}`}
        className="relative block aspect-square rounded-xl bg-slate-100 overflow-hidden mb-3"
      >
        <ProductImage
          src={product.mainImg}
          alt={product.title}
          category={product.category}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />

        {/* Top-left discount badge (matches Dgtech UI reference) */}
        {product.discount > 0 && (
          <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-red-500 text-white text-xs font-bold tabular-nums shadow-xs">
            -{product.discount}%
          </span>
        )}

        {/* Stock pill */}
        {outOfStock ? (
          <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-slate-900/85 text-white text-[11px] font-semibold">
            Stok Habis
          </span>
        ) : lowStock ? (
          <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-amber-500/95 text-white text-[11px] font-semibold">
            Sisa {product.stock} lagi
          </span>
        ) : null}

        {/* Top-right wishlist heart */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product._id);
          }}
          aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center shadow-xs transition-colors ${
            wished
              ? 'bg-red-50 text-red-500 border border-red-200'
              : 'bg-white/90 hover:bg-white text-slate-500 hover:text-red-500 border border-slate-200/70'
          }`}
        >
          <Heart className={`w-4 h-4 ${wished ? 'fill-red-500 text-red-500' : ''}`} />
        </button>
      </Link>

      {/* Metadata */}
      <div className="flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[11px] font-semibold text-blue-600 truncate">
            {product.subCategory
              ? getSubCategoryLabel(product.subCategory)
              : getCategoryLabel(product.category)}
          </span>
          {product.brand && (
            <span className="text-[11px] text-slate-400 truncate">{product.brand}</span>
          )}
        </div>

        <Link
          to={`/product/${product._id}`}
          className="text-sm font-semibold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug mb-1.5 min-h-[2.45rem]"
        >
          {product.title}
        </Link>

        <div className="mb-2">
          <RatingStars rating={product.rating || 4.6} count={product.numReviews} />
        </div>

        {/* Price Row */}
        <div className="flex items-baseline gap-2 mt-auto mb-3 tabular-nums">
          <span className="text-base sm:text-lg font-bold text-blue-700">
            {formatPrice(sellingPrice)}
          </span>
          {product.discount > 0 && (
            <span className="text-xs text-slate-400 line-through">
              {formatPrice(product.price)}
            </span>
          )}
        </div>

        {/* Action Buttons: Add to Cart (UI Ref Pill) + Shop Now (ShopEZ PDF Feature #2) */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={outOfStock}
            onClick={handleAddToCart}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-full text-xs font-semibold transition-colors min-h-[38px] ${
              outOfStock
                ? 'bg-slate-100 text-slate-400'
                : justAdded
                ? 'bg-emerald-600 text-white'
                : 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" /> Ditambahkan
              </>
            ) : (
              <>
                <ShoppingCart className="w-3.5 h-3.5" /> Keranjang
              </>
            )}
          </button>

          <button
            type="button"
            disabled={outOfStock}
            onClick={handleShopNow}
            title="Beli Langsung — Checkout Instan"
            aria-label={`Beli Langsung: ${product.title}`}
            className="inline-flex items-center justify-center gap-1 py-2 px-3 rounded-full border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition-colors min-h-[38px] disabled:opacity-40"
          >
            <Zap className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Beli</span>
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;

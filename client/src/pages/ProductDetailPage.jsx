import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ShoppingCart,
  Zap,
  Heart,
  Truck,
  ShieldCheck,
  RotateCcw,
  Plus,
  Minus,
  ZoomIn,
  Star,
  CheckCircle2,
  Tag,
} from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useStoreConfig } from '../context/StoreConfigContext';
import ProductImage from '../components/ui/ProductImage';
import ProductCard from '../components/product/ProductCard';
import {
  Breadcrumbs,
  Badge,
  RatingStars,
  PageLoader,
  ErrorState,
  Modal,
} from '../components/ui/Primitives';
import {
  formatPrice,
  formatDate,
  computeSellingPrice,
  getCategoryLabel,
  getSubCategoryLabel,
  getGenderLabel,
} from '../utils/format';

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const { setActiveProductCategory } = useStoreConfig();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeImage, setActiveImage] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('specs');

  // Review form
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProduct = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/products/${id}`);
      setProduct(data.product);
      setActiveProductCategory(data.product?.category || '');
      setReviews(data.reviews || []);
      setRelated(data.relatedProducts || []);
      setActiveImage(data.product.mainImg);
      setSelectedSize(data.product.sizes?.[0] || 'Standard');
      setQuantity(1);
    } catch (err) {
      setError(getErrorMessage(err, 'Produk tidak ditemukan.'));
    } finally {
      setLoading(false);
    }
  }, [id, setActiveProductCategory]);

  useEffect(() => {
    loadProduct();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => setActiveProductCategory('');
  }, [loadProduct, setActiveProductCategory]);

  if (loading) return <PageLoader label="Memuat detail produk..." />;
  if (error || !product) {
    return (
      <div className="shopez-container py-10">
        <ErrorState message={error} onRetry={loadProduct} />
      </div>
    );
  }

  const gallery = Array.from(
    new Set([product.mainImg, ...(product.carousel || [])].filter(Boolean))
  );
  const sellingPrice =
    product.sellingPrice ?? computeSellingPrice(product.price, product.discount);
  const savings = Math.max(0, product.price - sellingPrice);
  const outOfStock = (product.stock ?? 0) <= 0;
  const wished = isInWishlist(product._id);

  const handleAddToCart = async () => {
    if (product.sizes?.length > 0 && !selectedSize) {
      showToast('Silakan pilih ukuran atau varian terlebih dahulu.', 'error');
      return;
    }
    await addToCart(product, selectedSize, quantity, { openDrawer: true });
  };

  const handleShopNow = () => {
    if (outOfStock) return;
    const sizeParam = selectedSize || product.sizes?.[0] || 'Standard';
    navigate(
      `/checkout?productId=${product._id}&size=${encodeURIComponent(sizeParam)}&qty=${quantity}`
    );
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Silakan masuk terlebih dahulu untuk menulis ulasan.', 'info');
      navigate('/login');
      return;
    }
    if (reviewComment.trim().length < 5) {
      showToast('Tulis minimal 5 karakter untuk ulasan Anda.', 'error');
      return;
    }
    setSubmittingReview(true);
    try {
      await api.post(`/products/${product._id}/reviews`, {
        rating: reviewRating,
        title: reviewTitle.trim(),
        comment: reviewComment.trim(),
      });
      showToast('Ulasan Anda berhasil dikirim!');
      setReviewTitle('');
      setReviewComment('');
      loadProduct();
    } catch (err) {
      showToast(getErrorMessage(err, 'Gagal menyimpan ulasan.'), 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="shopez-container py-6 sm:py-8 space-y-12">
      <div>
        <Breadcrumbs
          items={[
            { label: 'Produk', to: '/products' },
            {
              label: getCategoryLabel(product.category),
              to: `/products?category=${encodeURIComponent(product.category)}`,
            },
            ...(product.subCategory
              ? [
                  {
                    label: getSubCategoryLabel(product.subCategory),
                    to: `/products?subCategory=${encodeURIComponent(product.subCategory)}`,
                  },
                ]
              : []),
            { label: product.title },
          ]}
        />

        {/* Primary Buy Stage */}
        <div className="shopez-card p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Interactive Gallery */}
          <div className="lg:col-span-6 space-y-3.5">
            <div className="relative aspect-square rounded-2xl bg-slate-100 border border-slate-200/80 overflow-hidden group">
              <ProductImage
                src={activeImage || product.mainImg}
                alt={product.title}
                category={product.category}
                loading="eager"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              {product.discount > 0 && (
                <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-red-500 text-white text-xs font-bold tabular-nums shadow-xs">
                  Diskon {product.discount}%
                </span>
              )}
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label="Perbesar gambar produk"
                className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 hover:bg-white text-slate-700 text-xs font-semibold shadow-sm border border-slate-200"
              >
                <ZoomIn className="w-3.5 h-3.5" /> Perbesar
              </button>
            </div>

            {gallery.length > 1 && (
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={imgUrl + idx}
                    type="button"
                    onClick={() => setActiveImage(imgUrl)}
                    aria-label={`View image ${idx + 1}`}
                    className={`w-18 h-18 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                      activeImage === imgUrl
                        ? 'border-blue-600 ring-2 ring-blue-100'
                        : 'border-slate-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <ProductImage
                      src={imgUrl}
                      alt={`${product.title} angle ${idx + 1}`}
                      category={product.category}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Buy Box */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <Badge variant="primary">{getCategoryLabel(product.category)}</Badge>
              {product.subCategory && (
                <Badge variant="neutral">{getSubCategoryLabel(product.subCategory)}</Badge>
              )}
              {outOfStock ? (
                <Badge variant="danger">Stok Habis</Badge>
              ) : product.stock <= 5 ? (
                <Badge variant="warning">Stok Menipis (sisa {product.stock})</Badge>
              ) : (
                <Badge variant="success">Stok Tersedia ({product.stock} unit)</Badge>
              )}
            </div>

            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 leading-snug mb-2">
              {product.title}
            </h1>

            <div className="flex flex-wrap items-center gap-3 mb-4">
              <RatingStars rating={product.rating || 4.7} count={reviews.length} size="md" />
              {product.brand && (
                <span className="text-xs font-medium text-slate-500">
                  Merek: <strong className="text-slate-800">{product.brand}</strong>
                </span>
              )}
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs font-medium text-slate-500">
                Gender: {getGenderLabel(product.gender)}
              </span>
            </div>

            {/* Price Block */}
            <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 mb-5">
              <div className="flex flex-wrap items-baseline gap-3 tabular-nums">
                <span className="text-3xl font-extrabold text-blue-700">
                  {formatPrice(sellingPrice)}
                </span>
                {product.discount > 0 && (
                  <>
                    <span className="text-base text-slate-400 line-through">
                      {formatPrice(product.price)}
                    </span>
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                      Hemat {formatPrice(savings)} ({product.discount}%)
                    </span>
                  </>
                )}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Termasuk pajak • Gunakan kode <strong>SHOPEZ20</strong> untuk ekstra diskon 20% min. belanja Rp 200.000
              </p>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed mb-6">{product.description}</p>

            {/* Variant / Size Selector */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="mb-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Pilih Ukuran / Varian
                  </span>
                  <span className="text-xs font-semibold text-blue-600">{selectedSize}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all min-w-[54px] ${
                        selectedSize === sz
                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Stepper */}
            {!outOfStock && (
              <div className="flex items-center gap-4 mb-6">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Jumlah
                </span>
                <div className="inline-flex items-center rounded-full border border-slate-200 bg-white">
                  <button
                    type="button"
                    aria-label="Kurangi jumlah"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-9 h-9 flex items-center justify-center text-slate-700 hover:text-blue-600 disabled:opacity-40"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 text-sm font-bold tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    aria-label="Tambah jumlah"
                    disabled={quantity >= Math.min(20, product.stock)}
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    className="w-9 h-9 flex items-center justify-center text-slate-700 hover:text-blue-600 disabled:opacity-40"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Primary Actions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAddToCart}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-bold shadow-md shadow-blue-600/15 transition-colors"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>{outOfStock ? 'Stok Habis' : 'Tambah ke Keranjang'}</span>
              </button>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleShopNow}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-100 disabled:text-slate-400 text-white text-sm font-bold transition-colors"
              >
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Beli Sekarang</span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product._id)}
                aria-label={wished ? 'Hapus dari wishlist' : 'Simpan ke wishlist'}
                className={`inline-flex items-center justify-center gap-1.5 py-3.5 px-4 rounded-full border text-sm font-semibold transition-colors ${
                  wished
                    ? 'bg-red-50 border-red-200 text-red-600'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-red-300 hover:text-red-500'
                }`}
              >
                <Heart className={`w-4 h-4 ${wished ? 'fill-red-500 text-red-500' : ''}`} />
                <span className="sm:hidden">Wishlist</span>
              </button>
            </div>

            {/* Delivery & Guarantee Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Gratis ongkir min. Rp 200.000</span>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Garansi Tukar 7 Hari</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Garansi Produk 100% Asli</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Specifications & Customer Reviews Tabs */}
      <section className="shopez-card p-5 sm:p-8">
        <div className="flex items-center gap-6 border-b border-slate-200 mb-6">
          <button
            type="button"
            onClick={() => setActiveTab('specs')}
            className={`pb-3 text-sm font-bold border-b-2 transition-colors ${
              activeTab === 'specs'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Spesifikasi & Detail
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className={`pb-3 text-sm font-bold border-b-2 transition-colors ${
              activeTab === 'reviews'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Ulasan Pembeli ({reviews.length})
          </button>
        </div>

        {activeTab === 'specs' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-base font-bold text-slate-900 mb-3">Ringkasan Produk</h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-4">{product.description}</p>
              {product.tags?.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-slate-400 mr-1" />
                  {product.tags.map((tag) => (
                    <Link
                      key={tag}
                      to={`/products?search=${encodeURIComponent(tag)}`}
                      className="px-2.5 py-0.5 rounded-full bg-slate-100 text-xs text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                    >
                      #{tag}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-900 mb-3">Spesifikasi Teknis</h3>
              <dl className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                <div className="grid grid-cols-3 px-4 py-2.5 bg-slate-50/70 text-xs">
                  <dt className="font-semibold text-slate-500">Merek</dt>
                  <dd className="col-span-2 font-semibold text-slate-900">{product.brand}</dd>
                </div>
                <div className="grid grid-cols-3 px-4 py-2.5 text-xs">
                  <dt className="font-semibold text-slate-500">Kategori</dt>
                  <dd className="col-span-2 font-semibold text-slate-900">
                    {getCategoryLabel(product.category)}{' '}
                    {product.subCategory ? `/ ${getSubCategoryLabel(product.subCategory)}` : ''}
                  </dd>
                </div>
                {(product.specifications || []).map((spec) => (
                  <div
                    key={spec.key}
                    className="grid grid-cols-3 px-4 py-2.5 odd:bg-slate-50/70 text-xs"
                  >
                    <dt className="font-semibold text-slate-500">{spec.key}</dt>
                    <dd className="col-span-2 font-medium text-slate-900">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Review List */}
            <div className="lg:col-span-7 space-y-4">
              {reviews.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">
                  Belum ada ulasan pembeli. Jadilah yang pertama membagikan pengalaman Anda!
                </p>
              ) : (
                reviews.map((rev) => (
                  <div
                    key={rev._id}
                    className="p-4 rounded-2xl border border-slate-200 bg-slate-50/40 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">{rev.username}</span>
                        {rev.isVerifiedPurchase && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3 h-3" /> Pembeli Terverifikasi
                          </span>
                        )}
                        {rev.isDemoData && (
                          <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                            Data Demo
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-slate-400">{formatDate(rev.createdAt)}</span>
                    </div>
                    <div className="flex items-center gap-1 text-amber-400">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= rev.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'fill-slate-200 text-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                    {rev.title && <p className="text-sm font-bold text-slate-800">{rev.title}</p>}
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* Write a Review Form */}
            <div className="lg:col-span-5">
              <form
                onSubmit={handleReviewSubmit}
                className="p-5 rounded-2xl border border-slate-200 bg-white space-y-4"
              >
                <h3 className="text-base font-bold text-slate-900">Tulis Ulasan</h3>
                <div>
                  <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Rating Anda
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        aria-label={`Beri ${star} bintang`}
                        className="p-1"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= reviewRating
                              ? 'fill-amber-400 text-amber-400'
                              : 'fill-slate-200 text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="review-title"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Judul Ulasan (Opsional)
                  </label>
                  <input
                    id="review-title"
                    type="text"
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder="cth. Kualitas bahan sangat bagus"
                    className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="review-comment"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Isi Ulasan *
                  </label>
                  <textarea
                    id="review-comment"
                    rows={3}
                    required
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Bagikan pengalaman Anda menggunakan produk ini atau sebagai kado..."
                    className="w-full p-3.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold transition-colors disabled:opacity-50"
                >
                  {submittingReview ? 'Mengirim...' : 'Kirim Ulasan'}
                </button>
              </form>
            </div>
          </div>
        )}
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section>
          <h2 className="font-heading text-2xl font-bold text-slate-900 mb-5">
            Mungkin Anda Juga Suka
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Image Zoom Modal */}
      <Modal
        isOpen={zoomOpen}
        onClose={() => setZoomOpen(false)}
        title={product.title}
        maxWidth="max-w-2xl"
      >
        <div className="rounded-xl overflow-hidden bg-slate-100">
          <ProductImage
            src={activeImage || product.mainImg}
            alt={product.title}
            category={product.category}
            className="w-full max-h-[70vh] object-contain mx-auto"
          />
        </div>
      </Modal>
    </div>
  );
};

export default ProductDetailPage;

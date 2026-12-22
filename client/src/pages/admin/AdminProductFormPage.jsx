import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Save } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useStoreConfig } from '../../context/StoreConfigContext';
import { useToast } from '../../context/ToastContext';
import ProductImage from '../../components/ui/ProductImage';
import { PageLoader } from '../../components/ui/Primitives';
import {
  formatPrice,
  computeSellingPrice,
  getCategoryLabel,
  getGenderLabel,
} from '../../utils/format';

const STANDARD_SIZE_PRESETS = ['S', 'M', 'L', 'XL', 'All Size', 'Standar'];

const AdminProductFormPage = () => {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { config, refreshStoreConfig } = useStoreConfig();
  const { showToast } = useToast();

  const [loadingProduct, setLoadingProduct] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [selectedSizes, setSelectedSizes] = useState(['Standard']);
  const [customSizesInput, setCustomSizesInput] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: '',
      brand: 'ShopEZ Curated',
      description: '',
      mainImg: '',
      img1: '',
      img2: '',
      img3: '',
      category: 'Accessories',
      subCategory: '',
      gender: 'Unisex',
      price: 399000,
      discount: 20,
      stock: 25,
      isTrending: false,
      isRecommended: false,
      isNewArrival: true,
    },
  });

  const watchedMainImg = watch('mainImg');
  const watchedPrice = watch('price');
  const watchedDiscount = watch('discount');

  useEffect(() => {
    if (!isEditMode) return;
    const fetchItem = async () => {
      setLoadingProduct(true);
      try {
        const { data } = await api.get(`/products/${id}`);
        const p = data.product;
        const extraImgs = (p.carousel || []).filter((u) => u !== p.mainImg);
        reset({
          title: p.title,
          brand: p.brand || 'ShopEZ Curated',
          description: p.description,
          mainImg: p.mainImg,
          img1: extraImgs[0] || '',
          img2: extraImgs[1] || '',
          img3: extraImgs[2] || '',
          category: p.category,
          subCategory: p.subCategory || '',
          gender: p.gender || 'Unisex',
          price: p.price,
          discount: p.discount || 0,
          stock: p.stock ?? 20,
          isTrending: Boolean(p.isTrending),
          isRecommended: Boolean(p.isRecommended),
          isNewArrival: Boolean(p.isNewArrival),
        });
        const presetMatches = (p.sizes || []).filter((s) => STANDARD_SIZE_PRESETS.includes(s));
        const customMatches = (p.sizes || []).filter((s) => !STANDARD_SIZE_PRESETS.includes(s));
        setSelectedSizes(presetMatches);
        setCustomSizesInput(customMatches.join(', '));
      } catch (err) {
        showToast(getErrorMessage(err, 'Product not found.'), 'error');
        navigate('/admin/products');
      } finally {
        setLoadingProduct(false);
      }
    };
    fetchItem();
  }, [id, isEditMode, navigate, reset, showToast]);

  const toggleSizeCheckbox = (sz) => {
    setSelectedSizes((prev) =>
      prev.includes(sz) ? prev.filter((item) => item !== sz) : [...prev, sz]
    );
  };

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const customParsed = customSizesInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const finalSizes = Array.from(new Set([...selectedSizes, ...customParsed]));
      if (finalSizes.length === 0) finalSizes.push('Standard');

      const carousel = [values.mainImg, values.img1, values.img2, values.img3]
        .map((u) => (u || '').trim())
        .filter(Boolean);

      const payload = {
        title: values.title.trim(),
        brand: values.brand.trim() || 'ShopEZ Curated',
        description: values.description.trim(),
        mainImg: values.mainImg.trim(),
        carousel: Array.from(new Set(carousel)),
        sizes: finalSizes,
        category: values.category,
        subCategory: values.subCategory.trim(),
        gender: values.gender,
        price: Number(values.price),
        discount: Number(values.discount || 0),
        stock: Number(values.stock ?? 20),
        isTrending: Boolean(values.isTrending),
        isRecommended: Boolean(values.isRecommended),
        isNewArrival: Boolean(values.isNewArrival),
      };

      if (isEditMode) {
        const { data } = await api.put(`/admin/products/${id}`, payload);
        showToast(data.message);
      } else {
        const { data } = await api.post('/admin/products', payload);
        showToast(data.message);
      }
      await refreshStoreConfig();
      navigate('/admin/products');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to save product.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingProduct) return <PageLoader label="Memuat editor produk..." />;

  const previewSellingPrice = computeSellingPrice(watchedPrice, watchedDiscount);
  const categories = config.categories || [
    'Accessories',
    'Fashion',
    'Mobiles',
    'Electronics',
    'Sports-Equipment',
    'Home & Living',
    'Beauty',
    'Groceries',
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link
            to="/admin/products"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:underline mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Semua Produk
          </Link>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900">
            {isEditMode ? 'Perbarui Produk' : 'Tambah Produk Baru'}
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="shopez-card p-6 sm:p-8 space-y-6">
        {/* Title & Brand */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="prd-title" className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Produk *
            </label>
            <input
              id="prd-title"
              type="text"
              placeholder="cth. Aurelia Gelang Bangle Lapis Emas 18K"
              {...register('title', {
                required: 'Nama produk wajib diisi',
                minLength: { value: 3, message: 'Minimal 3 karakter' },
              })}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
            />
            {errors.title && <p className="text-xs text-red-600 mt-1">{errors.title.message}</p>}
          </div>

          <div>
            <label htmlFor="prd-brand" className="block text-xs font-semibold text-slate-700 mb-1">
              Merek
            </label>
            <input
              id="prd-brand"
              type="text"
              placeholder="cth. Aurelia Studio"
              {...register('brand')}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label htmlFor="prd-desc" className="block text-xs font-semibold text-slate-700 mb-1">
            Deskripsi Produk *
          </label>
          <textarea
            id="prd-desc"
            rows={3}
            placeholder="Jelaskan bahan, keunggulan, spesifikasi, dan manfaat produk..."
            {...register('description', {
              required: 'Deskripsi produk wajib diisi',
              minLength: { value: 10, message: 'Minimal 10 karakter' },
            })}
            className="w-full p-3.5 rounded-xl border border-slate-200 text-sm"
          />
          {errors.description && (
            <p className="text-xs text-red-600 mt-1">{errors.description.message}</p>
          )}
        </div>

        {/* Images */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 space-y-3.5">
            <div>
              <label
                htmlFor="prd-mainimg"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                URL Foto Utama (Thumbnail) *
              </label>
              <input
                id="prd-mainimg"
                type="url"
                placeholder="https://images.unsplash.com/..."
                {...register('mainImg', { required: 'URL foto utama wajib diisi' })}
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-xs"
              />
              {errors.mainImg && (
                <p className="text-xs text-red-600 mt-1">{errors.mainImg.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="prd-img1" className="block text-[11px] font-semibold text-slate-500 mb-1">
                  URL Foto Tambahan 1
                </label>
                <input
                  id="prd-img1"
                  type="url"
                  placeholder="URL galeri opsional"
                  {...register('img1')}
                  className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label htmlFor="prd-img2" className="block text-[11px] font-semibold text-slate-500 mb-1">
                  URL Foto Tambahan 2
                </label>
                <input
                  id="prd-img2"
                  type="url"
                  placeholder="URL galeri opsional"
                  {...register('img2')}
                  className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label htmlFor="prd-img3" className="block text-[11px] font-semibold text-slate-500 mb-1">
                  URL Foto Tambahan 3
                </label>
                <input
                  id="prd-img3"
                  type="url"
                  placeholder="URL galeri opsional"
                  {...register('img3')}
                  className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Live Thumbnail Preview */}
          <div className="lg:col-span-4 flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-bold text-slate-400 uppercase mb-2">
              Pratinjau Foto
            </span>
            <div className="w-32 h-32 rounded-xl overflow-hidden bg-white border border-slate-200">
              <ProductImage
                src={watchedMainImg}
                alt="Pratinjau"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Category, SubCategory & Gender */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="prd-cat" className="block text-xs font-semibold text-slate-700 mb-1">
              Kategori *
            </label>
            <select
              id="prd-cat"
              {...register('category', { required: true })}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm bg-white"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {getCategoryLabel(cat)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="prd-subcat" className="block text-xs font-semibold text-slate-700 mb-1">
              Subkategori (cth. Bracelets, Audio)
            </label>
            <input
              id="prd-subcat"
              type="text"
              placeholder="Bracelets, Audio, Footwear..."
              {...register('subCategory')}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">Gender *</span>
            <div className="flex items-center gap-3 h-11">
              {['Men', 'Women', 'Unisex'].map((g) => (
                <label key={g} className="inline-flex items-center gap-1.5 text-xs font-semibold">
                  <input
                    type="radio"
                    value={g}
                    {...register('gender')}
                    className="w-4 h-4 accent-blue-600"
                  />
                  <span>{getGenderLabel(g)}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Available Sizes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-2">
              Pilihan Ukuran
            </span>
            <div className="flex flex-wrap gap-2">
              {STANDARD_SIZE_PRESETS.map((sz) => {
                const active = selectedSizes.includes(sz);
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => toggleSizeCheckbox(sz)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                      active
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="prd-custom-sizes"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Varian Khusus (pisahkan koma, opsional)
            </label>
            <input
              id="prd-custom-sizes"
              type="text"
              value={customSizesInput}
              onChange={(e) => setCustomSizesInput(e.target.value)}
              placeholder="cth. 128GB, 256GB atau EU 41, EU 42"
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-xs"
            />
          </div>
        </div>

        {/* Pricing & Inventory */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2 border-t border-slate-100">
          <div>
            <label htmlFor="prd-price" className="block text-xs font-semibold text-slate-700 mb-1">
              Harga Normal (Rp) *
            </label>
            <input
              id="prd-price"
              type="number"
              min="1000"
              {...register('price', { required: true, min: 1 })}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="prd-disc" className="block text-xs font-semibold text-slate-700 mb-1">
              Diskon (%)
            </label>
            <input
              id="prd-disc"
              type="number"
              min="0"
              max="90"
              {...register('discount', { min: 0, max: 90 })}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="prd-stock" className="block text-xs font-semibold text-slate-700 mb-1">
              Stok Tersedia *
            </label>
            <input
              id="prd-stock"
              type="number"
              min="0"
              {...register('stock', { required: true, min: 0 })}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm tabular-nums"
            />
          </div>

          <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 flex flex-col justify-center">
            <span className="text-[11px] font-semibold text-slate-500">Harga Jual Akhir</span>
            <span className="text-lg font-extrabold text-blue-700 tabular-nums">
              {formatPrice(previewSellingPrice)}
            </span>
          </div>
        </div>

        {/* Merchandising Placement Flags */}
        <div className="flex flex-wrap items-center gap-6 pt-2 border-t border-slate-100 text-xs font-semibold text-slate-700">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              {...register('isTrending')}
              className="w-4 h-4 rounded accent-blue-600"
            />
            <span>Tampilkan di Produk Populer</span>
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              {...register('isRecommended')}
              className="w-4 h-4 rounded accent-blue-600"
            />
            <span>Tampilkan di Rekomendasi Untuk Anda</span>
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              {...register('isNewArrival')}
              className="w-4 h-4 rounded accent-blue-600"
            />
            <span>Tandai sebagai Produk Terbaru</span>
          </label>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <Link
            to="/admin/products"
            className="px-5 py-2.5 rounded-full border border-slate-300 text-xs sm:text-sm font-bold text-slate-700"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-7 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs sm:text-sm font-bold shadow-sm"
          >
            <Save className="w-4 h-4" />
            <span>{submitting ? 'Menyimpan...' : isEditMode ? 'Simpan Perubahan' : 'Tambah Produk'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminProductFormPage;

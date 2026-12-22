import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Phone,
  Mail,
  MapPin,
  ShieldCheck,
  Lock,
} from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-200 mt-16">
      <div className="shopez-container py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
        {/* Column 1: Brand */}
        <div className="lg:col-span-1">
          <Link to="/" className="flex items-center gap-2.5 mb-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <span className="block font-heading text-lg font-bold text-slate-900 leading-none">
                Shop<span className="text-blue-600">EZ</span>
              </span>
              <span className="block text-[11px] text-slate-500 mt-0.5">
                Belanja Cerdas, Hidup Lebih Baik
              </span>
            </div>
          </Link>
          <p className="text-xs text-slate-600 leading-relaxed mb-4">
            Destinasi belanja online terpercaya untuk aksesoris fashion, elektronik, handphone,
            perlengkapan olahraga, dan kebutuhan rumah tangga Anda.
          </p>
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-600" /> Toko Terverifikasi
          </div>
        </div>

        {/* Column 2: Quick Links */}
        <div>
          <h3 className="text-sm font-bold text-slate-900 mb-3.5">Tautan Cepat</h3>
          <ul className="space-y-2 text-xs text-slate-600 font-medium">
            <li>
              <Link to="/" className="hover:text-blue-600">
                Beranda
              </Link>
            </li>
            <li>
              <Link to="/products" className="hover:text-blue-600">
                Katalog Produk
              </Link>
            </li>
            <li>
              <Link to="/products?subCategory=Bracelets" className="hover:text-blue-600">
                Koleksi Kado & Gelang
              </Link>
            </li>
            <li>
              <Link to="/cart" className="hover:text-blue-600">
                Keranjang Belanja
              </Link>
            </li>
            <li>
              <Link to="/profile?tab=orders" className="hover:text-blue-600">
                Lacak Pesanan Saya
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Popular Categories */}
        <div>
          <h3 className="text-sm font-bold text-slate-900 mb-3.5">Kategori Populer</h3>
          <ul className="space-y-2 text-xs text-slate-600 font-medium">
            <li>
              <Link to="/products?category=Accessories" className="hover:text-blue-600">
                Aksesoris & Perhiasan
              </Link>
            </li>
            <li>
              <Link to="/products?category=Electronics" className="hover:text-blue-600">
                Elektronik & Audio
              </Link>
            </li>
            <li>
              <Link to="/products?category=Mobiles" className="hover:text-blue-600">
                Handphone & Smartphone
              </Link>
            </li>
            <li>
              <Link to="/products?category=Fashion" className="hover:text-blue-600">
                Fashion & Pakaian
              </Link>
            </li>
            <li>
              <Link to="/products?category=Sports-Equipment" className="hover:text-blue-600">
                Olahraga & Kebugaran
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 4: Contact Us */}
        <div>
          <h3 className="text-sm font-bold text-slate-900 mb-3.5">Hubungi Kami</h3>
          <ul className="space-y-2.5 text-xs text-slate-600">
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-blue-600 shrink-0" />
              <span>+62 812-3456-7890 (09.00 – 21.00 WIB)</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-blue-600 shrink-0" />
              <span>bantuan@shopez.store</span>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span>Jl. Kemang Raya No. 42, Jakarta Selatan, DKI Jakarta 12730</span>
            </li>
          </ul>
        </div>

        {/* Column 5: We Accept */}
        <div>
          <h3 className="text-sm font-bold text-slate-900 mb-3.5">Metode Pembayaran</h3>
          <div className="flex flex-wrap gap-2 mb-3">
            {['QRIS', 'BCA / Mandiri', 'VISA', 'Mastercard', 'COD'].map((method) => (
              <span
                key={method}
                className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-700"
              >
                {method}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-blue-50/70 border border-blue-100 text-xs text-slate-700">
            <Lock className="w-4 h-4 text-blue-600 shrink-0" />
            <span className="font-medium">Transaksi Terenkripsi SSL 256-Bit (Mode Sandbox)</span>
          </div>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="bg-slate-50 border-t border-slate-200/80 py-4">
        <div className="shopez-container flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} ShopEZ Store. Hak Cipta Dilindungi.</p>
          <p>Proyek Akhir Full Stack Development with MERN</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

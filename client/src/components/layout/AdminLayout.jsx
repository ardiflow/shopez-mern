import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  LayoutDashboard,
  Package,
  PlusCircle,
  ClipboardList,
  Users,
  Store,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Ringkasan', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Pesanan', icon: ClipboardList },
  { to: '/admin/products', label: 'Produk', icon: Package },
  { to: '/admin/new-product', label: 'Tambah Produk', icon: PlusCircle },
  { to: '/admin/users', label: 'Pengguna & Kupon', icon: Users },
];

const AdminLayout = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Executive Top Bar (Harmonized with Storefront + ShopEZ PDF Admin Nav) */}
      <header className="sticky top-0 z-40 bg-slate-900 text-white border-b border-slate-800">
        <div className="shopez-container h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link to="/admin" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <span className="font-heading text-lg font-bold tracking-tight">
                  Shop<span className="text-blue-400">EZ</span>{' '}
                  <span className="text-xs font-semibold text-slate-300 bg-slate-800 px-2 py-0.5 rounded-full ml-1">
                    Admin
                  </span>
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <nav aria-label="Admin navigation" className="hidden lg:flex items-center gap-1.5">
            {ADMIN_LINKS.map((item) => {
              const IconComp = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800'
                    }`
                  }
                >
                  <IconComp className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
            >
              <Store className="w-3.5 h-3.5 text-blue-400" />
              <span>Lihat Toko</span>
            </Link>
            <span className="hidden xl:inline text-xs text-slate-400 px-2">
              {user?.username}
            </span>
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/login');
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-500/15 hover:bg-red-500/25 text-red-300 text-xs font-semibold transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" /> Keluar
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle admin menu"
              className="lg:hidden p-2 rounded-xl text-slate-300 hover:bg-slate-800"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileOpen && (
          <div className="lg:hidden bg-slate-900 border-t border-slate-800 px-4 py-3 space-y-1.5">
            {ADMIN_LINKS.map((item) => {
              const IconComp = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
                      isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                    }`
                  }
                >
                  <IconComp className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
            <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="text-xs font-semibold text-blue-400 py-1.5"
              >
                ← Kembali ke Toko
              </Link>
              <button
                type="button"
                onClick={async () => {
                  setMobileOpen(false);
                  await logout();
                  navigate('/login');
                }}
                className="text-xs font-semibold text-red-400 py-1.5"
              >
                Keluar
              </button>
            </div>
          </div>
        )}
      </header>

      <main id="main-content" className="flex-1 shopez-container py-6 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;

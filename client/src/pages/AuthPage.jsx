import { useState } from 'react';
import { Link, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  ShoppingBag,
  Eye,
  EyeOff,
  ShieldCheck,
  UserCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const AuthPage = () => {
  const location = useLocation();
  const isRegisterRoute = location.pathname === '/register';
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '';

  const navigate = useNavigate();
  const { login, register: registerAccount, getErrorMessage } = useAuth();
  const { showToast } = useToast();

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      username: '',
      email: '',
      password: '',
      usertype: 'customer',
    },
  });

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      if (isRegisterRoute) {
        const res = await registerAccount(values);
        showToast('Akun berhasil dibuat!');
        if (redirectTo) navigate(redirectTo, { replace: true });
        else if (res.user.usertype === 'admin') navigate('/admin', { replace: true });
        else navigate('/', { replace: true });
      } else {
        const res = await login({ email: values.email, password: values.password });
        showToast('Berhasil masuk!');
        if (redirectTo) navigate(redirectTo, { replace: true });
        else if (res.user.usertype === 'admin') navigate('/admin', { replace: true });
        else navigate('/', { replace: true });
      }
    } catch (err) {
      showToast(getErrorMessage(err, 'Autentikasi gagal. Periksa email dan kata sandi Anda.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCredentials = (role) => {
    if (role === 'admin') {
      setValue('email', 'admin@shopez.com');
      setValue('password', 'Admin@123');
    } else {
      setValue('email', 'sarah@shopez.com');
      setValue('password', 'Sarah@123');
    }
  };

  return (
    <div className="shopez-container py-10 sm:py-14 flex items-center justify-center">
      <div className="w-full max-w-md shopez-card p-6 sm:p-8">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mx-auto mb-3 shadow-sm">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">
            {isRegisterRoute ? 'Buat Akun ShopEZ' : 'Selamat Datang Kembali'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {isRegisterRoute
              ? 'Daftar untuk melacak pesanan, menyimpan wishlist, dan checkout lebih cepat'
              : 'Masuk untuk mengakses keranjang, alamat tersimpan, dan status pesanan'}
          </p>
        </div>

        {/* Quick Demo Credential Helper (Only on Login) */}
        {!isRegisterRoute && (
          <div className="mb-5 p-3 rounded-2xl bg-blue-50/80 border border-blue-100">
            <p className="text-[11px] font-bold text-blue-800 uppercase tracking-wider mb-2 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Isi Cepat Akun Demo
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillDemoCredentials('customer')}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-blue-100 border border-blue-200 text-xs font-semibold text-slate-800 flex items-center justify-center gap-1.5 transition-colors"
              >
                <UserCheck className="w-3.5 h-3.5 text-blue-600" /> Pelanggan (Sarah)
              </button>
              <button
                type="button"
                onClick={() => fillDemoCredentials('admin')}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-blue-100 border border-blue-200 text-xs font-semibold text-slate-800 flex items-center justify-center gap-1.5 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" /> Penjual / Admin
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {isRegisterRoute && (
            <div>
              <label
                htmlFor="auth-username"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Nama Lengkap *
              </label>
              <input
                id="auth-username"
                type="text"
                placeholder="Masukkan nama lengkap Anda"
                {...register('username', {
                  required: 'Nama lengkap wajib diisi',
                  minLength: { value: 2, message: 'Minimal 2 karakter' },
                })}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
              />
              {errors.username && (
                <p className="text-xs text-red-600 mt-1">{errors.username.message}</p>
              )}
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-700 mb-1">
              Alamat Email *
            </label>
            <input
              id="auth-email"
              type="email"
              placeholder="nama@contoh.com"
              {...register('email', {
                required: 'Alamat email wajib diisi',
              })}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
            />
            {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Kata Sandi *
            </label>
            <div className="relative">
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Minimal 6 karakter"
                {...register('password', {
                  required: 'Kata sandi wajib diisi',
                  minLength: { value: 6, message: 'Kata sandi minimal 6 karakter' },
                })}
                className="w-full h-11 pl-3.5 pr-11 rounded-xl border border-slate-200 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-700"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>
            )}
          </div>

          {/* User Type Select */}
          {isRegisterRoute && (
            <div>
              <label
                htmlFor="auth-usertype"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Peran Akun
              </label>
              <select
                id="auth-usertype"
                {...register('usertype')}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="customer">Pelanggan</option>
                <option value="admin">Admin (Mode Demo Akademik)</option>
              </select>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-11 rounded-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-bold shadow-md shadow-blue-600/15 transition-colors mt-2"
          >
            {submitting
              ? 'Mohon tunggu...'
              : isRegisterRoute
              ? 'Daftar Akun'
              : 'Masuk'}
          </button>
        </form>

        <p className="text-center text-xs sm:text-sm text-slate-600 mt-6 pt-4 border-t border-slate-100">
          {isRegisterRoute ? (
            <>
              Sudah punya akun?{' '}
              <Link
                to={redirectTo ? `/login?redirect=${encodeURIComponent(redirectTo)}` : '/login'}
                onClick={() => reset()}
                className="font-bold text-blue-600 hover:underline"
              >
                Masuk
              </Link>
            </>
          ) : (
            <>
              Baru di ShopEZ?{' '}
              <Link
                to={
                  redirectTo ? `/register?redirect=${encodeURIComponent(redirectTo)}` : '/register'
                }
                onClick={() => reset()}
                className="font-bold text-blue-600 hover:underline"
              >
                Buat Akun Baru
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
};

export default AuthPage;

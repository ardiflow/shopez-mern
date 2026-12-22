import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import {
  computeSellingPrice,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
} from '../utils/format';

const CartContext = createContext(null);
const GUEST_CART_KEY = 'shopez_guest_cart_v1';

const buildGuestSummary = (items = []) => {
  let totalMrp = 0;
  let totalSelling = 0;
  let totalQuantity = 0;

  const lineItems = items.map((item) => {
    const qty = Math.max(1, Number(item.quantity) || 1);
    const unitSelling = computeSellingPrice(item.price, item.discount);
    const lineMrp = item.price * qty;
    const lineSelling = unitSelling * qty;
    totalMrp += lineMrp;
    totalSelling += lineSelling;
    totalQuantity += qty;
    return {
      ...item,
      unitSellingPrice: unitSelling,
      lineMrp,
      lineSelling,
      lineDiscount: lineMrp - lineSelling,
    };
  });

  const deliveryCharges =
    totalQuantity === 0 || totalSelling >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;

  return {
    items: lineItems,
    summary: {
      totalQuantity,
      totalMrp,
      discountOnMrp: totalMrp - totalSelling,
      subtotalAfterMrpDiscount: totalSelling,
      couponDiscount: 0,
      appliedCoupon: null,
      deliveryCharges,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
      amountForFreeShipping: Math.max(0, FREE_SHIPPING_THRESHOLD - totalSelling),
      finalPrice: totalSelling + deliveryCharges,
    },
  };
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(buildGuestSummary([]).summary);
  const [loading, setLoading] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeCouponCode, setActiveCouponCode] = useState('');

  const loadGuestCart = useCallback(() => {
    try {
      const raw = localStorage.getItem(GUEST_CART_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      const built = buildGuestSummary(parsed);
      setItems(built.items);
      setSummary(built.summary);
    } catch {
      const built = buildGuestSummary([]);
      setItems(built.items);
      setSummary(built.summary);
    }
  }, []);

  const fetchCart = useCallback(
    async (coupon = '') => {
      if (!isAuthenticated) {
        loadGuestCart();
        return;
      }
      setLoading(true);
      try {
        // Merge any guest items into server cart first
        const guestRaw = localStorage.getItem(GUEST_CART_KEY);
        if (guestRaw) {
          const guestItems = JSON.parse(guestRaw);
          if (Array.isArray(guestItems) && guestItems.length > 0) {
            for (const g of guestItems) {
              try {
                await api.post('/cart', {
                  productId: g.productId,
                  size: g.size || 'Standard',
                  quantity: g.quantity || 1,
                });
              } catch {
                // Skip invalid or out-of-stock guest item silently
              }
            }
          }
          localStorage.removeItem(GUEST_CART_KEY);
        }

        const query = coupon ? `?coupon=${encodeURIComponent(coupon)}` : '';
        const { data } = await api.get(`/cart${query}`);
        setItems(data.items || []);
        setSummary(data.summary);
      } catch {
        // Ignore silent fetch failure
      } finally {
        setLoading(false);
      }
    },
    [isAuthenticated, loadGuestCart]
  );

  useEffect(() => {
    fetchCart(activeCouponCode);
  }, [fetchCart, activeCouponCode]);

  const addToCart = async (product, size = '', quantity = 1, { openDrawer = true } = {}) => {
    const chosenSize =
      size || (product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'Standard');

    if ((product.stock ?? 1) <= 0) {
      showToast('Maaf, stok produk ini sedang habis.', 'error');
      return false;
    }

    if (!isAuthenticated) {
      const raw = localStorage.getItem(GUEST_CART_KEY);
      const guestItems = raw ? JSON.parse(raw) : [];
      const idx = guestItems.findIndex(
        (g) => String(g.productId) === String(product._id) && g.size === chosenSize
      );
      const nextQty = (idx >= 0 ? guestItems[idx].quantity : 0) + quantity;
      if (product.stock !== undefined && nextQty > product.stock) {
        showToast(`Stok tersisa hanya ${product.stock} unit.`, 'error');
        return false;
      }

      if (idx >= 0) {
        guestItems[idx].quantity = nextQty;
      } else {
        guestItems.push({
          _id: `guest-${product._id}-${chosenSize}`,
          productId: product._id,
          title: product.title,
          description: product.description,
          mainImg: product.mainImg,
          category: product.category,
          size: chosenSize,
          quantity,
          price: product.price,
          discount: product.discount || 0,
          availableStock: product.stock ?? 20,
        });
      }
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(guestItems));
      loadGuestCart();
      showToast(`"${product.title}" ditambahkan ke keranjang.`);
      if (openDrawer) setIsDrawerOpen(true);
      return true;
    }

    try {
      const { data } = await api.post('/cart', {
        productId: product._id,
        size: chosenSize,
        quantity,
      });
      setItems(data.items);
      setSummary(data.summary);
      showToast(`"${product.title}" ditambahkan ke keranjang.`);
      if (openDrawer) setIsDrawerOpen(true);
      return true;
    } catch (err) {
      showToast(getErrorMessage(err, 'Gagal menambahkan produk ke keranjang.'), 'error');
      return false;
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    if (quantity < 1) return;
    if (!isAuthenticated) {
      const raw = localStorage.getItem(GUEST_CART_KEY);
      const guestItems = raw ? JSON.parse(raw) : [];
      const target = guestItems.find((g) => g._id === itemId);
      if (target) {
        if (target.availableStock && quantity > target.availableStock) {
          showToast(`Stok tersisa hanya ${target.availableStock} unit.`, 'error');
          return;
        }
        target.quantity = quantity;
        localStorage.setItem(GUEST_CART_KEY, JSON.stringify(guestItems));
        loadGuestCart();
      }
      return;
    }

    try {
      const { data } = await api.put(`/cart/${itemId}`, { quantity });
      setItems(data.items);
      setSummary(data.summary);
    } catch (err) {
      showToast(getErrorMessage(err, 'Gagal memperbarui jumlah produk.'), 'error');
    }
  };

  const removeItem = async (itemId) => {
    if (!isAuthenticated) {
      const raw = localStorage.getItem(GUEST_CART_KEY);
      const guestItems = (raw ? JSON.parse(raw) : []).filter((g) => g._id !== itemId);
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(guestItems));
      loadGuestCart();
      showToast('Produk dihapus dari keranjang.', 'info');
      return;
    }

    try {
      const { data } = await api.delete(`/cart/${itemId}`);
      setItems(data.items);
      setSummary(data.summary);
      showToast('Produk dihapus dari keranjang.', 'info');
    } catch (err) {
      showToast(getErrorMessage(err, 'Gagal menghapus produk.'), 'error');
    }
  };

  const applyCoupon = async (code) => {
    if (!code || !code.trim()) {
      setActiveCouponCode('');
      await fetchCart('');
      return { ok: true };
    }
    try {
      const { data } = await api.post('/cart/validate-coupon', { code: code.trim() });
      setActiveCouponCode(code.trim().toUpperCase());
      setItems(data.items);
      setSummary(data.summary);
      showToast(data.message);
      return { ok: true };
    } catch (err) {
      const msg = getErrorMessage(err, 'Kode promo tidak valid.');
      showToast(msg, 'error');
      return { ok: false, message: msg };
    }
  };

  const clearCoupon = () => {
    setActiveCouponCode('');
  };

  return (
    <CartContext.Provider
      value={{
        items,
        summary,
        loading,
        isDrawerOpen,
        setIsDrawerOpen,
        activeCouponCode,
        addToCart,
        updateQuantity,
        removeItem,
        applyCoupon,
        clearCoupon,
        refreshCart: () => fetchCart(activeCouponCode),
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};

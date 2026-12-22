import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [wishlistItems, setWishlistItems] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setWishlistItems([]);
      setWishlistIds([]);
      return;
    }
    try {
      const { data } = await api.get('/wishlist');
      setWishlistItems(data.items || []);
      setWishlistIds(data.productIds || []);
    } catch {
      // Ignore silent failure
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const toggleWishlist = async (productId) => {
    if (!isAuthenticated) {
      showToast('Silakan masuk terlebih dahulu untuk menyimpan ke wishlist.', 'info');
      return false;
    }
    try {
      const { data } = await api.post('/wishlist/toggle', { productId });
      setWishlistIds(data.productIds || []);
      showToast(
        data.added ? 'Disimpan ke wishlist.' : 'Dihapus dari wishlist.',
        data.added ? 'success' : 'info'
      );
      fetchWishlist();
      return data.added;
    } catch (err) {
      showToast(getErrorMessage(err, 'Gagal memperbarui wishlist.'), 'error');
      return false;
    }
  };

  const isInWishlist = (productId) => wishlistIds.includes(String(productId));

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistIds,
        wishlistCount: wishlistIds.length,
        toggleWishlist,
        isInWishlist,
        refreshWishlist: fetchWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
};

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const StoreConfigContext = createContext(null);

const DEFAULT_CATEGORIES = [
  'Accessories',
  'Fashion',
  'Mobiles',
  'Electronics',
  'Sports-Equipment',
  'Home & Living',
  'Beauty',
  'Groceries',
];

export const StoreConfigProvider = ({ children }) => {
  const [config, setConfig] = useState({
    banner: '',
    banners: [],
    categories: DEFAULT_CATEGORIES,
    announcement:
      'Gratis Ongkir untuk Belanja di Atas Rp 200.000  •  Promo Spesial: Diskon 20% | Kode: SHOPEZ20',
  });
  const [categorySummary, setCategorySummary] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeProductCategory, setActiveProductCategory] = useState('');

  const refreshStoreConfig = useCallback(async () => {
    try {
      const { data } = await api.get('/products/store-config');
      if (data.config) setConfig(data.config);
      if (data.categorySummary) setCategorySummary(data.categorySummary);
      if (data.coupons) setCoupons(data.coupons);
    } catch {
      // Keep safe defaults
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStoreConfig();
  }, [refreshStoreConfig]);

  return (
    <StoreConfigContext.Provider
      value={{
        config,
        categorySummary,
        coupons,
        loading,
        activeProductCategory,
        setActiveProductCategory,
        refreshStoreConfig,
      }}
    >
      {children}
    </StoreConfigContext.Provider>
  );
};

export const useStoreConfig = () => {
  const ctx = useContext(StoreConfigContext);
  if (!ctx) throw new Error('useStoreConfig must be used within StoreConfigProvider');
  return ctx;
};

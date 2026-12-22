import { useState } from 'react';
import { buildFallbackSvgDataUri } from '../../utils/format';

const ProductImage = ({
  src,
  alt,
  category = 'ShopEZ',
  className = '',
  loading = 'lazy',
}) => {
  const [failed, setFailed] = useState(false);
  const fallbackUri = buildFallbackSvgDataUri(alt, category);
  const resolvedSrc = !src || failed ? fallbackUri : src;

  return (
    <img
      src={resolvedSrc}
      alt={alt || 'ShopEZ product image'}
      loading={loading}
      onError={() => {
        if (!failed) setFailed(true);
      }}
      className={className}
    />
  );
};

export default ProductImage;

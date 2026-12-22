export const FREE_SHIPPING_THRESHOLD = 200000;
export const STANDARD_SHIPPING_FEE = 15000;

export const computeSellingPrice = (mrp, discountPercent = 0) => {
  const safeMrp = Math.max(0, Number(mrp) || 0);
  const safeDiscount = Math.min(90, Math.max(0, Number(discountPercent) || 0));
  return Math.round((safeMrp * (100 - safeDiscount)) / 100);
};

export const computeCartTotals = (items = [], coupon = null) => {
  let totalMrp = 0;
  let totalSelling = 0;
  let totalQuantity = 0;

  const lineItems = items.map((item) => {
    const qty = Math.max(1, Number(item.quantity) || 1);
    const mrp = Math.max(0, Number(item.price) || 0);
    const discount = Math.min(90, Math.max(0, Number(item.discount) || 0));
    const unitSelling = computeSellingPrice(mrp, discount);
    const lineMrp = mrp * qty;
    const lineSelling = unitSelling * qty;

    totalMrp += lineMrp;
    totalSelling += lineSelling;
    totalQuantity += qty;

    return {
      ...item,
      quantity: qty,
      unitSellingPrice: unitSelling,
      lineMrp,
      lineSelling,
      lineDiscount: lineMrp - lineSelling,
    };
  });

  const discountOnMrp = totalMrp - totalSelling;

  let couponDiscount = 0;
  let appliedCoupon = null;

  if (coupon && coupon.isActive && new Date(coupon.expiresAt) > new Date()) {
    if (totalSelling >= (coupon.minOrderAmount || 0)) {
      const rawCouponDiscount = Math.round((totalSelling * coupon.discountPercent) / 100);
      couponDiscount = coupon.maxDiscount
        ? Math.min(rawCouponDiscount, coupon.maxDiscount)
        : rawCouponDiscount;
      appliedCoupon = {
        code: coupon.code,
        discountPercent: coupon.discountPercent,
        maxDiscount: coupon.maxDiscount,
      };
    }
  }

  const afterCoupon = Math.max(0, totalSelling - couponDiscount);
  const deliveryCharges =
    totalQuantity === 0 || afterCoupon >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const finalPrice = afterCoupon + deliveryCharges;

  return {
    lineItems,
    totalQuantity,
    totalMrp,
    discountOnMrp,
    subtotalAfterMrpDiscount: totalSelling,
    couponDiscount,
    appliedCoupon,
    deliveryCharges,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    amountForFreeShipping: Math.max(0, FREE_SHIPPING_THRESHOLD - afterCoupon),
    finalPrice,
  };
};

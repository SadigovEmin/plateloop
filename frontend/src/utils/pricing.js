// All backend monetary values are stored in integer qepik (100 qepik = 1.00 AZN).
export function qepikToAzn(qepik) {
  const numericValue = Number(qepik) || 0;
  return numericValue / 100;
}

export function formatPriceAZN(qepik) {
  return `${qepikToAzn(qepik).toFixed(2)} AZN`;
}

export function calculateDiscountPercent(originalPriceQepik, discountedPriceQepik) {
  const original = Number(originalPriceQepik) || 0;
  const discounted = Number(discountedPriceQepik) || 0;

  if (original <= 0 || discounted >= original) {
    return 0;
  }

  return Number((((original - discounted) / original) * 100).toFixed(1));
}

export function calculateReservationTotals(
  originalPriceQepik,
  discountedPriceQepik,
  quantity
) {
  const safeQuantity = Math.max(0, Math.floor(Number(quantity) || 0));
  const unitOriginal = Number(originalPriceQepik) || 0;
  const unitDiscounted = Number(discountedPriceQepik) || 0;

  const totalOriginalQepik = unitOriginal * safeQuantity;
  const totalDiscountedQepik = unitDiscounted * safeQuantity;
  const totalSavingsQepik = Math.max(0, totalOriginalQepik - totalDiscountedQepik);

  return {
    quantity: safeQuantity,
    totalOriginalQepik,
    totalDiscountedQepik,
    totalSavingsQepik,
    formattedTotalOriginal: formatPriceAZN(totalOriginalQepik),
    formattedTotalDiscounted: formatPriceAZN(totalDiscountedQepik),
    formattedTotalSavings: formatPriceAZN(totalSavingsQepik)
  };
}
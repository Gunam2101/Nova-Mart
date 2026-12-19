const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});

/**
 * Formats a numeric amount into Indian Rupees (e.g., ₹1,499 or ₹1,499.50).
 * Removes trailing ".00" for clean whole-rupee pricing while keeping decimals when present.
 */
export function formatINR(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const formatted = inrFormatter.format(safeAmount);
  return formatted.endsWith('.00') ? formatted.slice(0, -3) : formatted;
}

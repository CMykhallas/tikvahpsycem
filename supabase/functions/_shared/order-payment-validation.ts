/** Validate a stored cart against authoritative catalogue prices before charging. */
export function validatedPaymentCents(
  amount: unknown,
  cart: unknown,
  catalogue: Array<{ id: string; price_after_discount: unknown; active: boolean | null }>,
): number | null {
  if (!Number.isSafeInteger(amount) || Number(amount) <= 0 || !Array.isArray(cart) || cart.length < 1 || cart.length > 50) return null;
  const prices = new Map(catalogue.map(product => [product.id, product]));
  const seen = new Set<string>();
  let total = 0;
  for (const item of cart) {
    if (!item || typeof item.id !== 'string' || seen.has(item.id) || !Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 1000) return null;
    seen.add(item.id);
    const product = prices.get(item.id);
    const price = Number(product?.price_after_discount);
    if (!product || product.active === false || product.price_after_discount == null || !Number.isFinite(price) || price <= 0) return null;
    const cents = Math.round(price * 100);
    if (!Number.isSafeInteger(cents) || cents <= 0) return null;
    total += cents * item.quantity;
    if (!Number.isSafeInteger(total)) return null;
  }
  return total === amount ? total : null;
}
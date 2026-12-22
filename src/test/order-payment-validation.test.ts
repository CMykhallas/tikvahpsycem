import { describe, expect, it } from 'vitest';
import { validatedPaymentCents } from '../../supabase/functions/_shared/order-payment-validation';

const catalogue = [{ id: 'product-1', price_after_discount: 150.25, active: true }];
const cart = [{ id: 'product-1', quantity: 2, price_after_discount: 0.01 }];

describe('M-Pesa: preços exclusivamente do catálogo', () => {
  it('aceita o total legítimo sem confiar no preço da linha', () => {
    expect(validatedPaymentCents(30050, cart, catalogue)).toBe(30050);
  });
  it('rejeita pedidos inseridos com um valor inferior ao catálogo', () => {
    expect(validatedPaymentCents(1, cart, catalogue)).toBeNull();
  });
  it('rejeita quantidades negativas, zero, fracionárias ou não numéricas', () => {
    for (const quantity of [-1, 0, 1.5, '2', NaN]) {
      expect(validatedPaymentCents(30050, [{ id: 'product-1', quantity }], catalogue)).toBeNull();
    }
  });
  it('rejeita produtos inexistentes ou desativados', () => {
    expect(validatedPaymentCents(30050, cart, [])).toBeNull();
    expect(validatedPaymentCents(30050, cart, [{ ...catalogue[0], active: false }])).toBeNull();
  });
  it('rejeita carrinhos vazios, linhas repetidas e valores inválidos', () => {
    expect(validatedPaymentCents(1, [], catalogue)).toBeNull();
    expect(validatedPaymentCents(60100, [...cart, ...cart], catalogue)).toBeNull();
    expect(validatedPaymentCents('30050', cart, catalogue)).toBeNull();
    expect(validatedPaymentCents(30050, cart, [{ ...catalogue[0], price_after_discount: null }])).toBeNull();
  });
});
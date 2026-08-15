import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import { I18nProvider } from '@/components/providers/I18nProvider';
import i18n from '@/i18n/config';
import { useCartStore } from '@/store/cart-store';
import { useAppContext } from '@/hooks/useAppContext';
import CheckoutTablePage from '@/app/checkout-table/page';

vi.mock('next/navigation', () => ({ useRouter: vi.fn(), useSearchParams: () => ({ get: () => null }) }));
vi.mock('@/store/cart-store', () => ({ useCartStore: vi.fn() }));
vi.mock('@/store/checkout-store', () => ({
  useCheckoutStore: vi.fn(() => ({
    customer: null,
    storeId: 'loja-1',
    setContext: vi.fn(),
    setOrderType: vi.fn(),
  })),
}));
vi.mock('@/hooks/useAppContext', () => ({ useAppContext: vi.fn() }));
vi.mock('@/services/orderService', () => ({ orderService: { createOrder: vi.fn() } }));
vi.mock('@/components/checkout/PaymentMethodSelector', () => ({ default: () => <div /> }));
vi.mock('@/components/checkout/OrderSummary', () => ({ default: () => <div /> }));

describe('Checkout de mesa em i18n', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('es');
    vi.mocked(useRouter).mockReturnValue({ push: vi.fn(), back: vi.fn() } as never);
    vi.mocked(useCartStore).mockReturnValue({
      items: [{ identify: '1', name: 'Pizza', price: 30, quantity: 1, additionals: [] }],
      totalPrice: () => 30,
      clearCart: vi.fn(),
    } as never);
  });

  it('mostra o checkout de mesa em espanhol', () => {
    vi.mocked(useAppContext).mockReturnValue({
      data: { storeId: 'loja-1', tableId: 'mesa-1', storeName: 'Loja' },
      isLoading: false,
      isValid: true,
    } as never);

    render(
      <I18nProvider>
        <CheckoutTablePage />
      </I18nProvider>
    );

    expect(screen.getByText('Finalizar pedido')).toBeInTheDocument();
    expect(screen.getByText('Confirmar pedido')).toBeInTheDocument();
    expect(screen.getByText('Pedido para consumo en el local')).toBeInTheDocument();
  });

  it('mostra o erro de contexto ausente em espanhol', () => {
    vi.mocked(useAppContext).mockReturnValue({
      data: { storeId: null, tableId: null, storeName: null },
      isLoading: false,
      isValid: false,
    } as never);

    render(
      <I18nProvider>
        <CheckoutTablePage />
      </I18nProvider>
    );

    expect(
      screen.getByText('No se encontró el contexto de la tienda o de la mesa')
    ).toBeInTheDocument();
  });
});

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { useParams, useRouter } from 'next/navigation';
import { I18nProvider } from '@/components/providers/I18nProvider';
import i18n from '@/i18n/config';
import { orderTrackingService } from '@/services/orderTrackingService';
import OrdersPageWrapper from '@/app/[storeId]/orders/page';

vi.mock('next/navigation', () => ({
  useParams: vi.fn(),
  useRouter: vi.fn(),
}));

vi.mock('@/hooks/useAppContext', () => ({
  useAppContext: () => ({
    data: { tableId: null, isDelivery: true, storeName: 'Loja' },
    isLoading: false,
    isValid: true,
  }),
}));

// O container precisa ser estável entre renders: a página o usa como dependência
// de useEffect, e um objeto novo a cada render dispararia o efeito em loop.
vi.mock('@/infrastructure/di', () => {
  const container = {
    menuRepository: { getMenu: async () => ({ tenant: { name: 'Loja' } }) },
  };
  return { useContainer: () => container };
});

vi.mock('@/components/menu', () => ({ MenuHeader: () => <div /> }));
vi.mock('@/components/menu/StoreHeader', () => ({ StoreHeader: () => <div /> }));

vi.mock('@/hooks/useNavigation', () => ({
  useNavigation: () => ({
    navigateToMenu: vi.fn(),
    getBreadcrumbItems: (label: string) => [{ label, href: '/' }],
    getCurrentContext: () => ({}),
  }),
}));

vi.mock('@/services/orderTrackingService', () => ({
  orderTrackingService: { getOrdersByPhone: vi.fn() },
}));

vi.mock('@/services/whatsappAuth', () => ({
  whatsappAuthService: { getStoredAuth: () => null },
}));

const ORDER = {
  identify: 'ABC123',
  status: 'em_preparo',
  type: 'delivery',
  total: 60,
  date: '01/07/2026',
  created_at: '2026-07-01T12:00:00Z',
  payment_method: 'pix',
  items: [{ product_name: 'Pizza', quantity: 2, price: 30, comments: 'sem cebola' }],
};

describe('Lista de pedidos em i18n', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('es');
    // O setup global troca window.localStorage por mocks resetados a cada teste
    vi.spyOn(window.localStorage, 'getItem').mockImplementation((key) =>
      key === 'customer_phone' ? '11999999999' : null
    );
    vi.mocked(useParams).mockReturnValue({ storeId: 'loja-1' } as never);
    vi.mocked(useRouter).mockReturnValue({ push: vi.fn() } as never);
  });

  it('mostra título, seções e detalhes do pedido em espanhol', async () => {
    vi.mocked(orderTrackingService.getOrdersByPhone).mockResolvedValue([ORDER] as never);

    const { container } = render(
      <I18nProvider>
        <OrdersPageWrapper />
      </I18nProvider>
    );

    // "Mis pedidos" aparece no breadcrumb e no título
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Mis pedidos' })).toBeInTheDocument()
    );

    expect(screen.getByText('Sigue y consulta el historial de tus pedidos')).toBeInTheDocument();
    expect(screen.getAllByText('Volver al menú').length).toBeGreaterThan(0);
    expect(screen.getByText('Pedidos en curso')).toBeInTheDocument();
    expect(screen.getByText('En preparación')).toBeInTheDocument();

    // Expande o pedido para ver itens e ações
    fireEvent.click(screen.getByText('Pedido #ABC123'));
    expect(screen.getByText('Artículos')).toBeInTheDocument();
    expect(screen.getByText('Contactar con el local')).toBeInTheDocument();
    expect(container.textContent).toContain('Obs.: sem cebola');
  });

  it('mostra o estado vazio em espanhol', async () => {
    vi.mocked(orderTrackingService.getOrdersByPhone).mockResolvedValue([] as never);

    render(
      <I18nProvider>
        <OrdersPageWrapper />
      </I18nProvider>
    );

    await waitFor(() =>
      expect(screen.getByText('No se encontró ningún pedido')).toBeInTheDocument()
    );
    expect(screen.getByText('Ver el menú')).toBeInTheDocument();
  });
});

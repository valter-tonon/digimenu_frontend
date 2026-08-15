import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { useParams } from 'next/navigation';
import { I18nProvider } from '@/components/providers/I18nProvider';
import i18n from '@/i18n/config';
import { getMyOrders } from '@/services/api';
import { useAuth } from '@/hooks/use-auth';
import OrdersHistoryPage from '@/app/[storeId]/[tableId]/orders/page';

vi.mock('next/navigation', () => ({ useParams: vi.fn() }));
vi.mock('@/hooks/use-auth', () => ({ useAuth: vi.fn() }));
vi.mock('@/services/api', () => ({ getMyOrders: vi.fn(), repeatOrder: vi.fn() }));
vi.mock('@/components/layout/BottomNavigation', () => ({ BottomNavigation: () => <div /> }));

const ORDER = {
  id: 1,
  identify: 'ABC123',
  total: 60,
  formatted_total: 'R$ 60,00',
  status: 'em_preparo',
  status_description: 'En preparación',
  status_color: 'purple',
  formatted_date: '2026-07-01',
  formatted_time: '12:00',
  can_repeat: true,
  items: [
    { id: 1, product_id: 1, product_name: 'Pizza', quantity: 2, price: 30 },
    { id: 2, product_id: 2, product_name: 'Coca', quantity: 1, price: 8 },
    { id: 3, product_id: 3, product_name: 'Água', quantity: 1, price: 5 },
    { id: 4, product_id: 4, product_name: 'Pudim', quantity: 1, price: 12 },
  ],
};

describe('Histórico de pedidos da mesa em i18n', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('es');
    vi.mocked(useParams).mockReturnValue({ storeId: 'loja-1', tableId: 'mesa-1' } as never);
  });

  it('mostra título, itens e ações em espanhol', async () => {
    vi.mocked(useAuth).mockReturnValue({ isAuthenticated: true, token: 'tok' } as never);
    vi.mocked(getMyOrders).mockResolvedValue({ data: [ORDER] } as never);

    const { container } = render(
      <I18nProvider>
        <OrdersHistoryPage />
      </I18nProvider>
    );

    await waitFor(() => expect(screen.getByText('Historial de pedidos')).toBeInTheDocument());

    expect(screen.getByText('Actualizar')).toBeInTheDocument();
    expect(screen.getByText('Pedido #ABC123')).toBeInTheDocument();
    expect(screen.getByText('Artículos del pedido')).toBeInTheDocument();
    expect(container.textContent).toContain('+ 1 artículos más');
    expect(screen.getByText('Detalles')).toBeInTheDocument();
    expect(screen.getByText('Repetir pedido')).toBeInTheDocument();
  });

  it('mostra o aviso de login e o estado vazio em espanhol', async () => {
    vi.mocked(useAuth).mockReturnValue({ isAuthenticated: false, token: null } as never);

    const { rerender } = render(
      <I18nProvider>
        <OrdersHistoryPage />
      </I18nProvider>
    );

    expect(
      screen.getByText('Necesitas iniciar sesión para ver tu historial de pedidos.')
    ).toBeInTheDocument();
    expect(screen.getByText('Iniciar sesión')).toBeInTheDocument();

    vi.mocked(useAuth).mockReturnValue({ isAuthenticated: true, token: 'tok' } as never);
    vi.mocked(getMyOrders).mockResolvedValue({ data: [] } as never);
    rerender(
      <I18nProvider>
        <OrdersHistoryPage />
      </I18nProvider>
    );

    await waitFor(() =>
      expect(screen.getByText('Todavía no hiciste ningún pedido.')).toBeInTheDocument()
    );
  });
});

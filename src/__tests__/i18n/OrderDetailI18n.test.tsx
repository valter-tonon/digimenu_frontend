import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { useParams, useRouter } from 'next/navigation';
import { I18nProvider } from '@/components/providers/I18nProvider';
import i18n from '@/i18n/config';
import { getOrder } from '@/services/api';
import { useAuth } from '@/hooks/use-auth';
import OrderDetailPage from '@/app/[storeId]/[tableId]/orders/[orderId]/page';

vi.mock('next/navigation', () => ({ useParams: vi.fn(), useRouter: vi.fn() }));
vi.mock('@/hooks/use-auth', () => ({ useAuth: vi.fn() }));
vi.mock('@/services/api', () => ({ getOrder: vi.fn(), repeatOrder: vi.fn() }));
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
  comment: 'sem cebola',
  can_repeat: true,
  items: [{ id: 1, product_id: 1, product_name: 'Pizza', quantity: 2, price: 30 }],
};

describe('Detalhe do pedido em i18n', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('es');
    vi.mocked(useParams).mockReturnValue({
      storeId: 'loja-1',
      tableId: 'mesa-1',
      orderId: 'ABC123',
    } as never);
    vi.mocked(useRouter).mockReturnValue({ push: vi.fn() } as never);
  });

  it('mostra título, itens, observações e ação em espanhol', async () => {
    vi.mocked(useAuth).mockReturnValue({ isAuthenticated: true, token: 'tok' } as never);
    vi.mocked(getOrder).mockResolvedValue({ data: ORDER } as never);

    const { container } = render(
      <I18nProvider>
        <OrderDetailPage />
      </I18nProvider>
    );

    await waitFor(() => expect(screen.getByText('Pedido #ABC123')).toBeInTheDocument());

    expect(screen.getByRole('heading', { name: 'Detalles del pedido' })).toBeInTheDocument();
    expect(screen.getByText('Artículos del pedido')).toBeInTheDocument();
    expect(container.textContent).toContain('(unidad)');
    expect(screen.getByText('Observaciones')).toBeInTheDocument();
    expect(screen.getByText('Repetir pedido')).toBeInTheDocument();
  });

  it('mostra o aviso de login em espanhol', () => {
    vi.mocked(useAuth).mockReturnValue({ isAuthenticated: false, token: null } as never);

    render(
      <I18nProvider>
        <OrderDetailPage />
      </I18nProvider>
    );

    expect(
      screen.getByText('Necesitas iniciar sesión para ver los detalles del pedido.')
    ).toBeInTheDocument();
    expect(screen.getByText('Iniciar sesión')).toBeInTheDocument();
  });
});

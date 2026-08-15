import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { useRouter, useSearchParams, useParams } from 'next/navigation';
import { I18nProvider } from '@/components/providers/I18nProvider';
import i18n from '@/i18n/config';
import OrderSuccessPage from '@/app/order-success/[orderId]/page';

vi.mock('next/navigation', () => ({
  useRouter: vi.fn(),
  useSearchParams: vi.fn(),
  useParams: vi.fn(),
}));

const ORDER = {
  identify: 'ABC123',
  total: 60,
  status: 'em_preparo',
  date: '2026-07-01T12:00:00Z',
  type: 'delivery',
  payment_method: 'pix',
  products: [{ product_name: 'Pizza', quantity: 2, price: 30, notes: 'sem cebola' }],
};

describe('Tela de pedido confirmado em i18n', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('es');
    vi.mocked(useRouter).mockReturnValue({ push: vi.fn() } as never);
    vi.mocked(useSearchParams).mockReturnValue({ get: () => 'loja-1' } as never);
    vi.mocked(useParams).mockReturnValue({ orderId: 'ABC123' } as never);
  });

  it('mostra confirmação, status, informações e ações em espanhol', async () => {
    vi.mocked(global.fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ data: ORDER }),
    } as never);

    const { container } = render(
      <I18nProvider>
        <OrderSuccessPage />
      </I18nProvider>
    );

    await waitFor(() => expect(screen.getByText('¡Pedido confirmado!')).toBeInTheDocument());

    expect(screen.getByText('Tu pedido fue recibido con éxito')).toBeInTheDocument();
    expect(screen.getByText('Detalles del pedido')).toBeInTheDocument();
    expect(screen.getByText('En preparación')).toBeInTheDocument();
    expect(screen.getByText('Artículos')).toBeInTheDocument();
    expect(container.textContent).toContain('Cant.: 2');
    expect(container.textContent).toContain('Obs.: sem cebola');
    expect(screen.getByText('Información del pedido')).toBeInTheDocument();
    expect(screen.getByText('Próximos pasos')).toBeInTheDocument();
    expect(screen.getByText('Ver mis pedidos')).toBeInTheDocument();
    expect(screen.getByText('Hacer un nuevo pedido')).toBeInTheDocument();
  });

  it('formata a data do pedido no locale ativo', async () => {
    await i18n.changeLanguage('en');
    vi.mocked(global.fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ data: ORDER }),
    } as never);

    const { container } = render(
      <I18nProvider>
        <OrderSuccessPage />
      </I18nProvider>
    );

    await waitFor(() => expect(screen.getByText('Order confirmed!')).toBeInTheDocument());

    // en-US usa mês/dia/ano; pt-BR e es usam dia/mês/ano
    expect(container.textContent).toContain('7/1/2026');
  });

  it('mostra o estado de pedido não encontrado em espanhol', async () => {
    vi.mocked(global.fetch).mockResolvedValueOnce({ ok: false } as never);

    render(
      <I18nProvider>
        <OrderSuccessPage />
      </I18nProvider>
    );

    await waitFor(() => expect(screen.getByText('Pedido no encontrado')).toBeInTheDocument());
    expect(screen.getByText('Volver al menú')).toBeInTheDocument();
  });
});

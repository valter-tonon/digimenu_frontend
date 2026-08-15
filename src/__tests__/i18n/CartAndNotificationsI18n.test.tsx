import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { useParams, useRouter } from 'next/navigation';
import { I18nProvider } from '@/components/providers/I18nProvider';
import i18n from '@/i18n/config';
import { useCartStore } from '@/store/cart-store';
import { useNotificationStore } from '@/store/notification-store';
import { NotificationCenter } from '@/components/notifications/NotificationCenter';
import TableCartPage from '@/app/[storeId]/[tableId]/cart/page';

vi.mock('next/navigation', () => ({ useParams: vi.fn(), useRouter: vi.fn() }));

vi.mock('@/infrastructure/context/StoreStatusContext', () => ({
  useStoreStatus: () => ({ isStoreOpen: true }),
}));

vi.mock('@/store/cart-store', () => ({ useCartStore: vi.fn() }));
vi.mock('@/store/notification-store', () => ({
  useNotificationStore: vi.fn(),
  requestNotificationPermission: vi.fn(),
}));

describe('Carrinho da mesa e central de notificações em i18n', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('es');
    vi.mocked(useParams).mockReturnValue({ storeId: 'loja-1', tableId: 'mesa-1' } as never);
    vi.mocked(useRouter).mockReturnValue({ push: vi.fn() } as never);
  });

  it('mostra o carrinho vazio da mesa em espanhol', async () => {
    vi.mocked(useCartStore).mockReturnValue({
      items: [],
      totalItems: () => 0,
      totalPrice: () => 0,
      removeItem: vi.fn(),
      updateItem: vi.fn(),
      clearCart: vi.fn(),
      setContext: vi.fn(),
    } as never);

    render(
      <I18nProvider>
        <TableCartPage />
      </I18nProvider>
    );

    await waitFor(() => expect(screen.getByText('Carrito vacío')).toBeInTheDocument());
    expect(
      screen.getByText('Agrega algunos artículos a tu carrito para empezar.')
    ).toBeInTheDocument();
    expect(screen.getByText('Ver el menú')).toBeInTheDocument();
  });

  it('mostra a central de notificações em espanhol', () => {
    vi.mocked(useNotificationStore).mockReturnValue({
      notifications: [],
      unreadCount: 0,
      soundEnabled: true,
      toggleSound: vi.fn(),
      markAsRead: vi.fn(),
      markAllAsRead: vi.fn(),
      removeNotification: vi.fn(),
      clearAll: vi.fn(),
    } as never);

    render(
      <I18nProvider>
        <NotificationCenter onClose={() => {}} hasPermission />
      </I18nProvider>
    );

    expect(screen.getByText('Notificaciones')).toBeInTheDocument();
    expect(screen.getByText('Todas')).toBeInTheDocument();
    expect(screen.getByText('Todavía no hay notificaciones')).toBeInTheDocument();
    expect(screen.getByLabelText('Cerrar el centro de notificaciones')).toBeInTheDocument();
  });
});

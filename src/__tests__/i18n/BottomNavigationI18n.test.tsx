import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { I18nProvider } from '@/components/providers/I18nProvider';
import i18n from '@/i18n/config';
import { BottomNavigation } from '@/components/layout/BottomNavigation';

vi.mock('next/router', () => ({
  useRouter: () => ({ asPath: '/loja-1', push: vi.fn() }),
}));

describe('BottomNavigation em i18n', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('es');
  });

  it('mostra os rótulos de navegação em espanhol', () => {
    render(
      <I18nProvider>
        <BottomNavigation storeId="loja-1" />
      </I18nProvider>
    );

    expect(screen.getByText('Inicio')).toBeInTheDocument();
    expect(screen.getByText('Pedidos')).toBeInTheDocument();
    expect(screen.getByText('Promociones')).toBeInTheDocument();
    expect(screen.getByText('Carrito')).toBeInTheDocument();
    expect(screen.getByText('Perfil')).toBeInTheDocument();
  });
});

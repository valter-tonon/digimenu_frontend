import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { I18nProvider } from '@/components/providers/I18nProvider';
import i18n from '@/i18n/config';
import { CookieConsentBanner } from '@/components/ui/CookieConsentBanner';

vi.mock('@/hooks/useUserTracking', () => ({
  useUserTracking: () => ({
    isOptedOut: false,
    initializeTracking: vi.fn(),
    optOut: vi.fn(),
  }),
}));

describe('CookieConsentBanner em i18n', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('es');
    vi.spyOn(window.localStorage, 'getItem').mockReturnValue(null);
  });

  it('mostra o aviso, as ações e os detalhes em espanhol', () => {
    const { container } = render(
      <I18nProvider>
        <CookieConsentBanner />
      </I18nProvider>
    );

    expect(screen.getByText('Cookies y privacidad')).toBeInTheDocument();
    expect(screen.getByText(/Usamos cookies para mejorar tu experiencia/)).toBeInTheDocument();
    expect(screen.getByText('Aceptar cookies')).toBeInTheDocument();
    expect(screen.getByText('Rechazar')).toBeInTheDocument();
    expect(screen.getByLabelText('Cerrar el aviso')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Más detalles'));

    expect(screen.getByText('Cómo usamos tus datos:')).toBeInTheDocument();
    expect(container.textContent).toContain('Identificación:');
    expect(screen.getByText('Menos detalles')).toBeInTheDocument();
  });
});

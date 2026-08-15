import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import i18n from '@/i18n/config';
import { GlobalErrorBoundary } from '@/components/error-boundaries/GlobalErrorBoundary';
import { ProviderErrorBoundary } from '@/components/error-boundaries/ProviderErrorBoundary';

vi.mock('@/services/errorReporting', () => ({
  ErrorReportingService: class {
    reportError() {}
  },
}));

function Boom(): never {
  throw new Error('boom');
}

/**
 * Os boundaries são class components montados FORA do I18nProvider (o
 * GlobalErrorBoundary envolve o AppProviders no layout), então usam a
 * instância do i18n diretamente — sem provider no teste, de propósito.
 */
describe('Error boundaries em i18n', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('es');
    vi.spyOn(console, 'group').mockImplementation(() => {});
    vi.spyOn(console, 'groupEnd').mockImplementation(() => {});
  });

  afterEach(async () => {
    await i18n.changeLanguage('pt-BR');
  });

  it('GlobalErrorBoundary mostra a tela de falha em espanhol', () => {
    render(
      <GlobalErrorBoundary>
        <Boom />
      </GlobalErrorBoundary>
    );

    expect(screen.getByText('¡Ups! Algo salió mal')).toBeInTheDocument();
    expect(
      screen.getByText('Ocurrió un error inesperado en la aplicación. Nuestro equipo fue notificado automáticamente.')
    ).toBeInTheDocument();
    expect(screen.getByText('Recargar la página')).toBeInTheDocument();
    expect(screen.getByText('Ir al inicio')).toBeInTheDocument();
    expect(screen.getByText('Reportar el problema')).toBeInTheDocument();
  });

  it('ProviderErrorBoundary mostra o erro do provider em espanhol', () => {
    const { container } = render(
      <ProviderErrorBoundary providerName="CartProvider" enableAutoRetry={false}>
        <Boom />
      </ProviderErrorBoundary>
    );

    expect(screen.getByText('Algo salió mal')).toBeInTheDocument();
    expect(container.textContent).toContain('Ocurrió un error en CartProvider.');
    expect(screen.getByText('Intentar de nuevo')).toBeInTheDocument();
    expect(screen.getByText('Recargar la página')).toBeInTheDocument();
    expect(screen.getByText('0/3 intentos')).toBeInTheDocument();
  });
});

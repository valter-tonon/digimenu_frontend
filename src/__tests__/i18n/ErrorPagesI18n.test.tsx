import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { I18nProvider } from '@/components/providers/I18nProvider';
import i18n from '@/i18n/config';
import ErrorPage from '@/app/error';
import NotFound from '@/app/not-found';
import NotFoundRoute from '@/app/not-found/page';
import RestaurantNotFound from '@/app/404-restaurant/page';
import TableNotFound from '@/app/404-table/page';
import SessionExpired from '@/app/404-session/page';
import InvalidLink from '@/app/404-invalid/page';

const renderPage = (ui: React.ReactElement) => render(<I18nProvider>{ui}</I18nProvider>);

describe('Páginas de erro e 404 em i18n', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('es');
  });

  it('error.tsx mostra o erro inesperado em espanhol', () => {
    renderPage(<ErrorPage error={new Error('boom')} reset={() => {}} />);

    expect(screen.getByText('Error inesperado')).toBeInTheDocument();
    expect(screen.getByText('Ocurrió un error al procesar tu solicitud.')).toBeInTheDocument();
    expect(screen.getByText('Volver al inicio')).toBeInTheDocument();
    expect(screen.getByText('Intentar de nuevo')).toBeInTheDocument();
  });

  it('not-found mostra a página não encontrada em espanhol', () => {
    renderPage(<NotFound />);

    expect(screen.getByText('Página no encontrada')).toBeInTheDocument();
    expect(screen.getByText('Volver a la página de inicio')).toBeInTheDocument();
  });

  it('a rota /not-found usa as mesmas traduções', () => {
    renderPage(<NotFoundRoute />);

    expect(screen.getByText('Página no encontrada')).toBeInTheDocument();
  });

  it('404-restaurant mostra causas e ações em espanhol', () => {
    const { container } = renderPage(<RestaurantNotFound />);

    expect(screen.getByText('Restaurante no encontrado')).toBeInTheDocument();
    expect(screen.getByText('Posibles causas:')).toBeInTheDocument();
    expect(screen.getByText('Intentar de nuevo')).toBeInTheDocument();
    expect(screen.getByText('Ir a la página de inicio')).toBeInTheDocument();
    expect(container.textContent).toContain('Todos los derechos reservados');
  });

  it('404-table mostra orientações em espanhol', () => {
    renderPage(<TableNotFound />);

    expect(screen.getByText('Mesa no encontrada')).toBeInTheDocument();
    expect(screen.getByText('Qué hacer:')).toBeInTheDocument();
    expect(screen.getByText('Escanear el código QR de nuevo')).toBeInTheDocument();
  });

  it('404-session mostra a sessão expirada em espanhol', () => {
    const { container } = renderPage(<SessionExpired />);

    expect(screen.getByText('Sesión expirada')).toBeInTheDocument();
    expect(screen.getByText('¿Por qué ocurre esto?')).toBeInTheDocument();
    expect(screen.getByText('Recargar la página')).toBeInTheDocument();
    expect(container.textContent).toContain('Consejo:');
  });

  it('404-invalid mostra o link inválido em espanhol', () => {
    renderPage(<InvalidLink />);

    expect(screen.getByText('Enlace inválido')).toBeInTheDocument();
    expect(screen.getByText('Cómo resolverlo:')).toBeInTheDocument();
    expect(screen.getByText('Formatos de URL válidos:')).toBeInTheDocument();
  });
});

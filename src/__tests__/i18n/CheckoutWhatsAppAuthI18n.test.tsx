import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { I18nProvider } from '@/components/providers/I18nProvider';
import i18n from '@/i18n/config';
import { whatsappAuthService } from '@/services/whatsappAuth';
import { CheckoutWhatsAppAuth } from '@/components/checkout/CheckoutWhatsAppAuth';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));

vi.mock('@/services/whatsappAuth', () => ({
  whatsappAuthService: {
    checkUserExists: vi.fn(),
    requestAuthenticationCode: vi.fn(),
    validateAuthenticationCode: vi.fn(),
    getCurrentJWT: vi.fn(),
  },
}));

describe('CheckoutWhatsAppAuth em i18n', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('es');
  });

  it('mostra o passo do telefone em espanhol', () => {
    render(
      <I18nProvider>
        <CheckoutWhatsAppAuth storeId="loja-1" />
      </I18nProvider>
    );

    expect(screen.getByText('Autentícate')).toBeInTheDocument();
    expect(
      screen.getByText('Ingresa tu número de teléfono para recibir un código de acceso')
    ).toBeInTheDocument();
    expect(screen.getByText('Número de teléfono')).toBeInTheDocument();
    expect(screen.getByText('Enviar el código')).toBeInTheDocument();
    expect(screen.getByText(/Tu número está protegido/)).toBeInTheDocument();
  });

  it('valida o telefone vazio em espanhol', async () => {
    render(
      <I18nProvider>
        <CheckoutWhatsAppAuth storeId="loja-1" />
      </I18nProvider>
    );

    const input = screen.getByPlaceholderText('(XX) XXXXX-XXXX');
    fireEvent.change(input, { target: { value: '   ' } });
    fireEvent.keyPress(input, { key: 'Enter', code: 'Enter', charCode: 13 });

    await waitFor(() =>
      expect(screen.getByText('Por favor, ingresa tu número de teléfono')).toBeInTheDocument()
    );
  });

  it('mostra o passo do código em espanhol', async () => {
    vi.mocked(whatsappAuthService.checkUserExists).mockResolvedValue({
      success: true,
      exists: true,
    } as never);
    vi.mocked(whatsappAuthService.requestAuthenticationCode).mockResolvedValue({
      success: true,
    } as never);

    render(
      <I18nProvider>
        <CheckoutWhatsAppAuth storeId="loja-1" />
      </I18nProvider>
    );

    fireEvent.change(screen.getByPlaceholderText('(XX) XXXXX-XXXX'), {
      target: { value: '11999999999' },
    });
    fireEvent.click(screen.getByText('Enviar el código'));

    await waitFor(() => expect(screen.getByText('Escribe el código')).toBeInTheDocument());

    expect(screen.getByText('Ingresa el código de 6 dígitos enviado a')).toBeInTheDocument();
    expect(screen.getByText('Usar otro número')).toBeInTheDocument();
    expect(screen.getByText('¿No recibiste el código? Enviar de nuevo')).toBeInTheDocument();
    expect(screen.getByLabelText('Dígito 1 del código')).toBeInTheDocument();
  });
});

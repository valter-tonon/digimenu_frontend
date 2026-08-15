import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { I18nProvider } from '@/components/providers/I18nProvider';
import i18n from '@/i18n/config';
import { whatsappAuthService } from '@/services/whatsappAuth';
import { findCustomerByPhone, getCustomerProfile } from '@/services/customerService';
import { UserProfile } from '@/components/profile/UserProfile';

vi.mock('@/services/whatsappAuth', () => ({
  whatsappAuthService: { getStoredAuth: vi.fn(), getCurrentJWT: vi.fn() },
}));

vi.mock('@/services/customerService', () => ({
  findCustomerByPhone: vi.fn(),
  getCustomerProfile: vi.fn(),
  updateCustomerProfile: vi.fn(),
}));

const CUSTOMER = {
  id: 1,
  name: 'Ana',
  email: 'ana@example.com',
  phone: '11999999999',
  mobile_phone: '11988888888',
  preferences: {
    dietary_restrictions: ['Vegetariano'],
    allergies: ['Amendoim'],
    preferred_payment_method: 'credit_card',
  },
};

describe('UserProfile em i18n', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('es');
    vi.mocked(whatsappAuthService.getStoredAuth).mockReturnValue({
      user: { phone: '11999999999', tenant_id: 'loja-1' },
    } as never);
    vi.mocked(whatsappAuthService.getCurrentJWT).mockReturnValue('tok' as never);
    vi.mocked(findCustomerByPhone).mockResolvedValue({ success: true, data: CUSTOMER } as never);
    vi.mocked(getCustomerProfile).mockResolvedValue({ success: true, data: CUSTOMER } as never);
  });

  it('mostra os dados e as preferências em espanhol', async () => {
    render(
      <I18nProvider>
        <UserProfile />
      </I18nProvider>
    );

    await waitFor(() =>
      expect(screen.getByText('Información personal')).toBeInTheDocument()
    );

    expect(screen.getByText('Editar')).toBeInTheDocument();
    expect(screen.getByText('Información de contacto')).toBeInTheDocument();
    expect(screen.getByText('Preferencias')).toBeInTheDocument();
    expect(screen.getByText('Restricciones alimentarias')).toBeInTheDocument();
    expect(screen.getByText('Alergias')).toBeInTheDocument();
    expect(screen.getByText('Método de pago preferido')).toBeInTheDocument();
    expect(screen.getByText('Tarjeta de crédito')).toBeInTheDocument();
  });

  it('mostra as ações de edição em espanhol', async () => {
    render(
      <I18nProvider>
        <UserProfile />
      </I18nProvider>
    );

    await waitFor(() => expect(screen.getByText('Editar')).toBeInTheDocument());
    fireEvent.click(screen.getByText('Editar'));

    expect(screen.getByText('Cancelar')).toBeInTheDocument();
    expect(screen.getByText('Guardar')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Tu nombre completo')).toBeInTheDocument();
  });

  it('mostra o aviso de não autenticado em espanhol', async () => {
    vi.mocked(whatsappAuthService.getStoredAuth).mockReturnValue(null as never);

    render(
      <I18nProvider>
        <UserProfile />
      </I18nProvider>
    );

    await waitFor(() =>
      expect(
        screen.getByText('Necesitas iniciar sesión para ver tu perfil.')
      ).toBeInTheDocument()
    );
  });
});

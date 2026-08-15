import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { I18nProvider } from '@/components/providers/I18nProvider';
import i18n from '@/i18n/config';
import { whatsappAuthService } from '@/services/whatsappAuth';
import { findCustomerByPhone, getCustomerAddresses } from '@/services/customerService';
import { AddressManager } from '@/components/profile/AddressManager';

vi.mock('@/services/whatsappAuth', () => ({
  whatsappAuthService: { getStoredAuth: vi.fn(), getCurrentJWT: vi.fn() },
}));

vi.mock('@/services/customerService', () => ({
  getCustomerAddresses: vi.fn(),
  addCustomerAddress: vi.fn(),
  updateCustomerAddress: vi.fn(),
  deleteCustomerAddress: vi.fn(),
  setDefaultAddress: vi.fn(),
  validateAddressByCep: vi.fn(),
  findCustomerByPhone: vi.fn(),
}));

describe('AddressManager em i18n', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('es');
    vi.mocked(whatsappAuthService.getStoredAuth).mockReturnValue({
      user: { phone: '11999999999', tenant_id: 'loja-1' },
    } as never);
    vi.mocked(whatsappAuthService.getCurrentJWT).mockReturnValue('tok' as never);
    vi.mocked(findCustomerByPhone).mockResolvedValue({
      success: true,
      data: { id: 1, name: 'Ana' },
    } as never);
  });

  it('mostra o estado vazio e o cabeçalho em espanhol', async () => {
    vi.mocked(getCustomerAddresses).mockResolvedValue({ success: true, data: [] } as never);

    render(
      <I18nProvider>
        <AddressManager />
      </I18nProvider>
    );

    await waitFor(() =>
      expect(screen.getByText('Gestionar direcciones')).toBeInTheDocument()
    );

    expect(screen.getByText('No hay direcciones registradas')).toBeInTheDocument();
    expect(
      screen.getByText('Agrega tu primera dirección para facilitar los pedidos')
    ).toBeInTheDocument();
    expect(screen.getAllByText('Agregar dirección').length).toBeGreaterThan(0);
  });

  it('mostra o formulário de novo endereço em espanhol', async () => {
    vi.mocked(getCustomerAddresses).mockResolvedValue({ success: true, data: [] } as never);

    render(
      <I18nProvider>
        <AddressManager />
      </I18nProvider>
    );

    await waitFor(() =>
      expect(screen.getByText('Gestionar direcciones')).toBeInTheDocument()
    );

    fireEvent.click(screen.getAllByText('Agregar dirección')[0]);

    expect(screen.getByText('Agregar una nueva dirección')).toBeInTheDocument();
    expect(screen.getByText('Nombre de la dirección *')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Ej.: Casa, Trabajo, Gimnasio')).toBeInTheDocument();
    expect(screen.getByText('Calle *')).toBeInTheDocument();
    expect(screen.getByText('Instrucciones de entrega')).toBeInTheDocument();
    expect(screen.getByText('Definir como dirección predeterminada')).toBeInTheDocument();
    expect(screen.getByText('Guardar la dirección')).toBeInTheDocument();
  });
});

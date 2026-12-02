import { describe, it, expect, vi, beforeEach } from 'vitest';

// O backend passou a exigir o token do login por WhatsApp (Sanctum) nas
// rotas de endereço e em find-by-phone; sem o header, o checkout de delivery
// e o perfil quebram com 401.
const axiosMock = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  delete: vi.fn(),
}));
vi.mock('axios', () => ({ default: axiosMock }));

const authMock = vi.hoisted(() => ({ getCurrentJWT: vi.fn() }));
vi.mock('@/services/whatsappAuth', () => ({ whatsappAuthService: authMock }));

import {
  findCustomerByPhone,
  getCustomerAddresses,
  addCustomerAddress,
  updateCustomerAddress,
  deleteCustomerAddress,
  setDefaultAddress,
  getDefaultAddress,
} from '@/services/customerService';

const TOKEN = '12|sanctumTokenDeTeste';
const ok = { data: { success: true, data: [] } };

function lastConfig(fn: ReturnType<typeof vi.fn>) {
  const call = fn.mock.calls.at(-1)!;
  // get/delete: (url, config); post/put: (url, data, config)
  return call[call.length - 1] ?? {};
}

describe('customerService envia o token do cliente', () => {
  beforeEach(() => {
    Object.values(axiosMock).forEach((fn) => fn.mockReset().mockResolvedValue(ok));
    authMock.getCurrentJWT.mockReturnValue(TOKEN);
  });

  it('find-by-phone', async () => {
    await findCustomerByPhone('11988887777', 'uuid-loja');
    const config = lastConfig(axiosMock.get);
    expect(config.headers?.Authorization).toBe(`Bearer ${TOKEN}`);
    expect(config.params).toEqual({ phone: '11988887777', tenant_id: 'uuid-loja' });
  });

  it('listar, criar, editar, apagar e definir endereço padrão', async () => {
    await getCustomerAddresses(7);
    expect(lastConfig(axiosMock.get).headers?.Authorization).toBe(`Bearer ${TOKEN}`);

    await getDefaultAddress(7);
    expect(lastConfig(axiosMock.get).headers?.Authorization).toBe(`Bearer ${TOKEN}`);

    await addCustomerAddress(7, { street: 'Rua A' } as never);
    expect(lastConfig(axiosMock.post).headers?.Authorization).toBe(`Bearer ${TOKEN}`);

    await updateCustomerAddress(7, 3, { street: 'Rua B' } as never);
    expect(lastConfig(axiosMock.put).headers?.Authorization).toBe(`Bearer ${TOKEN}`);

    await setDefaultAddress(7, 3);
    expect(lastConfig(axiosMock.post).headers?.Authorization).toBe(`Bearer ${TOKEN}`);

    await deleteCustomerAddress(7, 3);
    expect(lastConfig(axiosMock.delete).headers?.Authorization).toBe(`Bearer ${TOKEN}`);
  });

  it('sem login não inventa header', async () => {
    authMock.getCurrentJWT.mockReturnValue(null);
    await getCustomerAddresses(7);
    expect(lastConfig(axiosMock.get).headers?.Authorization).toBeUndefined();
  });
});

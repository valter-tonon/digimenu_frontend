/**
 * Login por WhatsApp apenas por código de 6 dígitos (link mágico removido).
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import axios from 'axios';
import { whatsappAuthService } from '@/services/whatsappAuth';

vi.mock('axios');
const mockedAxios = vi.mocked(axios);

const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};

describe('whatsappAuthService (somente código)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('localStorage', localStorageMock);
    localStorageMock.getItem.mockReturnValue(null);
    vi.useFakeTimers();
  });

  afterEach(() => {
    whatsappAuthService.clearAuth();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('não expõe mais os métodos do link mágico', () => {
    const service = whatsappAuthService as any;
    for (const name of ['request' + 'MagicLink', 'verify' + 'Token']) {
      expect(service[name]).toBeUndefined();
    }
  });

  it('requestAuthenticationCode chama /auth/whatsapp-magic/request-code', async () => {
    mockedAxios.post.mockResolvedValueOnce({ data: { success: true, message: 'ok' } });

    const result = await whatsappAuthService.requestAuthenticationCode('5511999999999', 'store1');

    expect(result.success).toBe(true);
    expect(mockedAxios.post).toHaveBeenCalledWith(
      'http://localhost/api/v1/auth/whatsapp-magic/request-code',
      { phone: '5511999999999', store_id: 'store1' }
    );
  });

  it('validateAuthenticationCode chama /auth/whatsapp-magic/validate-code', async () => {
    mockedAxios.post.mockResolvedValueOnce({
      data: {
        success: true,
        token: 'sanctum-token',
        user: { id: 1, uuid: 'u', name: 'Ana', phone: '5511999999999', tenant_id: 't' },
      },
    });

    const result = await whatsappAuthService.validateAuthenticationCode('5511999999999', '123456', 'store1');

    expect(result.success).toBe(true);
    expect(result.token).toBe('sanctum-token');
    expect(mockedAxios.post).toHaveBeenCalledWith(
      'http://localhost/api/v1/auth/whatsapp-magic/validate-code',
      { phone: '5511999999999', code: '123456', store_id: 'store1' }
    );
  });
});

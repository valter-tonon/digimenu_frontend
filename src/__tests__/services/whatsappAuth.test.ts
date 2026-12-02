/**
 * Testes para o serviço de autenticação WhatsApp
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import axios from 'axios';
import { whatsappAuthService } from '@/services/whatsappAuth';

// Mock do axios
vi.mock('axios');
const mockedAxios = vi.mocked(axios);

// Mock do localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};

describe('WhatsAppAuthService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // O serviço usa o `localStorage` global; o setup da suíte o substitui,
    // então o mock local precisa ser instalado via stubGlobal.
    vi.stubGlobal('localStorage', localStorageMock);
    localStorageMock.getItem.mockReturnValue(null);
    // Retry usa setTimeout (1s, 2s) e storeJWT agenda auto-refresh
    vi.useFakeTimers();
  });

  afterEach(() => {
    whatsappAuthService.clearAuth(); // cancela timer de auto-refresh
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  describe('validateStoredJWT', () => {
    it('deve validar JWT armazenado válido', async () => {
      const mockStoredAuth = {
        jwt: 'valid-jwt',
        user: { id: 1, name: 'João' },
        expiresAt: new Date(Date.now() + 60 * 60 * 1000) // 1 hora no futuro
      };

      localStorageMock.getItem.mockReturnValue(JSON.stringify(mockStoredAuth));

      const result = await whatsappAuthService.validateStoredJWT();

      // Fora da janela de refresh (30 min) o token é aceito pela expiração
      // armazenada, sem chamada ao backend
      expect(result).toBe(true);
      expect(mockedAxios.post).not.toHaveBeenCalled();
    });

    it('deve retornar false para JWT expirado', async () => {
      const mockStoredAuth = {
        jwt: 'expired-jwt',
        user: { id: 1, name: 'João' },
        expiresAt: new Date(Date.now() - 60 * 60 * 1000) // 1 hora no passado
      };

      localStorageMock.getItem.mockReturnValue(JSON.stringify(mockStoredAuth));

      const result = await whatsappAuthService.validateStoredJWT();

      expect(result).toBe(false);
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('whatsapp_auth_jwt');
    });
  });

  describe('clearAuth', () => {
    it('deve limpar autenticação armazenada', () => {
      whatsappAuthService.clearAuth();

      expect(localStorageMock.removeItem).toHaveBeenCalledWith('whatsapp_auth_jwt');
    });
  });

  describe('isAuthenticated', () => {
    it('deve retornar true para auth válida', () => {
      const mockStoredAuth = {
        jwt: 'valid-jwt',
        user: { id: 1, name: 'João' },
        expiresAt: new Date(Date.now() + 60 * 60 * 1000) // 1 hora no futuro
      };

      localStorageMock.getItem.mockReturnValue(JSON.stringify(mockStoredAuth));

      const result = whatsappAuthService.isAuthenticated();

      expect(result).toBe(true);
    });

    it('deve retornar false para auth expirada', () => {
      const mockStoredAuth = {
        jwt: 'expired-jwt',
        user: { id: 1, name: 'João' },
        expiresAt: new Date(Date.now() - 60 * 60 * 1000) // 1 hora no passado
      };

      localStorageMock.getItem.mockReturnValue(JSON.stringify(mockStoredAuth));

      const result = whatsappAuthService.isAuthenticated();

      expect(result).toBe(false);
    });

    it('deve retornar false quando não há auth armazenada', () => {
      localStorageMock.getItem.mockReturnValue(null);

      const result = whatsappAuthService.isAuthenticated();

      expect(result).toBe(false);
    });
  });
});
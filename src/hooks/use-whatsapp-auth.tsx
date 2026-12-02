'use client';

import { useState, useCallback, useEffect } from 'react';
import { whatsappAuthService, User } from '@/services/whatsappAuth';
import { useAuth } from './use-auth';

interface WhatsAppAuthState {
  isLoading: boolean;
  isSuccess: boolean;
  error: string | null;
  expiresAt: Date | null;
  isAuthenticated: boolean;
  user: User | null;
}

interface UseWhatsAppAuthReturn {
  state: WhatsAppAuthState;
  requestCode: (phone: string, tenantId: string) => Promise<void>;
  validateCode: (phone: string, code: string, tenantId: string) => Promise<void>;
  validateStoredAuth: () => Promise<boolean>;
  logout: () => void;
  reset: () => void;
}

export function useWhatsAppAuth(): UseWhatsAppAuthReturn {
  const { login } = useAuth();
  const [state, setState] = useState<WhatsAppAuthState>({
    isLoading: false,
    isSuccess: false,
    error: null,
    expiresAt: null,
    isAuthenticated: false,
    user: null,
  });

  // Verifica autenticação armazenada ao inicializar
  useEffect(() => {
    const checkStoredAuth = async () => {
      const isValid = await whatsappAuthService.validateStoredJWT();
      if (isValid) {
        const user = whatsappAuthService.getAuthenticatedUser();
        const jwt = whatsappAuthService.getCurrentJWT();
        
        setState(prev => ({
          ...prev,
          isAuthenticated: true,
          user,
        }));

        // Integra com o sistema de auth existente
        if (jwt) {
          login(jwt);
        }
      }
    };

    checkStoredAuth();
  }, [login]);

  const requestCode = useCallback(async (phone: string, tenantId: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null, isSuccess: false }));

    try {
      const response = await whatsappAuthService.requestAuthenticationCode(phone, tenantId);

      if (response.success) {
        setState(prev => ({
          ...prev,
          isLoading: false,
          isSuccess: true,
          expiresAt: response.expiresAt || null,
        }));
      } else {
        setState(prev => ({
          ...prev,
          isLoading: false,
          error: response.message,
        }));
      }
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Erro ao solicitar código',
      }));
    }
  }, []);

  const validateCode = useCallback(async (phone: string, code: string, tenantId: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      // O serviço guarda o token (cookie + localStorage) quando o código é válido
      const response = await whatsappAuthService.validateAuthenticationCode(phone, code, tenantId);

      if (response.success && response.token && response.user) {
        setState(prev => ({
          ...prev,
          isLoading: false,
          isSuccess: true,
          isAuthenticated: true,
          user: response.user || null,
        }));

        // Integra com o sistema de auth existente
        login(response.token);
      } else {
        setState(prev => ({
          ...prev,
          isLoading: false,
          error: response.error || response.message || 'Código inválido',
        }));
      }
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Erro ao validar código',
      }));
    }
  }, [login]);

  const validateStoredAuth = useCallback(async (): Promise<boolean> => {
    try {
      const isValid = await whatsappAuthService.validateStoredJWT();
      
      if (isValid) {
        const user = whatsappAuthService.getAuthenticatedUser();
        setState(prev => ({
          ...prev,
          isAuthenticated: true,
          user,
        }));
      } else {
        setState(prev => ({
          ...prev,
          isAuthenticated: false,
          user: null,
        }));
      }

      return isValid;
    } catch (error) {
      setState(prev => ({
        ...prev,
        isAuthenticated: false,
        user: null,
      }));
      return false;
    }
  }, []);

  const logout = useCallback(() => {
    whatsappAuthService.clearAuth();
    setState(prev => ({
      ...prev,
      isAuthenticated: false,
      user: null,
      isSuccess: false,
    }));
  }, []);

  const reset = useCallback(() => {
    setState(prev => ({
      ...prev,
      isLoading: false,
      isSuccess: false,
      error: null,
      expiresAt: null,
    }));
  }, []);

  return {
    state,
    requestCode,
    validateCode,
    validateStoredAuth,
    logout,
    reset,
  };
}
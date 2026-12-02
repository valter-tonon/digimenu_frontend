import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';

let search = '';
vi.mock('next/navigation', () => ({
  useParams: () => ({ storeId: 'pizzaria' }),
  useSearchParams: () => new URLSearchParams(search),
}));

import Page from '@/app/[storeId]/auth/verify/page';

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, String(v)),
    removeItem: (k: string) => void data.delete(k),
    clear: () => data.clear(),
  };
}

describe('/[storeId]/auth/verify (link do cardápio)', () => {
  const fetchMock = vi.fn();
  const replace = vi.fn();
  const original = window.location;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('localStorage', memoryStorage());
    vi.stubGlobal('sessionStorage', memoryStorage());
    vi.stubGlobal('fetch', fetchMock);
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { ...original, replace },
    });
  });

  afterEach(() => {
    Object.defineProperty(window, 'location', { configurable: true, value: original });
    vi.unstubAllGlobals();
  });

  it('token válido chama verify-link, guarda o token e redireciona', async () => {
    search = 'token=abc123';
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        data: { token: 'sanctum-1', customer_name: 'Ana', customer_id: '7', restaurant_name: 'Pizzaria', within_24h_window: true },
      }),
    });

    render(<Page />);

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/pizzaria'));
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/menu-auth/verify-link',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ token: 'abc123' }) })
    );
    expect(localStorage.getItem('auth_token')).toBe('sanctum-1');
    expect(sessionStorage.getItem('menu_auth_token')).toBe('sanctum-1');
  });

  it('token inválido mostra o erro', async () => {
    search = 'token=ruim';
    fetchMock.mockResolvedValue({
      ok: false,
      json: async () => ({ success: false, message: 'Token inválido' }),
    });

    render(<Page />);

    expect(await screen.findByText(/este link expirou/i)).toBeTruthy();
    expect(screen.getByRole('link', { name: /ir para o cardápio/i }).getAttribute('href')).toBe('/pizzaria');
    expect(replace).not.toHaveBeenCalled();
  });

  it('sem token mostra o erro sem chamar a API', async () => {
    search = '';
    render(<Page />);

    expect(await screen.findByText(/este link expirou/i)).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

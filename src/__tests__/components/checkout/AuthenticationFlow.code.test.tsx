/**
 * O checkout autentica por código de 6 dígitos (request-code), nunca pelo link mágico.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import axios from 'axios';
import { AuthenticationFlow } from '@/components/checkout/AuthenticationFlow';

// axios.create() é usado por services/api.ts (importado via use-auth)
vi.mock('axios', () => {
  const instance = {
    interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  };
  return { default: { create: vi.fn(() => instance), post: vi.fn(), get: vi.fn() } };
});
const mockedAxios = axios as unknown as { post: ReturnType<typeof vi.fn> };

vi.mock('react-hot-toast', () => ({
  toast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn(), info: vi.fn() }),
}));

describe('AuthenticationFlow - login por código', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedAxios.post.mockResolvedValue({ data: { success: true, message: 'ok' } });
  });

  it('ao enviar o telefone chama request-code e mostra a entrada do código', async () => {
    render(
      <AuthenticationFlow
        storeId="store1"
        onAuthenticationComplete={vi.fn()}
        onSkipAuthentication={vi.fn()}
        initialStep={'phone_input' as any}
      />
    );

    fireEvent.change(screen.getByPlaceholderText('(11) 99999-9999'), {
      target: { value: '11999999999' },
    });
    fireEvent.click(screen.getByRole('button', { name: /enviar código/i }));

    await waitFor(() => expect(mockedAxios.post).toHaveBeenCalled());

    const urls = mockedAxios.post.mock.calls.map((c: any[]) => String(c[0]));
    expect(urls.some((u: string) => u.endsWith('/auth/whatsapp-magic/request-code'))).toBe(true);
    expect(urls.some((u: string) => /auth\/whatsapp\/request/.test(u))).toBe(false);

    expect(await screen.findByText(/digite o código/i)).toBeTruthy();
  });
});

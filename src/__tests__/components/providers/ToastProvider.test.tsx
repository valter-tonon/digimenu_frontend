/**
 * Unit Tests for ToastProvider
 * O ToastProvider atual é apenas um wrapper do <Toaster /> do react-hot-toast
 * com as opções padrão do app (não expõe mais um contexto useToast próprio).
 */

import React from 'react';
import { render, screen, act } from '@testing-library/react';
import toast from 'react-hot-toast';
import { ToastProvider } from '@/components/providers/ToastProvider';
import '@testing-library/jest-dom';
import { vi, afterEach, describe, it, expect } from 'vitest';

describe('ToastProvider', () => {
  afterEach(() => {
    act(() => {
      toast.remove();
    });
    vi.useRealTimers();
  });

  it('should render without crashing', () => {
    expect(() => render(<ToastProvider />)).not.toThrow();
  });

  it('should display toasts triggered via react-hot-toast', async () => {
    render(<ToastProvider />);

    act(() => {
      toast.success('Pedido enviado');
      toast.error('Falha no pagamento');
    });

    expect(await screen.findByText('Pedido enviado')).toBeInTheDocument();
    expect(await screen.findByText('Falha no pagamento')).toBeInTheDocument();
  });

  it('should apply the success style configured in the provider', async () => {
    render(<ToastProvider />);

    act(() => {
      toast.success('Sucesso');
    });

    const message = await screen.findByText('Sucesso');
    const toastEl = message.closest('[role="status"]')?.parentElement as HTMLElement;
    expect(toastEl).toHaveStyle({ background: '#10b981' });
  });

  it('should apply the error style configured in the provider', async () => {
    render(<ToastProvider />);

    act(() => {
      toast.error('Erro');
    });

    const message = await screen.findByText('Erro');
    const toastEl = message.closest('[role="status"]')?.parentElement as HTMLElement;
    expect(toastEl).toHaveStyle({ background: '#ef4444' });
  });

  it('should dismiss success toasts after the configured 3s duration', async () => {
    vi.useFakeTimers();
    render(<ToastProvider />);

    act(() => {
      toast.success('Some em 3s');
    });
    expect(screen.getByText('Some em 3s')).toBeInTheDocument();

    // 3000ms de duração; depois o toast é removido 1000ms após o dismiss
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2900);
    });
    expect(screen.getByText('Some em 3s')).toBeInTheDocument();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(200);
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1100);
    });
    expect(screen.queryByText('Some em 3s')).not.toBeInTheDocument();
  });
});

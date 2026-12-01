import React from 'react';
import { render, screen, waitFor, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { StoreStatusProvider, useStoreStatus } from '@/infrastructure/context/StoreStatusContext';

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Mock console methods
const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
let consoleWarnSpy: any;

// Test component that uses the store status context
const TestComponent = () => {
  const {
    store,
    isOpen,
    deliveryZones,
    minimumOrder,
    deliveryFee,
    estimatedDeliveryTime,
    loading,
    error,
    refreshStoreStatus,
    isOffline,
    lastUpdated,
    retryCount,
    maxRetries
  } = useStoreStatus();

  return (
    <div>
      <span data-testid="store-id">{store?.id || 'No Store'}</span>
      <span data-testid="store-name">{store?.name || 'No Name'}</span>
      <span data-testid="is-open">{isOpen ? 'Open' : 'Closed'}</span>
      <span data-testid="delivery-zones">{deliveryZones.length}</span>
      <span data-testid="minimum-order">{minimumOrder}</span>
      <span data-testid="delivery-fee">{deliveryFee}</span>
      <span data-testid="estimated-time">{estimatedDeliveryTime}</span>
      <span data-testid="loading">{loading ? 'Loading' : 'Not Loading'}</span>
      <span data-testid="error">{error || 'No Error'}</span>
      <span data-testid="is-offline">{isOffline ? 'Offline' : 'Online'}</span>
      <span data-testid="last-updated">{lastUpdated ? lastUpdated.toISOString() : 'Never'}</span>
      <span data-testid="retry-count">{retryCount}</span>
      <span data-testid="max-retries">{maxRetries}</span>
      <button data-testid="refresh" onClick={refreshStoreStatus}>
        Refresh
      </button>
    </div>
  );
};

describe('StoreStatusProvider', () => {
  beforeEach(() => {
    mockFetch.mockClear();
    consoleSpy.mockClear();
    vi.clearAllTimers();
    vi.useFakeTimers();
    
    // Mock navigator.onLine
    Object.defineProperty(navigator, 'onLine', {
      writable: true,
      value: true,
    });

    // Restore and recreate console.warn spy for this test suite
    if (consoleWarnSpy) {
      consoleWarnSpy.mockRestore();
    }
    consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  describe('Default Values', () => {
    it('should provide default values when used without provider', () => {
      render(<TestComponent />);

      expect(screen.getByTestId('store-id')).toHaveTextContent('No Store');
      expect(screen.getByTestId('is-open')).toHaveTextContent('Open');
      expect(screen.getByTestId('loading')).toHaveTextContent('Not Loading');
      expect(screen.getByTestId('error')).toHaveTextContent('No Error');
      expect(screen.getByTestId('is-offline')).toHaveTextContent('Online');
      expect(screen.getByTestId('last-updated')).toHaveTextContent('Never');
      expect(screen.getByTestId('retry-count')).toHaveTextContent('0');
      expect(screen.getByTestId('max-retries')).toHaveTextContent('3');
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        'useStoreStatus must be used within a StoreStatusProvider. Using default values.'
      );
    });

    it('should use fallback values when no storeId provided', () => {
      render(
        <StoreStatusProvider isStoreOpen={false}>
          <TestComponent />
        </StoreStatusProvider>
      );

      expect(screen.getByTestId('is-open')).toHaveTextContent('Closed');
      expect(screen.getByTestId('loading')).toHaveTextContent('Not Loading');
      expect(mockFetch).not.toHaveBeenCalled();
    });
  });

  // O provider não busca mais o status na API: o estado vem das props
  // (ex.: tenantData.opening_hours.is_open em app/[storeId]/page.tsx).
  describe('Props', () => {
    it('should not call the API', () => {
      render(
        <StoreStatusProvider storeId="test-store" isStoreOpen={true}>
          <TestComponent />
        </StoreStatusProvider>
      );

      expect(mockFetch).not.toHaveBeenCalled();
      expect(screen.getByTestId('is-open')).toHaveTextContent('Open');
    });

    it('should expose order/delivery values passed as props', () => {
      render(
        <StoreStatusProvider
          storeId="test-store"
          minimumOrderValue={20}
          deliveryFee={5}
          estimatedDeliveryTime="30-40 min"
        >
          <TestComponent />
        </StoreStatusProvider>
      );

      expect(screen.getByTestId('minimum-order')).toHaveTextContent('20');
      expect(screen.getByTestId('delivery-fee')).toHaveTextContent('5');
      expect(screen.getByTestId('estimated-time')).toHaveTextContent('30-40 min');
      expect(screen.getByTestId('delivery-zones')).toHaveTextContent('0');
    });

    it('should follow isStoreOpen prop changes', () => {
      const { rerender } = render(
        <StoreStatusProvider isStoreOpen={true}>
          <TestComponent />
        </StoreStatusProvider>
      );
      expect(screen.getByTestId('is-open')).toHaveTextContent('Open');

      rerender(
        <StoreStatusProvider isStoreOpen={false}>
          <TestComponent />
        </StoreStatusProvider>
      );
      expect(screen.getByTestId('is-open')).toHaveTextContent('Closed');
    });
  });

  describe('Initial Store Data', () => {
    it('should use initial store data when provided', () => {
      const initialStore = {
        id: 'initial-store',
        name: 'Initial Store',
        slug: 'initial-store',
        isOpen: true,
        openingHours: {
          is_open: true,
          current_status: 'Aberto'
        }
      };

      render(
        <StoreStatusProvider initialStore={initialStore}>
          <TestComponent />
        </StoreStatusProvider>
      );

      expect(screen.getByTestId('store-id')).toHaveTextContent('initial-store');
      expect(screen.getByTestId('store-name')).toHaveTextContent('Initial Store');
      expect(screen.getByTestId('is-open')).toHaveTextContent('Open');
    });
    it('should let initialStore.isOpen override isStoreOpen', () => {
      render(
        <StoreStatusProvider isStoreOpen={true} initialStore={{ id: 's1', isOpen: false }}>
          <TestComponent />
        </StoreStatusProvider>
      );

      expect(screen.getByTestId('is-open')).toHaveTextContent('Closed');
    });
  });

  describe('Manual Refresh', () => {
    it('should toggle loading and set lastUpdated on refreshStoreStatus', async () => {
      vi.setSystemTime(new Date('2025-01-01T12:00:00.000Z'));

      render(
        <StoreStatusProvider storeId="test-store">
          <TestComponent />
        </StoreStatusProvider>
      );

      expect(screen.getByTestId('last-updated')).toHaveTextContent('Never');

      act(() => {
        screen.getByTestId('refresh').click();
      });
      expect(screen.getByTestId('loading')).toHaveTextContent('Loading');

      await act(async () => {
        await vi.advanceTimersByTimeAsync(100);
      });

      expect(screen.getByTestId('loading')).toHaveTextContent('Not Loading');
      expect(screen.getByTestId('error')).toHaveTextContent('No Error');
      expect(screen.getByTestId('retry-count')).toHaveTextContent('0');
      expect(screen.getByTestId('last-updated')).toHaveTextContent('2025-01-01T12:00:00.100Z');
      expect(mockFetch).not.toHaveBeenCalled();
    });

    it('should set an offline error instead of refreshing when offline', async () => {
      Object.defineProperty(navigator, 'onLine', { writable: true, value: false });

      render(
        <StoreStatusProvider storeId="test-store">
          <TestComponent />
        </StoreStatusProvider>
      );

      expect(screen.getByTestId('is-offline')).toHaveTextContent('Offline');

      await act(async () => {
        screen.getByTestId('refresh').click();
      });

      expect(screen.getByTestId('error')).toHaveTextContent('Você está offline. Verifique sua conexão.');
      expect(screen.getByTestId('loading')).toHaveTextContent('Not Loading');
      expect(screen.getByTestId('last-updated')).toHaveTextContent('Never');
    });
  });

  describe('Online/Offline Event Handling', () => {
    it('should track offline and online events', () => {
      render(
        <StoreStatusProvider storeId="test-store" isStoreOpen={true}>
          <TestComponent />
        </StoreStatusProvider>
      );

      expect(screen.getByTestId('is-offline')).toHaveTextContent('Online');

      act(() => {
        window.dispatchEvent(new Event('offline'));
      });
      expect(screen.getByTestId('is-offline')).toHaveTextContent('Offline');

      act(() => {
        window.dispatchEvent(new Event('online'));
      });
      expect(screen.getByTestId('is-offline')).toHaveTextContent('Online');
    });
  });
});

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { useCartStore } from '@/store/cart-store';
import { act, renderHook } from '@testing-library/react';

// Date.now fixo ANTES de importar o store: expiresAt/lastUpdated iniciais são
// calculados na criação do store (import), não no primeiro uso.
const mockNow = vi.hoisted(() => {
  const now = 1640995200000; // 2022-01-01 00:00:00
  vi.spyOn(Date, 'now').mockReturnValue(now);
  return now;
});

// Mock do localStorage (reinstalado a cada teste: o setup global troca o
// localStorage por outro mock no beforeAll)
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};

const initialState = useCartStore.getState();

// Formato real gravado pelo storage do cart-store:
// { state: <valor do zustand persist = { state, version }>, expiresAt }
const persisted = (state: Record<string, unknown>, expiresAt: number) =>
  JSON.stringify({ state: { state, version: 0 }, expiresAt });

describe('Cart Store - Persistência', () => {
  beforeEach(() => {
    // Limpar todos os mocks antes de cada teste
    vi.clearAllMocks();
    vi.spyOn(Date, 'now').mockReturnValue(mockNow);
    Object.defineProperty(window, 'localStorage', {
      value: localStorageMock,
      configurable: true,
      writable: true,
    });
    localStorageMock.getItem.mockReturnValue(null);
    
    // Reset do store para o estado inicial (inclui expiresAt)
    useCartStore.setState(initialState, true);
  });

  afterEach(() => {
    // Limpar o store após cada teste
    useCartStore.getState().clearCart();
  });

  describe('TTL (Time To Live)', () => {
    it('deve definir TTL padrão de 24 horas ao criar o store', () => {
      const { result } = renderHook(() => useCartStore());
      
      expect(result.current.expiresAt).toBe(mockNow + (24 * 60 * 60 * 1000));
    });

    it('deve permitir configurar TTL personalizado', () => {
      const { result } = renderHook(() => useCartStore());
      const customHours = 48;
      
      act(() => {
        result.current.setCartTTL(customHours);
      });
      
      expect(result.current.expiresAt).toBe(mockNow + (customHours * 60 * 60 * 1000));
    });

    it('deve detectar quando o carrinho expirou', () => {
      const { result } = renderHook(() => useCartStore());
      
      // Definir TTL no passado
      act(() => {
        result.current.setCartTTL(-1); // -1 hora (no passado)
      });
      
      expect(result.current.isExpired()).toBe(true);
    });

    it('deve detectar quando o carrinho não expirou', () => {
      const { result } = renderHook(() => useCartStore());
      
      // TTL padrão (24 horas no futuro)
      expect(result.current.isExpired()).toBe(false);
    });
  });

  describe('Persistência de Dados', () => {
    it('deve persistir itens do carrinho no localStorage', () => {
      const { result } = renderHook(() => useCartStore());
      
      const testItem = {
        productId: 1,
        identify: 'test-product',
        name: 'Produto Teste',
        price: 10.99,
        quantity: 2,
      };

      act(() => {
        result.current.addItem(testItem);
      });

      // Verificar se localStorage.setItem foi chamado
      expect(localStorageMock.setItem).toHaveBeenCalled();
      
      // Verificar se o item foi adicionado ao store
      expect(result.current.items).toHaveLength(1);
      expect(result.current.items[0]).toMatchObject(testItem);
    });

    it('deve recuperar dados do localStorage com TTL válido', async () => {
      // Simular dados salvos no localStorage
      const savedState = {
        items: [{
          id: 1,
          productId: 1,
          identify: 'test-product',
          name: 'Produto Teste',
          price: 10.99,
          quantity: 1,
        }],
        storeId: 'test-store',
        tableId: 'test-table',
        deliveryMode: false,
        lastUpdated: mockNow,
        expiresAt: mockNow + (24 * 60 * 60 * 1000), // 24 horas no futuro
      };

      localStorageMock.getItem.mockReturnValue(
        persisted(savedState, mockNow + (24 * 60 * 60 * 1000))
      );

      // Recarregar do storage (simula novo carregamento da página)
      await act(async () => {
        await useCartStore.persist.rehydrate();
      });
      const { result } = renderHook(() => useCartStore());

      // Verificar se os dados foram recuperados
      expect(result.current.items).toHaveLength(1);
      expect(result.current.items[0].name).toBe('Produto Teste');
      expect(result.current.storeId).toBe('test-store');
    });

    it('deve remover dados expirados do localStorage', async () => {
      // Simular dados expirados no localStorage
      localStorageMock.getItem.mockReturnValue(
        persisted(
          { items: [{ id: 1, name: 'Produto Expirado' }], expiresAt: mockNow - 1000 },
          mockNow - 1000 // No passado
        )
      );

      await act(async () => {
        await useCartStore.persist.rehydrate();
      });
      const { result } = renderHook(() => useCartStore());

      // Verificar se localStorage.removeItem foi chamado para limpar dados expirados
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('digimenu-cart');
      
      // Verificar se o carrinho está vazio
      expect(result.current.items).toHaveLength(0);
    });
  });

  describe('Sincronização do Carrinho', () => {
    it('não deve alterar o carrinho nem lastUpdated ao sincronizar carrinho válido', () => {
      // syncCart só mexe no estado se o carrinho expirou (evita re-renderizações)
      const { result } = renderHook(() => useCartStore());
      act(() => {
        result.current.addItem({
          productId: 1,
          identify: 'test',
          name: 'Test',
          price: 10,
          quantity: 1,
        });
      });
      const initialLastUpdated = result.current.lastUpdated;

      // Avançar o tempo
      vi.spyOn(Date, 'now').mockReturnValue(mockNow + 5000);

      act(() => {
        result.current.syncCart();
      });

      expect(result.current.items).toHaveLength(1);
      expect(result.current.lastUpdated).toBe(initialLastUpdated);
    });

    it('deve limpar carrinho expirado ao sincronizar', () => {
      const { result } = renderHook(() => useCartStore());
      
      // Adicionar item
      act(() => {
        result.current.addItem({
          productId: 1,
          identify: 'test',
          name: 'Test',
          price: 10,
          quantity: 1,
        });
      });

      expect(result.current.items).toHaveLength(1);

      // Definir TTL no passado
      act(() => {
        result.current.setCartTTL(-1);
      });

      // Sincronizar
      act(() => {
        result.current.syncCart();
      });

      // Verificar se o carrinho foi limpo
      expect(result.current.items).toHaveLength(0);
    });
  });

  describe('Contexto do Store', () => {
    it('deve definir contexto da loja e mesa', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.setContext('store-123', 'table-456');
      });

      expect(result.current.storeId).toBe('store-123');
      expect(result.current.tableId).toBe('table-456');
    });

    it('deve definir modo de delivery', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.setDeliveryMode(true);
      });

      expect(result.current.deliveryMode).toBe(true);
    });
  });

  describe('Operações do Carrinho', () => {
    it('deve calcular total de itens corretamente', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.addItem({
          productId: 1,
          identify: 'item1',
          name: 'Item 1',
          price: 10,
          quantity: 2,
        });
        result.current.addItem({
          productId: 2,
          identify: 'item2',
          name: 'Item 2',
          price: 15,
          quantity: 3,
        });
      });

      expect(result.current.totalItems()).toBe(5); // 2 + 3
    });

    it('deve calcular preço total corretamente', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.addItem({
          productId: 1,
          identify: 'item1',
          name: 'Item 1',
          price: 10,
          quantity: 2,
        });
        result.current.addItem({
          productId: 2,
          identify: 'item2',
          name: 'Item 2',
          price: 15,
          quantity: 1,
          additionals: [{
            id: 1,
            name: 'Extra',
            price: 5,
            quantity: 1,
          }],
        });
      });

      // (10 * 2) + (15 * 1) + (5 * 1) = 20 + 15 + 5 = 40
      expect(result.current.totalPrice()).toBe(40);
    });

    it('deve consolidar itens idênticos', () => {
      const { result } = renderHook(() => useCartStore());

      const item = {
        productId: 1,
        identify: 'same-item',
        name: 'Item Igual',
        price: 10,
        quantity: 1,
        notes: 'sem cebola',
      };

      act(() => {
        result.current.addItem(item);
        result.current.addItem(item);
      });

      // Deve ter apenas 1 item com quantidade 2
      expect(result.current.items).toHaveLength(1);
      expect(result.current.items[0].quantity).toBe(2);
    });
  });
});
import { describe, it, expect, beforeEach } from 'vitest';
import i18n from '@/i18n/config';
import { orderStatusLabel, orderTypeLabel, orderPaymentLabel } from '@/i18n/orderLabels';

const t = (key: string) => i18n.t(key);

describe('Rótulos de pedido traduzidos', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('es');
  });

  it('traduz todos os status conhecidos', () => {
    expect(orderStatusLabel(t, 'pendente')).toBe('Pendiente');
    expect(orderStatusLabel(t, 'em_preparo')).toBe('En preparación');
    expect(orderStatusLabel(t, 'saiu_entrega')).toBe('En camino');
    expect(orderStatusLabel(t, 'entregue')).toBe('Entregado');
    expect(orderStatusLabel(t, 'pagamento_aprovado')).toBe('Pago aprobado');
  });

  it('devolve o valor cru para status desconhecido', () => {
    expect(orderStatusLabel(t, 'status_inexistente')).toBe('status_inexistente');
  });

  it('traduz tipos de pedido e reaproveita as chaves de pagamento do checkout', () => {
    expect(orderTypeLabel(t, 'takeout')).toBe('Retiro en el local');
    expect(orderTypeLabel(t, 'tipo_inexistente')).toBe('tipo_inexistente');
    expect(orderPaymentLabel(t, 'credit_card')).toBe('Tarjeta de crédito');
    expect(orderPaymentLabel(t, 'dinheiro')).toBe('Efectivo');
    expect(orderPaymentLabel(t, undefined)).toBeNull();
    expect(orderPaymentLabel(t, 'boleto')).toBe('boleto');
  });
});

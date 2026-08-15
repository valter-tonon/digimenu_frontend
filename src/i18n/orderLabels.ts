/**
 * Rótulos de pedido traduzidos, compartilhados entre as telas de pedido
 * (confirmação, "meus pedidos" e acompanhamento).
 *
 * Recebem o `t` do `useTranslation()` em vez de chamar o hook, para que possam
 * ser usados dentro de helpers/callbacks e testados sem renderizar componentes.
 */

type Translate = (key: string) => string;

const ORDER_STATUSES = [
  'pendente',
  'aceito',
  'em_preparo',
  'pronto',
  'saiu_entrega',
  'entregue',
  'finalizado',
  'cancelado',
  'pagamento_pendente',
  'pagamento_aprovado',
  'pagamento_rejeitado',
] as const;

const ORDER_TYPES = ['delivery', 'takeout', 'table'] as const;

/** Chaves de pagamento reaproveitadas de `checkout.payment.*`. */
const PAYMENT_KEYS: Record<string, string> = {
  cash: 'cash',
  dinheiro: 'cash',
  credit_card: 'credit_card',
  debit_card: 'debit_card',
  pix: 'pix',
};

export const ORDER_TYPE_ICONS: Record<string, string> = {
  delivery: '🚗',
  takeout: '🏪',
  table: '🍽️',
};

export function orderStatusLabel(t: Translate, status: string): string {
  return (ORDER_STATUSES as readonly string[]).includes(status)
    ? t(`orders.status.${status}`)
    : status;
}

export function orderTypeLabel(t: Translate, type: string): string {
  return (ORDER_TYPES as readonly string[]).includes(type) ? t(`orders.type.${type}`) : type;
}

export function orderTypeIcon(type: string): string {
  return ORDER_TYPE_ICONS[type] || '📦';
}

export function orderPaymentLabel(t: Translate, method: string | undefined): string | null {
  if (!method) return null;
  const key = PAYMENT_KEYS[method];
  return key ? t(`checkout.payment.${key}`) : method;
}

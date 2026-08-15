import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { I18nProvider } from '@/components/providers/I18nProvider';
import i18n from '@/i18n/config';
import PaymentMethodSelector from '@/components/checkout/PaymentMethodSelector';
import OrderSummary from '@/components/checkout/OrderSummary';

describe('Checkout em i18n', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('es');
  });

  it('PaymentMethodSelector renderiza opções em espanhol', () => {
    render(
      <I18nProvider>
        <PaymentMethodSelector selected={null} onSelect={() => {}} />
      </I18nProvider>
    );

    expect(screen.getByText('Forma de pago')).toBeInTheDocument();
    expect(screen.getByText('Tarjeta de crédito')).toBeInTheDocument();
    expect(screen.getByText('Efectivo')).toBeInTheDocument();
  });

  it('OrderSummary mostra resumo, pagamento e total em espanhol', () => {
    const items = [
      { identify: '1', productId: 1, name: 'Pizza', price: 30, quantity: 2, additionals: [] } as never,
    ];

    render(
      <I18nProvider>
        <OrderSummary
          items={items}
          customer={{ name: 'Ana', phone: '119999' } as never}
          paymentMethod="pix"
          orderType="delivery"
          showCustomerInfo
          showPaymentInfo
        />
      </I18nProvider>
    );

    expect(screen.getByText('Datos personales')).toBeInTheDocument();
    expect(screen.getByText('Resumen del pedido')).toBeInTheDocument();
    expect(screen.getByText('Total:')).toBeInTheDocument();
    // rótulo do método de pagamento traduzido
    expect(screen.getByText('PIX')).toBeInTheDocument();
  });
});

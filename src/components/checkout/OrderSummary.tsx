'use client';

import { useMemo } from 'react';
import { ShoppingCart, User, MapPin, CreditCard, Utensils } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CartItem } from '@/store/cart-store';
import { CustomerData, Address } from '@/store/checkout-store';

interface OrderSummaryProps {
  items: CartItem[];
  customer?: CustomerData | null;
  address?: Address | null;
  paymentMethod?: string | null;
  orderType?: 'delivery' | 'takeout' | 'table';
  showCustomerInfo?: boolean;
  showAddressInfo?: boolean;
  showPaymentInfo?: boolean;
}

const PAYMENT_METHOD_KEYS: Record<string, string> = {
  credit_card: 'checkout.payment.credit_card',
  debit_card: 'checkout.payment.debit_card',
  pix: 'checkout.payment.pix',
  cash: 'checkout.payment.cash',
};

/**
 * Componente reutilizável para exibir resumo do pedido
 */
export default function OrderSummary({
  items,
  customer,
  address,
  paymentMethod,
  orderType,
  showCustomerInfo = true,
  showAddressInfo = true,
  showPaymentInfo = true,
}: OrderSummaryProps) {
  const { t } = useTranslation();
  const cartTotal = useMemo(() => {
    return items.reduce((total, item) => {
      const itemPrice = item.price || 0;
      const additionalsPrice = item.additionals?.reduce(
        (sum, add) => sum + ((Number(add.price) || 0) * (add.quantity || 1)),
        0
      ) || 0;
      return total + (itemPrice + additionalsPrice) * item.quantity;
    }, 0);
  }, [items]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price);
  };

  return (
    <div className="space-y-4">
      {/* Customer Information */}
      {showCustomerInfo && customer && (
        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center gap-3 mb-3">
            <User className="w-5 h-5 text-amber-600" />
            <h3 className="font-semibold text-gray-900">{t('checkout.summary.personal_data')}</h3>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">{t('checkout.summary.name')}</span>
              <span className="font-medium text-gray-900">{customer.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">{t('checkout.summary.phone')}</span>
              <span className="font-medium text-gray-900">{customer.phone}</span>
            </div>
            {customer.email && (
              <div className="flex justify-between">
                <span className="text-gray-600">{t('checkout.summary.email')}</span>
                <span className="font-medium text-gray-900">{customer.email}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Address Information */}
      {showAddressInfo && address && orderType !== 'table' && (
        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center gap-3 mb-3">
            <MapPin className="w-5 h-5 text-amber-600" />
            <h3 className="font-semibold text-gray-900">
              {orderType === 'delivery' ? t('checkout.summary.delivery_address') : t('checkout.summary.pickup_location')}
            </h3>
          </div>
          <div className="space-y-2 text-sm">
            <p className="text-gray-900">
              {address.street}, {address.number}
              {address.complement && ` - ${address.complement}`}
            </p>
            <p className="text-gray-600">
              {address.neighborhood}, {address.city}
              {address.state && ` - ${address.state}`}
            </p>
            <p className="text-gray-600">{address.zip_code}</p>
          </div>
        </div>
      )}

      {/* Payment Information */}
      {showPaymentInfo && paymentMethod && (
        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center gap-3 mb-3">
            <CreditCard className="w-5 h-5 text-amber-600" />
            <h3 className="font-semibold text-gray-900">{t('checkout.summary.payment_method')}</h3>
          </div>
          <p className="text-gray-900 font-medium">
            {PAYMENT_METHOD_KEYS[paymentMethod] ? t(PAYMENT_METHOD_KEYS[paymentMethod]) : paymentMethod}
          </p>
        </div>
      )}

      {/* Order Type Info for Table */}
      {orderType === 'table' && (
        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center gap-3 mb-3">
            <Utensils className="w-5 h-5 text-amber-600" />
            <h3 className="font-semibold text-gray-900">{t('checkout.summary.order_type')}</h3>
          </div>
          <p className="text-gray-900 font-medium">{t('checkout.summary.dine_in')}</p>
        </div>
      )}

      {/* Items Summary */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-4">
          <ShoppingCart className="w-5 h-5 text-amber-600" />
          <h3 className="font-semibold text-gray-900">{t('checkout.summary.title')}</h3>
        </div>

        {/* List of items */}
        <div className="space-y-3 mb-4">
          {items.map((item, index) => {
            const additionalsPrice = item.additionals?.reduce(
              (sum, add) => sum + ((Number(add.price) || 0) * (add.quantity || 1)),
              0
            ) || 0;
            const itemTotal = ((item.price || 0) + additionalsPrice) * item.quantity;

            return (
              <div key={item.identify || index}>
                <div className="flex justify-between text-sm">
                  <div className="text-gray-700">
                    {item.quantity}x {item.name}
                  </div>
                  <span className="font-semibold text-gray-900">{formatPrice(itemTotal)}</span>
                </div>
                {item.additionals && item.additionals.length > 0 && (
                  <div className="ml-6 mt-1 space-y-0.5">
                    {item.additionals.map((add, addIdx) => (
                      <div key={addIdx} className="flex justify-between text-xs text-gray-600">
                        <span>+ {add.quantity > 1 ? `${add.quantity}x ` : ''}{add.name}</span>
                        <span className="text-gray-700">{formatPrice(Number(add.price) * (add.quantity || 1))}</span>
                      </div>
                    ))}
                  </div>
                )}
                {item.notes && (
                  <p className="ml-6 mt-0.5 text-xs text-gray-500 italic">{t('checkout.summary.obs')} {item.notes}</p>
                )}
              </div>
            );
          })}
        </div>

        {/* Totals */}
        <div className="border-t border-amber-200 pt-3 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-700">{t('checkout.summary.subtotal')}</span>
            <span className="font-semibold text-gray-900">{formatPrice(cartTotal)}</span>
          </div>
          <div className="border-t border-amber-200 pt-2 flex justify-between font-semibold">
            <span>{t('checkout.summary.total')}</span>
            <span className="text-amber-600 text-lg">{formatPrice(cartTotal)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

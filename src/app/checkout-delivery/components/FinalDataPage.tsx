'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/store/cart-store';
import { useCheckoutStore, Address } from '@/store/checkout-store';
import { orderService } from '@/services/orderService';
import PaymentMethodSelector from '@/components/checkout/PaymentMethodSelector';
import AddressForm from '@/components/checkout/AddressForm';
import OrderSummary from '@/components/checkout/OrderSummary';
import { toast } from 'react-hot-toast';
import { Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { whatsappAuthService } from '@/services/whatsappAuth';
import {
  getCustomerAddresses,
  findCustomerByPhone,
  type CustomerAddress,
} from '@/services/customerService';

interface FinalDataPageProps {
  storeId: string;
  onBack: () => void;
}

/**
 * Página 2 do checkout de delivery: Dados finais
 * - Toggle delivery/retirada
 * - Endereço (condicional para delivery)
 * - Forma de pagamento
 * - Resumo do pedido
 * - Confirmação
 */
export default function FinalDataPage({ storeId: propStoreId, onBack }: FinalDataPageProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const cartItems = useCartStore(state => state.items);
  const clearCart = useCartStore(state => state.clearCart);

  const checkoutStore = useCheckoutStore();
  const {
    customer,
    selectedAddress,
    paymentMethod,
    setOrderType,
    setAddress,
    setPaymentMethod
  } = checkoutStore;

  // Use prop storeId as primary source
  const storeId = propStoreId || checkoutStore.storeId;

  const [isDelivery, setIsDelivery] = useState(true); // true = delivery, false = takeout
  const [submitting, setSubmitting] = useState(false);
  const [addresses, setAddresses] = useState<(Address & { label?: string; is_default?: boolean })[]>([]);
  const [loadingAddresses, setLoadingAddresses] = useState(false);

  // Buscar endereços salvos do cliente via customerService
  useEffect(() => {
    const fetchCustomerAddresses = async () => {
      setLoadingAddresses(true);
      try {
        // Resolver customer ID pelo telefone
        const storedAuth = whatsappAuthService.getStoredAuth();
        const phone = customer?.phone || storedAuth?.user?.phone;
        const tenantId = storedAuth?.user?.tenant_id;

        if (!phone) {
          setLoadingAddresses(false);
          return;
        }

        const customerResult = await findCustomerByPhone(phone, tenantId);
        if (!customerResult.success || !customerResult.data?.id) {
          setLoadingAddresses(false);
          return;
        }

        const customerId = customerResult.data.id;

        // Buscar endereços
        const addressResult = await getCustomerAddresses(customerId);
        if (addressResult.success && addressResult.data && addressResult.data.length > 0) {
          const formattedAddresses = addressResult.data.map((addr: CustomerAddress) => ({
            id: addr.id,
            street: addr.street,
            number: addr.number,
            complement: addr.complement || '',
            neighborhood: addr.neighborhood,
            city: addr.city,
            state: addr.state,
            zip_code: addr.zip_code,
            label: addr.label,
            is_default: addr.is_default,
          }));
          setAddresses(formattedAddresses);

          // Auto-selecionar endereço padrão (is_default) ou primeiro endereço
          if (!selectedAddress) {
            const defaultAddr = formattedAddresses.find((a: any) => a.is_default) || formattedAddresses[0];
            if (defaultAddr) {
              setAddress(defaultAddr);
              console.log('📍 Endereço padrão auto-selecionado:', defaultAddr.label || defaultAddr.street);
            }
          }

          console.log('📍 Endereços do cliente carregados:', formattedAddresses.length);
        }
      } catch (error) {
        console.error('Erro ao buscar endereços:', error);
      } finally {
        setLoadingAddresses(false);
      }
    };

    fetchCustomerAddresses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customer?.phone]);

  const handleOrderTypeChange = useCallback((delivery: boolean) => {
    setIsDelivery(delivery);
    // Update store
    setOrderType(delivery ? 'delivery' : 'takeout');
  }, [setOrderType]);

  const handleAddressSelect = useCallback((address: Address) => {
    setAddress(address);
  }, [setAddress]);

  const handlePaymentSelect = useCallback((method: string) => {
    setPaymentMethod(method);
  }, [setPaymentMethod]);

  const validateForm = useCallback((): boolean => {
    if (!paymentMethod) {
      toast.error(t('checkout.final.select_payment'));
      return false;
    }

    if (isDelivery && !selectedAddress) {
      toast.error(t('checkout.final.select_address'));
      return false;
    }

    return true;
  }, [isDelivery, selectedAddress, paymentMethod, t]);

  const handleConfirm = useCallback(async () => {
    if (!validateForm()) {
      return;
    }

    if (!storeId || !customer || !paymentMethod) {
      toast.error(t('checkout.final.incomplete_data'));
      return;
    }

    setSubmitting(true);

    try {
      let response;

      if (isDelivery) {
        if (!selectedAddress) throw new Error(t('checkout.final.address_not_selected'));

        console.log('📦 Criando pedido de delivery...');
        response = await orderService.createDeliveryOrder(
          storeId,
          customer,
          selectedAddress,
          cartItems,
          paymentMethod
        );
      } else {
        console.log('📦 Criando pedido de retirada...');
        response = await orderService.createTakeoutOrder(
          storeId,
          customer,
          cartItems,
          paymentMethod
        );
      }

      const orderId = response?.identify || response?.data?.identify || response?.data?.data?.identify;
      if (!orderId) {
        console.error('❌ Resposta sem identify:', response);
        throw new Error(t('checkout.final.invalid_response'));
      }

      console.log('✅ Pedido criado:', orderId);
      clearCart();
      toast.success(t('checkout.final.order_confirmed', { id: orderId }), {
        duration: 3000,
      });

      // Redirecionar para página de sucesso com storeId
      setTimeout(() => {
        router.push(`/order-success/${orderId}?store=${storeId}`);
      }, 1000);
    } catch (error: any) {
      console.error('❌ Erro ao criar pedido:', error);
      const message = error?.response?.data?.message || error?.message || t('checkout.final.create_order_error');
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }, [
    validateForm,
    storeId,
    customer,
    paymentMethod,
    isDelivery,
    selectedAddress,
    cartItems,
    clearCart,
    router,
    t
  ]);

  // Ensure customer is set (after all hooks)
  if (!customer) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600 font-medium">{t('checkout.final.auth_not_found')}</p>
        <button
          onClick={onBack}
          className="mt-4 px-4 py-2 bg-amber-500 text-white rounded-lg"
        >
          {t('checkout.back')}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Tipo de Entrega */}
      <div className="bg-gray-50 rounded-lg p-4 border">
        <h3 className="font-semibold text-gray-900 mb-4">{t('checkout.final.delivery_type')}</h3>
        <div className="flex gap-4">
          <label className="flex items-center cursor-pointer">
            <input
              type="radio"
              name="delivery_type"
              checked={isDelivery}
              onChange={() => handleOrderTypeChange(true)}
              disabled={submitting}
              className="w-4 h-4 text-amber-500"
            />
            <span className="ml-2 text-gray-900">{t('checkout.final.deliver_home')}</span>
          </label>
          <label className="flex items-center cursor-pointer">
            <input
              type="radio"
              name="delivery_type"
              checked={!isDelivery}
              onChange={() => handleOrderTypeChange(false)}
              disabled={submitting}
              className="w-4 h-4 text-amber-500"
            />
            <span className="ml-2 text-gray-900">{t('checkout.final.pickup')}</span>
          </label>
        </div>
      </div>

      {/* Endereço (apenas para delivery) */}
      {isDelivery && (
        loadingAddresses ? (
          <div className="bg-gray-50 rounded-lg border p-6 flex items-center gap-3 text-gray-500">
            <Loader2 className="w-5 h-5 animate-spin text-amber-500" />
            <span className="text-sm">{t('checkout.final.loading_addresses')}</span>
          </div>
        ) : (
          <AddressForm
            addresses={addresses}
            selected={selectedAddress}
            onSelect={handleAddressSelect}
            disabled={submitting}
          />
        )
      )}

      {/* Forma de Pagamento */}
      <PaymentMethodSelector
        selected={paymentMethod}
        onSelect={handlePaymentSelect}
        disabled={submitting}
      />

      {/* Resumo do Pedido */}
      <OrderSummary
        items={cartItems}
        customer={customer}
        address={isDelivery ? selectedAddress : undefined}
        paymentMethod={paymentMethod}
        orderType={isDelivery ? 'delivery' : 'takeout'}
        showCustomerInfo={true}
        showAddressInfo={isDelivery}
        showPaymentInfo={true}
      />

      {/* Botões de Ação */}
      <div className="flex gap-4">
        <button
          onClick={onBack}
          disabled={submitting}
          className="flex-1 px-4 py-3 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          {t('checkout.back')}
        </button>
        <button
          onClick={handleConfirm}
          disabled={submitting || !paymentMethod || (isDelivery && !selectedAddress)}
          className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          {submitting ? t('checkout.final.processing') : t('checkout.final.confirm_order')}
        </button>
      </div>
    </div>
  );
}

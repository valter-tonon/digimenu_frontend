'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle, Clock, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface OrderAddon {
  id: number;
  name: string;
  price: string | number;
  quantity: number;
}

interface OrderItem {
  product_name?: string;
  name?: string;
  quantity: number;
  price: number;
  total?: number;
  qty?: number;
  comments?: string;
  notes?: string;
  addons?: OrderAddon[] | string;
}

interface OrderDetails {
  identify: string;
  total: number;
  status: string;
  status_code?: string;
  date: string;
  type: string;
  customer_name?: string;
  payment_method?: string;
  products?: OrderItem[];
  items?: OrderItem[];
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost/api/v1';

export default function OrderSuccessPage() {
  const { t, i18n } = useTranslation();
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const orderId = params.orderId as string;
  const storeId = searchParams.get('store');
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function fetchOrder() {
      try {
        const response = await fetch(`${API_BASE}/orders/${orderId}`);
        if (!response.ok) throw new Error('Pedido não encontrado');
        const data = await response.json();
        const orderData = data.data || data;
        setOrder(orderData);
      } catch (err) {
        console.error('Erro ao buscar pedido:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    }

    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  const getStatusColor = (status: string) => {
    const statusMap: Record<string, string> = {
      'pendente': 'bg-yellow-50 border-yellow-200',
      'aceito': 'bg-blue-50 border-blue-200',
      'em_preparo': 'bg-purple-50 border-purple-200',
      'pronto': 'bg-green-50 border-green-200',
      'finalizado': 'bg-green-50 border-green-200',
      'cancelado': 'bg-red-50 border-red-200',
    };
    return statusMap[status] || 'bg-gray-50 border-gray-200';
  };

  const getStatusLabel = (status: string) => {
    const key = `orders.status.${status}`;
    const label = t(key);
    return label === key ? status : label;
  };

  const getTypeLabel = (type: string) => {
    const icons: Record<string, string> = {
      'delivery': '🚗',
      'takeout': '🏪',
      'table': '🍽️',
    };
    const key = `orders.type.${type}`;
    const label = t(key);
    return label === key ? type : `${icons[type]} ${label}`;
  };

  const getPaymentLabel = (method: string) => {
    const keyByMethod: Record<string, string> = {
      'cash': 'cash',
      'dinheiro': 'cash',
      'credit_card': 'credit_card',
      'debit_card': 'debit_card',
      'pix': 'pix',
    };
    const suffix = keyByMethod[method];
    return suffix ? t(`checkout.payment.${suffix}`) : method;
  };

  const parseAddons = (addons: OrderAddon[] | string | undefined): OrderAddon[] => {
    if (!addons) return [];
    if (typeof addons === 'string') {
      try {
        return JSON.parse(addons);
      } catch {
        return [];
      }
    }
    return addons;
  };

  const getOrderItems = (): OrderItem[] => {
    if (!order) return [];
    // Prefer 'products' (from OrderItemsResource) or fallback to 'items'
    return order.products || order.items || [];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-amber-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-amber-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">{t('orders.not_found.title')}</h1>
          <p className="text-gray-600 mb-6">{t('orders.not_found.desc')}</p>
          <button
            onClick={() => router.push(storeId ? `/${storeId}` : '/')}
            className="bg-amber-500 text-white px-6 py-2 rounded-lg font-medium hover:bg-amber-600"
          >
            {t('orders.not_found.back_to_menu')}
          </button>
        </div>
      </div>
    );
  }

  const statusKey = order.status_code || order.status;
  const items = getOrderItems();

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-amber-50 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Success Header */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6 text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-green-100 rounded-full p-4">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('orders.success.title')}</h1>
          <p className="text-gray-600 mb-4">{t('orders.success.subtitle')}</p>
          <p className="text-2xl font-bold text-amber-600">#{order.identify}</p>
        </div>

        {/* Order Details */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">{t('orders.success.details_title')}</h2>

          {/* Status */}
          <div className={`border-2 rounded-lg p-4 mb-4 ${getStatusColor(statusKey)}`}>
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5" />
              <div>
                <p className="text-sm text-gray-600">{t('orders.success.status')}</p>
                <p className="font-bold text-gray-900">{getStatusLabel(statusKey)}</p>
              </div>
            </div>
          </div>

          {/* Order Items */}
          <div className="mb-4">
            <p className="text-sm font-bold text-gray-600 mb-2">{t('orders.success.items')}</p>
            <div className="space-y-3">
              {items.map((item, index) => {
                const itemName = item.product_name || item.name || t('orders.success.product_fallback');
                const itemQty = item.qty || item.quantity;
                const itemPrice = item.price;
                const addons = parseAddons(item.addons);
                const itemNotes = item.notes || item.comments;

                return (
                  <div key={index} className="pb-3 border-b border-gray-200 last:border-b-0">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-gray-900 font-medium">{itemName}</p>
                        <p className="text-sm text-gray-600">{t('orders.success.qty')} {itemQty}</p>
                      </div>
                      <p className="font-bold text-gray-900">
                        R$ {(itemPrice * itemQty).toFixed(2)}
                      </p>
                    </div>

                    {/* Addons/Adicionais */}
                    {addons.length > 0 && (
                      <div className="mt-1 ml-2">
                        {addons.map((addon, addonIndex) => (
                          <p key={addonIndex} className="text-xs text-gray-500">
                            + {addon.name}
                            {addon.quantity > 1 ? ` (x${addon.quantity})` : ''}
                            {addon.price ? ` R$ ${Number(addon.price).toFixed(2)}` : ''}
                          </p>
                        ))}
                      </div>
                    )}

                    {/* Notes */}
                    {itemNotes && (
                      <p className="text-xs text-gray-500 mt-1 italic">
                        {t('orders.success.obs')} {itemNotes}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Total */}
          <div className="flex justify-between items-center pt-4 border-t-2 border-gray-200">
            <p className="font-bold text-gray-900">{t('orders.success.total')}</p>
            <p className="text-2xl font-bold text-amber-600">R$ {order.total.toFixed(2)}</p>
          </div>
        </div>

        {/* Order Info */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">{t('orders.success.info_title')}</h2>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-gray-600 font-medium">{t('orders.success.type')}</span>
              <span className="text-gray-900">{getTypeLabel(order.type)}</span>
            </div>

            {order.payment_method && (
              <div className="flex items-center gap-2">
                <span className="text-gray-600 font-medium">{t('orders.success.payment')}</span>
                <span className="text-gray-900">{getPaymentLabel(order.payment_method)}</span>
              </div>
            )}

            <div className="flex items-center gap-2">
              <span className="text-gray-600 font-medium">{t('orders.success.date')}</span>
              <span className="text-gray-900">
                {new Date(order.date).toLocaleDateString(i18n.language)}
              </span>
            </div>
          </div>
        </div>

        {/* Next Steps */}
        <div className="bg-amber-100 border-2 border-amber-300 rounded-lg p-4 mb-6">
          <h3 className="font-bold text-amber-900 mb-2">{t('orders.success.next_steps')}</h3>
          <ul className="text-sm text-amber-900 space-y-1">
            <li>✓ {t('orders.success.step_received')}</li>
            <li>✓ {t('orders.success.step_whatsapp')}</li>
            <li>✓ {t('orders.success.step_track')}</li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={() => router.push(storeId ? `/${storeId}/orders` : '/my-orders')}
            className="w-full bg-amber-500 text-white px-6 py-3 rounded-lg font-bold hover:bg-amber-600 flex items-center justify-center gap-2"
          >
            {t('orders.success.my_orders')}
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => router.push(storeId ? `/${storeId}` : '/')}
            className="w-full bg-white border-2 border-amber-500 text-amber-600 px-6 py-3 rounded-lg font-bold hover:bg-amber-50"
          >
            {t('orders.success.new_order')}
          </button>
        </div>
      </div>
    </div>
  );
}

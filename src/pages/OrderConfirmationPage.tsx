import React from 'react';
import { CheckCircle2, Package, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { shopEaseApi } from '../services/api';
import { ProductArtwork } from '../components/ProductArtwork';

interface OrderConfirmationPageProps {
  orderNumber: string;
}

export const OrderConfirmationPage: React.FC<OrderConfirmationPageProps> = ({ orderNumber }) => {
  const { orders, navigate } = useStore();
  const order = orders.find((o) => o.order_number === orderNumber) ?? orders[0];

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">Order not found</h1>
        <button
          type="button"
          onClick={() => navigate({ name: 'home' })}
          className="h-11 px-6 rounded-xl bg-blue-600 text-white text-sm font-semibold cursor-pointer"
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-8">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 space-y-8">
        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <p className="text-xs font-medium text-emerald-700">
            Order Confirmed · Preparing Shipment
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Thank you for shopping with ShopEase
          </h1>
          <p className="text-sm text-slate-600">
            Order ID{' '}
            <span className="font-mono font-semibold text-slate-900">{order.order_number}</span>{' '}
            has been placed and sent to {order.customer_email}.
          </p>
        </div>

        {/* Details grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-5 border-y border-slate-100 text-sm">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500">Shipping Address</p>
            <p className="font-medium text-slate-900">{order.shipping_address.full_name}</p>
            <p className="text-slate-600">{order.shipping_address.street_address}</p>
            <p className="text-slate-600">
              {order.shipping_address.city}, {order.shipping_address.state}{' '}
              {order.shipping_address.postal_code}
            </p>
            <p className="text-slate-600">{order.shipping_address.country}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500">Payment & Delivery</p>
            <p className="font-medium text-slate-900 capitalize">
              {order.payment_method === 'card'
                ? 'Credit / Debit Card'
                : order.payment_method === 'upi'
                ? 'UPI / Digital Wallet'
                : 'Cash on Delivery'}
            </p>
            <p className="text-slate-600">{order.payment_status}</p>
            <p className="text-slate-600 pt-1">Estimated delivery: 3–5 business days</p>
          </div>
        </div>

        {/* Purchased Products */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-slate-900">Purchased Products</h2>
          <div className="divide-y divide-slate-100">
            {order.items.map((item) => (
              <div key={item.id} className="py-3.5 flex items-center gap-4">
                <div className="w-16 h-14 rounded-xl overflow-hidden bg-[#EEF1F6] shrink-0">
                  <ProductArtwork
                    name={item.product_name}
                    imageUrl={item.image_url}
                    variant={item.artwork_variant}
                    accent={item.artwork_accent}
                    className="w-full h-full"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {item.product_name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.variant} · Qty {item.quantity}
                  </p>
                </div>
                <p className="text-sm font-semibold font-mono tabular-nums text-slate-900">
                  {shopEaseApi.formatCurrency(item.line_total)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <dl className="space-y-2.5 text-sm pt-4 border-t border-slate-100">
          <div className="flex justify-between">
            <dt className="text-slate-600">Subtotal</dt>
            <dd className="font-mono tabular-nums text-slate-900">
              {shopEaseApi.formatCurrency(order.subtotal)}
            </dd>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <dt>Discount {order.promo_code ? `(${order.promo_code})` : ''}</dt>
              <dd className="font-mono tabular-nums">
                -{shopEaseApi.formatCurrency(order.discount)}
              </dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-slate-600">Shipping</dt>
            <dd className="font-mono tabular-nums text-slate-900">
              {order.shipping_cost === 0 ? 'Free' : shopEaseApi.formatCurrency(order.shipping_cost)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-600">Tax</dt>
            <dd className="font-mono tabular-nums text-slate-900">
              {shopEaseApi.formatCurrency(order.tax)}
            </dd>
          </div>
          <div className="flex justify-between pt-3 border-t border-slate-200 text-base font-bold text-slate-900">
            <dt>Total Paid</dt>
            <dd className="font-mono tabular-nums">
              {shopEaseApi.formatCurrency(order.total_amount)}
            </dd>
          </div>
        </dl>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate({ name: 'home' })}
            className="flex-1 h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            Continue Shopping
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => navigate({ name: 'orders' })}
            className="flex-1 h-11 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Package className="w-4 h-4" />
            View Order History
          </button>
        </div>
      </div>
    </div>
  );
};

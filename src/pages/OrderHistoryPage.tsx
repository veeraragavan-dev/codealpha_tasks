import React, { useMemo, useState } from 'react';
import { Package, ChevronDown, ChevronUp, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { shopEaseApi } from '../services/api';
import type { OrderStatus } from '../types/models';
import { ProductArtwork } from '../components/ProductArtwork';

const STEPS: OrderStatus[] = ['Pending', 'Processing', 'Shipped', 'Delivered'];

const STATUS_STYLE: Record<OrderStatus, string> = {
  Pending: 'text-amber-700',
  Processing: 'text-blue-700',
  Shipped: 'text-indigo-700',
  Delivered: 'text-emerald-700',
  Cancelled: 'text-red-700',
};

export const OrderHistoryPage: React.FC = () => {
  const { orders, currentUser, navigate } = useStore();
  const [expandedId, setExpandedId] = useState<number | null>(orders[0]?.id ?? null);

  const visibleOrders = useMemo(() => {
    if (!currentUser || currentUser.role === 'admin') {
      return orders;
    }
    const mine = orders.filter(
      (o) => o.user_id === currentUser.id || o.customer_email.toLowerCase() === currentUser.email.toLowerCase()
    );
    return mine.length > 0 ? mine : orders.slice(0, 2);
  }, [currentUser, orders]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Order History
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {currentUser
              ? `Showing orders associated with ${currentUser.email}`
              : 'Showing recent store orders placed in this session.'}
          </p>
        </div>
        {!currentUser && (
          <button
            type="button"
            onClick={() => navigate({ name: 'auth', mode: 'login' })}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 self-start sm:self-auto cursor-pointer"
          >
            Sign in to view your account
          </button>
        )}
      </div>

      {visibleOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 py-16 px-6 text-center space-y-4">
          <Package className="w-10 h-10 text-slate-300 mx-auto" />
          <h2 className="text-lg font-semibold text-slate-900">No orders yet</h2>
          <p className="text-sm text-slate-600">
            Once you complete checkout, your order tracking details will appear here.
          </p>
          <button
            type="button"
            onClick={() => navigate({ name: 'catalog', category: 'all', collection: 'all' })}
            className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-blue-600 text-white text-sm font-medium cursor-pointer"
          >
            Start Shopping
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleOrders.map((order) => {
            const isOpen = expandedId === order.id;
            const currentStepIdx = STEPS.indexOf(order.status);

            return (
              <article
                key={order.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : order.id)}
                  className="w-full p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left hover:bg-slate-50/60 transition-colors cursor-pointer"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm">
                      <span className="font-mono font-bold text-slate-900">
                        {order.order_number}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className={`font-semibold ${STATUS_STYLE[order.status]}`}>
                        {order.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      Placed{' '}
                      {new Date(order.created_at).toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                      })}{' '}
                      · {order.items.reduce((sum, i) => sum + i.quantity, 0)} items ·{' '}
                      {order.customer_name}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-5">
                    <span className="text-base font-bold font-mono tabular-nums text-slate-900">
                      {shopEaseApi.formatCurrency(order.total_amount)}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-slate-100 space-y-6">
                    {/* Tracking Progress */}
                    {order.status !== 'Cancelled' ? (
                      <div className="grid grid-cols-4 gap-2 pt-2">
                        {STEPS.map((step, idx) => {
                          const completed = idx <= currentStepIdx;
                          return (
                            <div key={step} className="space-y-2">
                              <div
                                className={`h-1.5 rounded-full ${
                                  completed ? 'bg-blue-600' : 'bg-slate-200'
                                }`}
                              />
                              <p
                                className={`text-xs font-medium ${
                                  completed ? 'text-slate-900' : 'text-slate-400'
                                }`}
                              >
                                {step}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-xs font-medium text-red-600 pt-2">
                        This order has been cancelled.
                      </p>
                    )}

                    {/* Line Items */}
                    <div className="divide-y divide-slate-100">
                      {order.items.map((item) => (
                        <div key={item.id} className="py-3 flex items-center gap-4">
                          <div className="w-14 h-12 rounded-lg overflow-hidden bg-[#EEF1F6] shrink-0">
                            <ProductArtwork
                              name={item.product_name}
                              imageUrl={item.image_url}
                              variant={item.artwork_variant}
                              accent={item.artwork_accent}
                              className="w-full h-full"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <button
                              type="button"
                              onClick={() => navigate({ name: 'product', productId: item.product_id })}
                              className="text-sm font-semibold text-slate-900 hover:text-blue-600 truncate cursor-pointer"
                            >
                              {item.product_name}
                            </button>
                            <p className="text-xs text-slate-500">
                              {item.variant} · Qty {item.quantity}
                            </p>
                          </div>
                          <span className="text-sm font-mono tabular-nums font-medium text-slate-900">
                            {shopEaseApi.formatCurrency(item.line_total)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500 pt-2 border-t border-slate-100">
                      <p>
                        Delivering to: {order.shipping_address.street_address},{' '}
                        {order.shipping_address.city}, {order.shipping_address.state}{' '}
                        {order.shipping_address.postal_code}
                      </p>
                      <p className="font-medium text-slate-700">{order.payment_status}</p>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  Tag,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { shopEaseApi } from '../services/api';
import { ProductArtwork } from '../components/ProductArtwork';

export const CartPage: React.FC = () => {
  const {
    cart,
    products,
    cartTotals,
    activePromoCode,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    applyPromoCode,
    removePromoCode,
    navigate,
  } = useStore();

  const [promoInput, setPromoInput] = useState('');
  const [promoMessage, setPromoMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const enrichedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.product_id);
      if (!product) return null;
      return { item, product, lineTotal: +(product.price * item.quantity).toFixed(2) };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromoCode(promoInput);
    setPromoMessage({ ok: res.ok, text: res.message });
    if (res.ok) setPromoInput('');
  };

  if (enrichedItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
          <ShoppingBag className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Your cart is empty</h1>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          Browse our electronics, mobiles, laptops, apparel, shoes, and home appliances to add
          items to your bag.
        </p>
        <button
          type="button"
          onClick={() => navigate({ name: 'catalog', category: 'all', collection: 'all' })}
          className="inline-flex items-center gap-2 h-11 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          Explore Products
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Shopping Cart
          </h1>
          <p className="text-sm text-slate-600 mt-1 tabular-nums">
            {enrichedItems.reduce((sum, x) => sum + x.item.quantity, 0)} items selected
          </p>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-medium text-slate-500 hover:text-red-600 transition-colors self-start sm:self-auto cursor-pointer"
        >
          Clear cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Item List */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
          {enrichedItems.map(({ item, product, lineTotal }) => (
            <div
              key={item.id}
              className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6"
            >
              <button
                type="button"
                onClick={() => navigate({ name: 'product', productId: product.id })}
                className="w-24 h-20 sm:w-28 sm:h-24 rounded-xl overflow-hidden bg-[#EEF1F6] shrink-0 cursor-pointer"
              >
                <ProductArtwork
                  name={product.name}
                  imageUrl={product.image_url}
                  variant={product.artwork_variant}
                  accent={product.artwork_accent}
                  className="w-full h-full"
                />
              </button>

              <div className="flex-1 min-w-0 space-y-1">
                <p className="text-xs text-slate-500">
                  {product.brand} · {product.category_name}
                </p>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'product', productId: product.id })}
                  className="text-left text-base font-semibold text-slate-900 hover:text-blue-600 transition-colors line-clamp-1 cursor-pointer"
                >
                  {product.name}
                </button>
                <p className="text-xs text-slate-500">{item.variant}</p>
                <p className="text-xs text-slate-600 font-mono tabular-nums pt-0.5">
                  {shopEaseApi.formatCurrency(product.price)} each
                </p>
              </div>

              {/* Quantity & Remove */}
              <div className="flex items-center justify-between sm:justify-end gap-5 pt-2 sm:pt-0">
                <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                  <button
                    type="button"
                    onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                    aria-label={`Decrease quantity for ${product.name}`}
                    className="w-8 h-8 flex items-center justify-center text-slate-700 hover:text-slate-900 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-9 text-center text-sm font-semibold tabular-nums font-mono text-slate-900">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                    disabled={item.quantity >= product.stock}
                    aria-label={`Increase quantity for ${product.name}`}
                    className="w-8 h-8 flex items-center justify-center text-slate-700 hover:text-slate-900 disabled:text-slate-300 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="text-right min-w-[82px]">
                  <p className="text-base font-bold text-slate-900 tabular-nums font-mono">
                    {shopEaseApi.formatCurrency(lineTotal)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => removeFromCart(item.id)}
                  aria-label={`Remove ${product.name}`}
                  className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>

          {/* Promo Code */}
          <div className="space-y-2">
            {activePromoCode && cartTotals.appliedPromo ? (
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-blue-50 border border-blue-200 text-xs">
                <div className="flex items-center gap-2 text-blue-800 font-medium">
                  <Tag className="w-3.5 h-3.5" />
                  <span className="font-mono">{activePromoCode}</span>
                  <span>(-{cartTotals.appliedPromo.discount_percent}%)</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    removePromoCode();
                    setPromoMessage(null);
                  }}
                  aria-label="Remove promo code"
                  className="text-blue-700 hover:text-blue-900 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyPromo} className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code (e.g. EASE10)"
                  aria-label="Promo code"
                  className="flex-1 h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-600 focus:outline-none uppercase"
                />
                <button
                  type="submit"
                  className="h-10 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Apply
                </button>
              </form>
            )}
            {promoMessage && (
              <p className={`text-xs ${promoMessage.ok ? 'text-emerald-700' : 'text-red-600'}`}>
                {promoMessage.text}
              </p>
            )}
          </div>

          {/* Calculation Rows */}
          <dl className="space-y-3 text-sm pt-2 border-t border-slate-100">
            <div className="flex justify-between">
              <dt className="text-slate-600">Subtotal</dt>
              <dd className="font-medium text-slate-900 tabular-nums font-mono">
                {shopEaseApi.formatCurrency(cartTotals.subtotal)}
              </dd>
            </div>
            {cartTotals.discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <dt>Promo Discount</dt>
                <dd className="font-medium tabular-nums font-mono">
                  -{shopEaseApi.formatCurrency(cartTotals.discount)}
                </dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-slate-600">Shipping</dt>
              <dd className="font-medium text-slate-900 tabular-nums font-mono">
                {cartTotals.shipping === 0
                  ? 'Free'
                  : shopEaseApi.formatCurrency(cartTotals.shipping)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600">Estimated Tax (8%)</dt>
              <dd className="font-medium text-slate-900 tabular-nums font-mono">
                {shopEaseApi.formatCurrency(cartTotals.tax)}
              </dd>
            </div>
            <div className="flex justify-between pt-3 border-t border-slate-200 text-base font-bold text-slate-900">
              <dt>Total</dt>
              <dd className="tabular-nums font-mono">
                {shopEaseApi.formatCurrency(cartTotals.total)}
              </dd>
            </div>
          </dl>

          {cartTotals.shipping > 0 && (
            <p className="text-xs text-slate-500">
              Add {shopEaseApi.formatCurrency(Math.max(0, 99 - (cartTotals.subtotal - cartTotals.discount)))}{' '}
              more for free express shipping.
            </p>
          )}

          <button
            type="button"
            onClick={() => navigate({ name: 'checkout' })}
            className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            Proceed to Checkout
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => navigate({ name: 'catalog', category: 'all', collection: 'all' })}
            className="w-full h-10 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-50 text-xs font-medium transition-colors cursor-pointer"
          >
            Continue Shopping
          </button>
        </aside>
      </div>
    </div>
  );
};

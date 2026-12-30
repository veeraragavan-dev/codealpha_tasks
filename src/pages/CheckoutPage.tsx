import React, { useState } from 'react';
import { Lock, CreditCard, Smartphone, Banknote, ArrowLeft } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { shopEaseApi } from '../services/api';
import type { PaymentMethod } from '../types/models';
import { ProductArtwork } from '../components/ProductArtwork';

export const CheckoutPage: React.FC = () => {
  const { cart, products, cartTotals, currentUser, placeOrder, navigate } = useStore();

  const [fullName, setFullName] = useState(currentUser?.full_name ?? '');
  const [email, setEmail] = useState(currentUser?.email ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [stateRegion, setStateRegion] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('United States');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [error, setError] = useState('');

  const items = cart
    .map((c) => {
      const product = products.find((p) => p.id === c.product_id);
      if (!product) return null;
      return { item: c, product, lineTotal: +(product.price * c.quantity).toFixed(2) };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">Your cart is empty</h1>
        <p className="text-sm text-slate-600">
          Add products to your cart before proceeding to checkout.
        </p>
        <button
          type="button"
          onClick={() => navigate({ name: 'catalog', category: 'all', collection: 'all' })}
          className="h-11 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
        >
          Shop Products
        </button>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (phone.trim().length < 7) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (!street.trim() || !city.trim() || !stateRegion.trim() || !postalCode.trim()) {
      setError('Please complete your full shipping address.');
      return;
    }

    setError('');
    const order = placeOrder({
      shipping_address: {
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        street_address: street.trim(),
        city: city.trim(),
        state: stateRegion.trim(),
        postal_code: postalCode.trim(),
        country: country.trim(),
      },
      payment_method: paymentMethod,
    });

    navigate({ name: 'order-confirmation', orderNumber: order.order_number });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-8">
      <div className="space-y-2 border-b border-slate-200 pb-5">
        <button
          type="button"
          onClick={() => navigate({ name: 'cart' })}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-blue-600 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Return to Cart
        </button>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Checkout</h1>
      </div>

      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Columns */}
        <div className="lg:col-span-7 space-y-6">
          {/* Customer Info */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">1. Customer Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor="co-name" className="text-xs font-semibold text-slate-700">
                  Full Name
                </label>
                <input
                  id="co-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Priya Menon"
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="co-email" className="text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <input
                  id="co-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="co-phone" className="text-xs font-semibold text-slate-700">
                  Phone Number
                </label>
                <input
                  id="co-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (415) 555-0142"
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Shipping Address */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">2. Shipping Address</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor="co-street" className="text-xs font-semibold text-slate-700">
                  Street Address
                </label>
                <input
                  id="co-street"
                  type="text"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="410 Market Street, Apt 8B"
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="co-city" className="text-xs font-semibold text-slate-700">
                  City
                </label>
                <input
                  id="co-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="San Francisco"
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="co-state" className="text-xs font-semibold text-slate-700">
                  State / Province
                </label>
                <input
                  id="co-state"
                  type="text"
                  value={stateRegion}
                  onChange={(e) => setStateRegion(e.target.value)}
                  placeholder="CA"
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="co-postal" className="text-xs font-semibold text-slate-700">
                  Postal Code
                </label>
                <input
                  id="co-postal"
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="94105"
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="co-country" className="text-xs font-semibold text-slate-700">
                  Country
                </label>
                <select
                  id="co-country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-600 focus:outline-none"
                >
                  <option value="United States">United States</option>
                  <option value="India">India</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="Canada">Canada</option>
                  <option value="Australia">Australia</option>
                </select>
              </div>
            </div>
          </section>

          {/* Payment Method */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">3. Payment Method</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  id: 'card' as PaymentMethod,
                  label: 'Credit / Debit Card',
                  desc: 'Instant verification',
                  icon: CreditCard,
                },
                {
                  id: 'upi' as PaymentMethod,
                  label: 'UPI / Wallet',
                  desc: 'Fast mobile pay',
                  icon: Smartphone,
                },
                {
                  id: 'cod' as PaymentMethod,
                  label: 'Cash on Delivery',
                  desc: 'Pay upon arrival',
                  icon: Banknote,
                },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = paymentMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPaymentMethod(opt.id)}
                    className={`p-4 rounded-xl border text-left space-y-1.5 transition-colors cursor-pointer ${
                      active
                        ? 'border-blue-600 bg-blue-50/70'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? 'text-blue-600' : 'text-slate-500'}`} />
                    <p className="text-sm font-semibold text-slate-900">{opt.label}</p>
                    <p className="text-xs text-slate-500">{opt.desc}</p>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-slate-500 flex items-center gap-1.5 pt-1">
              <Lock className="w-3.5 h-3.5 text-slate-400" />
              Order simulation mode — no real card is charged during checkout.
            </p>
          </section>

          {error && (
            <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
              {error}
            </p>
          )}
        </div>

        {/* Summary Column */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>

          <div className="space-y-3.5 max-h-80 overflow-y-auto pr-1 divide-y divide-slate-100">
            {items.map(({ item, product, lineTotal }) => (
              <div key={item.id} className="pt-3.5 first:pt-0 flex items-center gap-3.5">
                <div className="w-16 h-14 rounded-lg overflow-hidden bg-[#EEF1F6] shrink-0">
                  <ProductArtwork
                    name={product.name}
                    imageUrl={product.image_url}
                    variant={product.artwork_variant}
                    accent={product.artwork_accent}
                    className="w-full h-full"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{product.name}</p>
                  <p className="text-xs text-slate-500 truncate">
                    {item.variant} · Qty {item.quantity}
                  </p>
                </div>
                <p className="text-sm font-semibold text-slate-900 tabular-nums font-mono shrink-0">
                  {shopEaseApi.formatCurrency(lineTotal)}
                </p>
              </div>
            ))}
          </div>

          <dl className="space-y-2.5 text-sm pt-4 border-t border-slate-100">
            <div className="flex justify-between">
              <dt className="text-slate-600">Subtotal</dt>
              <dd className="tabular-nums font-mono font-medium text-slate-900">
                {shopEaseApi.formatCurrency(cartTotals.subtotal)}
              </dd>
            </div>
            {cartTotals.discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <dt>Promo Discount</dt>
                <dd className="tabular-nums font-mono font-medium">
                  -{shopEaseApi.formatCurrency(cartTotals.discount)}
                </dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-slate-600">Shipping</dt>
              <dd className="tabular-nums font-mono font-medium text-slate-900">
                {cartTotals.shipping === 0
                  ? 'Free'
                  : shopEaseApi.formatCurrency(cartTotals.shipping)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600">Tax (8%)</dt>
              <dd className="tabular-nums font-mono font-medium text-slate-900">
                {shopEaseApi.formatCurrency(cartTotals.tax)}
              </dd>
            </div>
            <div className="flex justify-between pt-3 border-t border-slate-200 text-base font-bold text-slate-900">
              <dt>Total Amount</dt>
              <dd className="tabular-nums font-mono">
                {shopEaseApi.formatCurrency(cartTotals.total)}
              </dd>
            </div>
          </dl>

          <button
            type="submit"
            className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Place Order · {shopEaseApi.formatCurrency(cartTotals.total)}
          </button>
        </aside>
      </form>
    </div>
  );
};

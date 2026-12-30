import React from 'react';
import {
  ArrowRight,
  Truck,
  ShieldCheck,
  RotateCcw,
  CreditCard,
} from 'lucide-react';
import { HERO_BANNER_IMAGE } from '../data/seed';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

export const HomePage: React.FC = () => {
  const { categories, products, navigate } = useStore();

  const latestAudio = products
    .filter((p) => p.category_slug === 'electronics' && p.image_url?.startsWith('/assets/aistudio/'));
  const latestMobiles = products
    .filter((p) => p.category_slug === 'mobiles' && p.image_url?.startsWith('/assets/aistudio/'));
  const latestLaptops = products
    .filter((p) => p.category_slug === 'laptops' && p.image_url?.startsWith('/assets/aistudio/'));
  const latestShoes = products
    .filter((p) => p.category_slug === 'shoes' && p.image_url?.startsWith('/assets/aistudio/'));
  const latestFashion = products
    .filter((p) => p.category_slug === 'fashion' && p.image_url?.startsWith('/assets/aistudio/'));
  const featuredProducts = [
    latestAudio.find((p) => p.is_featured) ?? latestAudio[0],
    latestMobiles.find((p) => p.is_featured) ?? latestMobiles[0],
    latestLaptops.find((p) => p.is_featured) ?? latestLaptops[0],
    latestShoes.find((p) => p.is_featured) ?? latestFashion[0] ?? latestShoes[0],
  ].filter(Boolean).slice(0, 4);
  const bestSellers = products.filter((p) => p.is_bestseller).slice(0, 4);

  return (
    <div className="space-y-16 lg:space-y-20">
      {/* Hero Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 lg:pt-8">
        <div className="relative overflow-hidden rounded-3xl bg-[#E8ECF3] border border-slate-200/80 min-h-[420px] lg:min-h-[490px] flex items-center">
          <img
            src={HERO_BANNER_IMAGE}
            alt="ShopEase flagship electronics and lifestyle collection"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-[72%_center] lg:object-center"
          />
          {/* Subtle directional scrim strictly on the left for high WCAG contrast */}
          <div
            className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/80 to-white/10 lg:from-[#F2F4F8]/95 lg:via-[#F2F4F8]/72 lg:to-transparent"
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-xl p-8 sm:p-12 lg:p-16 space-y-5">
            <p className="text-xs sm:text-sm font-medium text-blue-700 tracking-wide">
              Winter Flagship Event · Up to 20% Off
            </p>
            <h1
              className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-[1.1]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Thoughtful tech and everyday essentials, effortlessly delivered.
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-md">
              Shop curated wireless earbuds, 5G smartphones, creator laptops, footwear, and modern
              fashion—all in one clean store with honest pricing and 30-day returns.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate({ name: 'catalog', category: 'all', collection: 'all' })}
                className="inline-flex items-center gap-2 h-11 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Shop Collection
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate({ name: 'catalog', category: 'all', collection: 'new' })}
                className="inline-flex items-center h-11 px-5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                New Arrivals
              </button>
            </div>
          </div>
        </div>

        {/* Category Navigation Strip */}
        <div className="mt-6 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => navigate({ name: 'catalog', category: 'all', collection: 'all' })}
            className="h-10 px-4 rounded-xl bg-slate-900 text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => navigate({ name: 'catalog', category: cat.slug, collection: 'all' })}
              className="h-10 px-4 rounded-xl bg-white border border-slate-200 hover:border-blue-600 hover:text-blue-600 text-slate-700 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {cat.name}
            </button>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Featured Products
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Hand-picked flagship releases across audio, mobile, computing, and home.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ name: 'catalog', category: 'all', collection: 'featured' })}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            View all featured
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Airbuds & Audio Dataset Showcase */}
      {latestAudio.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Airbuds &amp; Audio
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Explore {latestAudio.length} wireless earbuds and ANC headphones from Apple, Jabra, SoundEdge, PulseAudio, and SonicWave.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate({ name: 'catalog', category: 'electronics', collection: 'all' })}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              View all audio
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 lg:gap-5">
            {latestAudio.map((audio) => (
              <ProductCard key={audio.id} product={audio} />
            ))}
          </div>
        </section>
      )}

      {/* Latest Smartphones Dataset Showcase */}
      {latestMobiles.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Latest Smartphones
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Explore {latestMobiles.length} newly added 5G smartphones from Apple, Samsung, OnePlus, vivo, OPPO, and Motorola.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate({ name: 'catalog', category: 'mobiles', collection: 'all' })}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              View all mobiles
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 lg:gap-5">
            {latestMobiles.map((mobile) => (
              <ProductCard key={mobile.id} product={mobile} />
            ))}
          </div>
        </section>
      )}

      {/* Latest Laptops Dataset Showcase */}
      {latestLaptops.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Latest Laptops
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Explore {latestLaptops.length} newly added laptops from Apple, Dell, ASUS, HP, Lenovo, and Acer.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate({ name: 'catalog', category: 'laptops', collection: 'all' })}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              View all laptops
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 lg:gap-5">
            {latestLaptops.map((laptop) => (
              <ProductCard key={laptop.id} product={laptop} />
            ))}
          </div>
        </section>
      )}

      {/* Latest Footwear Dataset Showcase */}
      {latestShoes.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Latest Footwear
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Explore {latestShoes.length} newly added sneakers, runners, and formal leather shoes.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate({ name: 'catalog', category: 'shoes', collection: 'all' })}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              View all shoes
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 lg:gap-5">
            {latestShoes.map((shoe) => (
              <ProductCard key={shoe.id} product={shoe} />
            ))}
          </div>
        </section>
      )}

      {/* Latest Fashion Dataset Showcase */}
      {latestFashion.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Latest Fashion
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Explore {latestFashion.length} newly added men&apos;s and women&apos;s tailored outfits, streetwear, and festive styles.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate({ name: 'catalog', category: 'fashion', collection: 'all' })}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              View all fashion
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 lg:gap-5">
            {latestFashion.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Promotional Mid-Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-[#172554] to-indigo-950 text-white p-8 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-medium text-blue-300 tracking-wide">
              Member Offer · Limited Time
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Save 20% on your first order over $150
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Apply code <span className="font-mono font-semibold text-white">WELCOME20</span> at
              cart or checkout. Combine with free express delivery on orders above $99.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate({ name: 'catalog', category: 'all', collection: 'all' })}
              className="h-11 px-6 rounded-xl bg-white text-slate-900 hover:bg-blue-50 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Browse Store
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'auth', mode: 'register' })}
              className="h-11 px-5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Create Account
            </button>
          </div>
        </div>
      </section>

      {/* Best-Selling Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Best-Selling Products
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Most loved items rated 4.6 stars and above by verified shoppers.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ name: 'catalog', category: 'all', collection: 'bestsellers' })}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            View best sellers
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Store Service Commitments */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 border-t border-slate-200 pt-10">
          {[
            {
              icon: Truck,
              title: 'Free Express Shipping',
              desc: 'Complimentary tracked delivery on all orders over $99.',
            },
            {
              icon: RotateCcw,
              title: '30-Day Easy Returns',
              desc: 'Hassle-free returns and exchanges within 30 days of arrival.',
            },
            {
              icon: ShieldCheck,
              title: 'Verified Warranty',
              desc: 'Authentic products covered by full manufacturer protection.',
            },
            {
              icon: CreditCard,
              title: 'Flexible Checkout',
              desc: 'Pay securely by card, digital wallet, or cash on delivery.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

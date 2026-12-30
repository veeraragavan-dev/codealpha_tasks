import React, { useState } from 'react';
import {
  Search,
  ShoppingBag,
  User,
  Menu,
  X,
  LogOut,
  Package,
  LayoutDashboard,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const Header: React.FC = () => {
  const {
    route,
    navigate,
    searchQuery,
    setSearchQuery,
    cartItemCount,
    currentUser,
    logout,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [promoVisible, setPromoVisible] = useState(true);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({
      name: 'catalog',
      category: 'all',
      query: searchQuery.trim(),
      collection: 'all',
    });
    setMobileMenuOpen(false);
  };

  const navLinkClass = (active: boolean) =>
    `whitespace-nowrap shrink-0 text-sm font-medium transition-colors cursor-pointer pb-0.5 border-b-2 ${
      active
        ? 'text-blue-600 border-blue-600'
        : 'text-slate-600 border-transparent hover:text-slate-900'
    }`;

  return (
    <>
      {promoVisible && route.name !== 'admin' && (
        <div className="bg-slate-900 text-slate-100 text-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
            <p className="truncate">
              Free express shipping on orders over $99 · Use code{' '}
              <span className="font-mono font-semibold text-white">EASE10</span> for 10% off
            </p>
            <button
              type="button"
              onClick={() => setPromoVisible(false)}
              aria-label="Close announcement"
              className="text-slate-400 hover:text-white transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Brand */}
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              navigate({ name: 'home' });
            }}
            className="text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Shop<span className="text-blue-600">Ease</span>
          </button>

          {/* Search bar (desktop) */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden md:flex items-center flex-1 max-w-md relative"
          >
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search electronics, phones, shoes..."
              aria-label="Search products"
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-slate-100/90 border border-transparent text-sm text-slate-900 placeholder:text-slate-500 focus:bg-white focus:border-blue-600 focus:outline-none transition-colors"
            />
          </form>

          {/* Nav links (desktop) */}
          <nav className="hidden lg:flex items-center gap-6">
            <button
              type="button"
              onClick={() => navigate({ name: 'home' })}
              className={navLinkClass(route.name === 'home')}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'catalog', category: 'all', collection: 'all' })}
              className={navLinkClass(route.name === 'catalog')}
            >
              Shop
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'orders' })}
              className={navLinkClass(route.name === 'orders')}
            >
              Orders
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'admin', tab: 'overview' })}
              className={navLinkClass(route.name === 'admin')}
            >
              Admin
            </button>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Account */}
            <div className="relative">
              {currentUser ? (
                <button
                  type="button"
                  onClick={() => setAccountOpen((prev) => !prev)}
                  className="hidden sm:inline-flex items-center gap-2 h-10 px-3 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <User className="w-4 h-4 text-slate-500" />
                  <span className="max-w-[110px] truncate">{currentUser.full_name.split(' ')[0]}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate({ name: 'auth', mode: 'login' })}
                  className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <User className="w-4 h-4 text-slate-500" />
                  <span>Sign in</span>
                </button>
              )}

              {accountOpen && currentUser && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setAccountOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute right-0 mt-2 w-56 z-20 rounded-xl bg-white border border-slate-200 shadow-lg shadow-slate-900/8 py-1.5">
                    <div className="px-3.5 py-2 border-b border-slate-100">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {currentUser.full_name}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{currentUser.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        navigate({ name: 'orders' });
                      }}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <Package className="w-4 h-4 text-slate-400" />
                      Order History
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        navigate({ name: 'admin', tab: 'overview' });
                      }}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <LayoutDashboard className="w-4 h-4 text-slate-400" />
                      Admin Dashboard
                    </button>
                    <div className="my-1 border-t border-slate-100" />
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign out
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Primary Action: Cart */}
            <button
              type="button"
              onClick={() => navigate({ name: 'cart' })}
              aria-label={`Shopping cart with ${cartItemCount} items`}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Cart</span>
              <span className="tabular-nums font-mono text-xs opacity-95">({cartItemCount})</span>
            </button>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-4">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-100 text-sm text-slate-900 placeholder:text-slate-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </form>
            <nav className="flex flex-col gap-1">
              {[
                { label: 'Home', action: () => navigate({ name: 'home' }) },
                {
                  label: 'Shop All Products',
                  action: () => navigate({ name: 'catalog', category: 'all', collection: 'all' }),
                },
                { label: 'Order History', action: () => navigate({ name: 'orders' }) },
                {
                  label: 'Admin Dashboard',
                  action: () => navigate({ name: 'admin', tab: 'overview' }),
                },
                currentUser
                  ? { label: `Sign out (${currentUser.full_name.split(' ')[0]})`, action: logout }
                  : {
                      label: 'Sign in / Create Account',
                      action: () => navigate({ name: 'auth', mode: 'login' }),
                    },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    item.action();
                    setMobileMenuOpen(false);
                  }}
                  className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>
        )}
      </header>
    </>
  );
};

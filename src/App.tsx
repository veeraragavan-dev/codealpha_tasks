import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/Toast';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { OrderHistoryPage } from './pages/OrderHistoryPage';
import { AuthPage } from './pages/AuthPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const AppShell: React.FC = () => {
  const { route } = useStore();

  const renderPage = () => {
    switch (route.name) {
      case 'home':
        return <HomePage />;
      case 'catalog':
        return (
          <CatalogPage
            initialCategory={route.category}
            initialQuery={route.query}
            initialCollection={route.collection}
          />
        );
      case 'product':
        return <ProductDetailPage productId={route.productId} />;
      case 'cart':
        return <CartPage />;
      case 'checkout':
        return <CheckoutPage />;
      case 'order-confirmation':
        return <OrderConfirmationPage orderNumber={route.orderNumber} />;
      case 'orders':
        return <OrderHistoryPage />;
      case 'auth':
        return <AuthPage initialMode={route.mode} />;
      case 'admin':
        return <AdminDashboardPage initialTab={route.tab} />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7FA] text-slate-900">
      <Header />
      <main className="flex-1 animate-fade-up">{renderPage()}</main>
      {route.name !== 'admin' && <Footer />}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}

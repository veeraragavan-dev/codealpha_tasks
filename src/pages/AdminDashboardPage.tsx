import React, { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Plus,
  Pencil,
  Trash2,
  Search,
  X,
  ArrowLeft,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { shopEaseApi } from '../services/api';
import type { CategorySlug, OrderStatus, Product } from '../types/models';
import { ProductArtwork } from '../components/ProductArtwork';

interface AdminDashboardPageProps {
  initialTab?: 'overview' | 'products' | 'orders' | 'customers';
}

type AdminTab = 'overview' | 'products' | 'orders' | 'customers';

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const STATUS_TEXT_COLOR: Record<OrderStatus, string> = {
  Pending: 'text-amber-700',
  Processing: 'text-blue-700',
  Shipped: 'text-indigo-700',
  Delivered: 'text-emerald-700',
  Cancelled: 'text-red-700',
};

interface ProductFormState {
  sku: string;
  name: string;
  brand: string;
  category_slug: CategorySlug;
  description: string;
  price: string;
  original_price: string;
  stock: string;
  variants: string;
  is_featured: boolean;
  is_bestseller: boolean;
  is_new_arrival: boolean;
}

const EMPTY_FORM: ProductFormState = {
  sku: '',
  name: '',
  brand: '',
  category_slug: 'electronics',
  description: '',
  price: '',
  original_price: '',
  stock: '20',
  variants: 'Standard',
  is_featured: false,
  is_bestseller: false,
  is_new_arrival: true,
};

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  initialTab = 'overview',
}) => {
  const {
    categories,
    products,
    orders,
    users,
    navigate,
    createProduct,
    updateProduct,
    deleteProduct,
    updateOrderStatus,
    toggleUserActive,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState<CategorySlug | 'all'>('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [customerSearch, setCustomerSearch] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<number | null>(null);

  // Add/Edit Product Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState('');

  // Dynamic KPIs
  const metrics = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== 'Cancelled');
    const totalRevenue = activeOrders.reduce((sum, o) => sum + o.total_amount, 0);
    const totalCustomers = users.filter((u) => u.role === 'customer').length;
    const lowStockCount = products.filter((p) => p.stock <= 10).length;
    return {
      totalProducts: products.length,
      totalCustomers,
      totalOrders: orders.length,
      totalRevenue,
      lowStockCount,
      avgOrderValue: activeOrders.length > 0 ? totalRevenue / activeOrders.length : 0,
    };
  }, [orders, products, users]);

  // Monthly Revenue Chart (real aggregation from orders across Sep–Dec 2026)
  const monthlySeries = useMemo(() => {
    const buckets: { key: string; label: string; total: number }[] = [
      { key: '2026-09', label: 'Sep', total: 0 },
      { key: '2026-10', label: 'Oct', total: 0 },
      { key: '2026-11', label: 'Nov', total: 0 },
      { key: '2026-12', label: 'Dec', total: 0 },
    ];
    for (const o of orders) {
      if (o.status === 'Cancelled') continue;
      const monthKey = o.created_at.slice(0, 7);
      const bucket = buckets.find((b) => b.key === monthKey);
      if (bucket) bucket.total += o.total_amount;
    }
    const maxVal = Math.max(1, ...buckets.map((b) => b.total));
    return { buckets, maxVal };
  }, [orders]);

  // Category Revenue Breakdown
  const categoryBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const o of orders) {
      if (o.status === 'Cancelled') continue;
      for (const item of o.items) {
        const prod = products.find((p) => p.id === item.product_id);
        const catName = prod?.category_name ?? 'Other';
        map.set(catName, (map.get(catName) ?? 0) + item.line_total);
      }
    }
    const list = Array.from(map.entries())
      .map(([name, revenue]) => ({ name, revenue }))
      .sort((a, b) => b.revenue - a.revenue);
    const maxRev = Math.max(1, ...list.map((c) => c.revenue));
    return { list, maxRev };
  }, [orders, products]);

  // Filtered tables
  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (productCategoryFilter !== 'all' && p.category_slug !== productCategoryFilter) return false;
      if (q && !`${p.name} ${p.brand} ${p.sku} ${p.category_name}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [productCategoryFilter, productSearch, products]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) return false;
      if (q && !`${o.order_number} ${o.customer_name} ${o.customer_email}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [orderSearch, orderStatusFilter, orders]);

  const customerRows = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    return users
      .filter((u) => u.role === 'customer')
      .map((u) => {
        const userOrders = orders.filter(
          (o) => o.user_id === u.id || o.customer_email.toLowerCase() === u.email.toLowerCase()
        );
        const spent = userOrders
          .filter((o) => o.status !== 'Cancelled')
          .reduce((sum, o) => sum + o.total_amount, 0);
        return { user: u, orderCount: userOrders.length, spent };
      })
      .filter((row) => {
        if (!q) return true;
        return `${row.user.full_name} ${row.user.email}`.toLowerCase().includes(q);
      });
  }, [customerSearch, orders, users]);

  const openAddModal = () => {
    setEditingProduct(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setForm({
      sku: product.sku,
      name: product.name,
      brand: product.brand,
      category_slug: product.category_slug,
      description: product.description,
      price: String(product.price),
      original_price: String(product.original_price),
      stock: String(product.stock),
      variants: product.variants.join(', '),
      is_featured: product.is_featured,
      is_bestseller: product.is_bestseller,
      is_new_arrival: product.is_new_arrival,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(form.price);
    const originalPrice = Number(form.original_price || form.price);
    const stock = Math.max(0, Math.floor(Number(form.stock)));

    if (!form.name.trim() || !form.brand.trim() || !form.description.trim()) {
      setFormError('Name, brand, and description are required.');
      return;
    }
    if (Number.isNaN(price) || price <= 0) {
      setFormError('Please enter a valid positive price.');
      return;
    }

    const payload = {
      sku: form.sku.trim(),
      name: form.name.trim(),
      brand: form.brand.trim(),
      category_slug: form.category_slug,
      description: form.description.trim(),
      price,
      original_price: Number.isNaN(originalPrice) || originalPrice < price ? price : originalPrice,
      stock: Number.isNaN(stock) ? 0 : stock,
      variants: form.variants
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean),
      is_featured: form.is_featured,
      is_bestseller: form.is_bestseller,
      is_new_arrival: form.is_new_arrival,
    };

    if (editingProduct) {
      updateProduct(editingProduct.id, payload);
    } else {
      createProduct(payload);
    }
    setModalOpen(false);
  };

  const navItems: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'customers', label: 'Customers', icon: Users },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <aside className="lg:w-60 shrink-0 space-y-6">
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => navigate({ name: 'home' })}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-blue-600 mb-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Storefront
            </button>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">Admin Console</h1>
            <p className="text-xs text-slate-500">ShopEase Store Management</p>
          </div>

          <nav className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-2.5 h-10 px-3.5 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 hover:bg-white hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Panel */}
        <div className="flex-1 min-w-0 space-y-6">
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-slate-900">Overview</h2>
                  <p className="text-sm text-slate-500">
                    Real-time summary of catalog, customers, orders, and sales.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('products');
                    openAddModal();
                  }}
                  className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add Product
                </button>
              </div>

              {/* KPI Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    label: 'Total Revenue',
                    value: shopEaseApi.formatCurrency(metrics.totalRevenue),
                    sub: `Avg order ${shopEaseApi.formatCurrency(metrics.avgOrderValue)}`,
                  },
                  {
                    label: 'Total Orders',
                    value: String(metrics.totalOrders),
                    sub: `${orders.filter((o) => o.status === 'Processing').length} processing`,
                  },
                  {
                    label: 'Total Products',
                    value: String(metrics.totalProducts),
                    sub: `${metrics.lowStockCount} low stock`,
                  },
                  {
                    label: 'Total Customers',
                    value: String(metrics.totalCustomers),
                    sub: `${users.filter((u) => u.role === 'customer' && u.is_active).length} active`,
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="bg-white rounded-2xl border border-slate-200 p-5 space-y-1"
                  >
                    <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
                    <p className="text-2xl font-bold text-slate-900 tabular-nums font-mono">
                      {kpi.value}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">{kpi.sub}</p>
                  </div>
                ))}
              </div>

              {/* Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Monthly Revenue Chart */}
                <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                  <div className="flex items-baseline justify-between">
                    <h3 className="text-sm font-bold text-slate-900">Monthly Revenue</h3>
                    <span className="text-xs text-slate-500">Sep – Dec 2026</span>
                  </div>
                  <div className="h-48 flex items-end justify-between gap-4 pt-4">
                    {monthlySeries.buckets.map((bucket) => {
                      const heightPct = Math.max(
                        bucket.total > 0 ? 12 : 4,
                        Math.round((bucket.total / monthlySeries.maxVal) * 100)
                      );
                      return (
                        <div
                          key={bucket.key}
                          className="flex-1 flex flex-col items-center justify-end gap-2 h-full"
                        >
                          <span className="text-xs font-mono tabular-nums text-slate-600">
                            {bucket.total > 0 ? shopEaseApi.formatCurrency(bucket.total) : '$0'}
                          </span>
                          <div className="w-full max-w-[64px] flex-1 flex items-end bg-slate-100 rounded-lg overflow-hidden">
                            <div
                              style={{ height: `${heightPct}%` }}
                              className="w-full bg-gradient-to-t from-blue-600 to-indigo-500 rounded-t-lg transition-all duration-300"
                            />
                          </div>
                          <span className="text-xs font-medium text-slate-600">{bucket.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Category Sales */}
                <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                  <h3 className="text-sm font-bold text-slate-900">Revenue by Category</h3>
                  <div className="space-y-3.5">
                    {categoryBreakdown.list.map((cat) => (
                      <div key={cat.name} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-700">{cat.name}</span>
                          <span className="font-mono tabular-nums text-slate-900 font-semibold">
                            {shopEaseApi.formatCurrency(cat.revenue)}
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            style={{
                              width: `${Math.round((cat.revenue / categoryBreakdown.maxRev) * 100)}%`,
                            }}
                            className="h-full bg-blue-600 rounded-full"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent Orders */}
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">Recent Orders</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                  >
                    Manage all
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-xs text-slate-500">
                      <tr>
                        <th className="text-left font-medium px-6 py-3">Order ID</th>
                        <th className="text-left font-medium px-4 py-3">Customer</th>
                        <th className="text-left font-medium px-4 py-3">Date</th>
                        <th className="text-left font-medium px-4 py-3">Status</th>
                        <th className="text-right font-medium px-6 py-3">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {orders.slice(0, 5).map((order) => (
                        <tr key={order.id} className="hover:bg-slate-50/70">
                          <td className="px-6 py-3.5 font-mono text-xs font-semibold text-slate-900">
                            {order.order_number}
                          </td>
                          <td className="px-4 py-3.5 text-slate-700">{order.customer_name}</td>
                          <td className="px-4 py-3.5 text-xs text-slate-500 tabular-nums">
                            {new Date(order.created_at).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </td>
                          <td
                            className={`px-4 py-3.5 text-xs font-semibold ${STATUS_TEXT_COLOR[order.status]}`}
                          >
                            {order.status}
                          </td>
                          <td className="px-6 py-3.5 text-right font-mono tabular-nums font-semibold text-slate-900">
                            {shopEaseApi.formatCurrency(order.total_amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* PRODUCTS MANAGEMENT */}
          {activeTab === 'products' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                    Product Management
                  </h2>
                  <p className="text-sm text-slate-500 tabular-nums">
                    {filteredProducts.length} of {products.length} catalog items shown
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openAddModal}
                  className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add Product
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 flex items-center">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                  <input
                    type="search"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search by product name, brand, or SKU..."
                    className="w-full h-10 pl-9 pr-3 rounded-xl bg-white border border-slate-200 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <select
                  value={productCategoryFilter}
                  onChange={(e) =>
                    setProductCategoryFilter(e.target.value as CategorySlug | 'all')
                  }
                  className="h-10 px-3 rounded-xl bg-white border border-slate-200 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
                >
                  <option value="all">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-xs text-slate-500">
                      <tr>
                        <th className="text-left font-medium px-5 py-3">Product</th>
                        <th className="text-left font-medium px-4 py-3">Category</th>
                        <th className="text-right font-medium px-4 py-3">Price</th>
                        <th className="text-right font-medium px-4 py-3">Stock</th>
                        <th className="text-right font-medium px-5 py-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredProducts.map((product) => (
                        <tr key={product.id} className="hover:bg-slate-50/70">
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-3 min-w-[220px]">
                              <div className="w-12 h-10 rounded-lg overflow-hidden bg-[#EEF1F6] shrink-0">
                                <ProductArtwork
                                  name={product.name}
                                  imageUrl={product.image_url}
                                  variant={product.artwork_variant}
                                  accent={product.artwork_accent}
                                  className="w-full h-full"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="font-semibold text-slate-900 truncate">
                                  {product.name}
                                </p>
                                <p className="text-xs text-slate-500 font-mono">{product.sku}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                            {product.category_name}
                          </td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                            {shopEaseApi.formatCurrency(product.price)}
                          </td>
                          <td
                            className={`px-4 py-3 text-right font-mono tabular-nums font-medium whitespace-nowrap ${
                              product.stock <= 10 ? 'text-amber-700' : 'text-slate-700'
                            }`}
                          >
                            {product.stock}
                          </td>
                          <td className="px-5 py-3 text-right whitespace-nowrap">
                            {confirmDeleteId === product.id ? (
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    deleteProduct(product.id);
                                    setConfirmDeleteId(null);
                                  }}
                                  className="h-7 px-2.5 rounded-lg bg-red-600 text-white text-xs font-medium cursor-pointer"
                                >
                                  Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="h-7 px-2.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(product)}
                                  aria-label={`Edit ${product.name}`}
                                  className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(product.id)}
                                  aria-label={`Delete ${product.name}`}
                                  className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ORDERS MANAGEMENT */}
          {activeTab === 'orders' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                  Order Management
                </h2>
                <p className="text-sm text-slate-500 tabular-nums">
                  {filteredOrders.length} orders matching current filter
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 flex items-center">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                  <input
                    type="search"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search order ID, customer name, or email..."
                    className="w-full h-10 pl-9 pr-3 rounded-xl bg-white border border-slate-200 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value as OrderStatus | 'all')}
                  className="h-10 px-3 rounded-xl bg-white border border-slate-200 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
                >
                  <option value="all">All Statuses</option>
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-xs text-slate-500">
                      <tr>
                        <th className="text-left font-medium px-5 py-3">Order ID</th>
                        <th className="text-left font-medium px-4 py-3">Customer</th>
                        <th className="text-left font-medium px-4 py-3">Items</th>
                        <th className="text-right font-medium px-4 py-3">Total</th>
                        <th className="text-left font-medium px-4 py-3">Status</th>
                        <th className="text-right font-medium px-5 py-3">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredOrders.map((order) => (
                        <React.Fragment key={order.id}>
                          <tr className="hover:bg-slate-50/70">
                            <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">
                              {order.order_number}
                            </td>
                            <td className="px-4 py-3.5">
                              <p className="font-medium text-slate-900">{order.customer_name}</p>
                              <p className="text-xs text-slate-500">{order.customer_email}</p>
                            </td>
                            <td className="px-4 py-3.5 text-xs text-slate-600 tabular-nums whitespace-nowrap">
                              {order.items.reduce((sum, i) => sum + i.quantity, 0)} items
                            </td>
                            <td className="px-4 py-3.5 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                              {shopEaseApi.formatCurrency(order.total_amount)}
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <select
                                value={order.status}
                                onChange={(e) =>
                                  updateOrderStatus(order.id, e.target.value as OrderStatus)
                                }
                                aria-label={`Status for order ${order.order_number}`}
                                className={`h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold cursor-pointer focus:border-blue-600 focus:outline-none ${STATUS_TEXT_COLOR[order.status]}`}
                              >
                                {ORDER_STATUSES.map((s) => (
                                  <option key={s} value={s} className="text-slate-900">
                                    {s}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="px-5 py-3.5 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedOrderId(expandedOrderId === order.id ? null : order.id)
                                }
                                className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                              >
                                {expandedOrderId === order.id ? 'Hide' : 'Inspect'}
                              </button>
                            </td>
                          </tr>
                          {expandedOrderId === order.id && (
                            <tr className="bg-slate-50/70">
                              <td colSpan={6} className="px-5 py-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                                  <div className="space-y-1">
                                    <p className="font-semibold text-slate-700">Shipping Address</p>
                                    <p className="text-slate-600">
                                      {order.shipping_address.street_address},{' '}
                                      {order.shipping_address.city}, {order.shipping_address.state}{' '}
                                      {order.shipping_address.postal_code}
                                    </p>
                                    <p className="text-slate-500">
                                      Payment: {order.payment_method.toUpperCase()} ·{' '}
                                      {order.payment_status}
                                    </p>
                                  </div>
                                  <div className="space-y-1">
                                    <p className="font-semibold text-slate-700">Order Items</p>
                                    {order.items.map((item) => (
                                      <p key={item.id} className="text-slate-600">
                                        {item.quantity}× {item.product_name} ({item.variant}) —{' '}
                                        <span className="font-mono">
                                          {shopEaseApi.formatCurrency(item.line_total)}
                                        </span>
                                      </p>
                                    ))}
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* CUSTOMERS MANAGEMENT */}
          {activeTab === 'customers' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                  Customer Management
                </h2>
                <p className="text-sm text-slate-500 tabular-nums">
                  {customerRows.length} registered customer accounts
                </p>
              </div>

              <div className="relative flex items-center max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                <input
                  type="search"
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  placeholder="Search customers by name or email..."
                  className="w-full h-10 pl-9 pr-3 rounded-xl bg-white border border-slate-200 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-xs text-slate-500">
                      <tr>
                        <th className="text-left font-medium px-5 py-3">Customer</th>
                        <th className="text-left font-medium px-4 py-3">Joined</th>
                        <th className="text-right font-medium px-4 py-3">Orders</th>
                        <th className="text-right font-medium px-4 py-3">Total Spent</th>
                        <th className="text-right font-medium px-5 py-3">Account</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {customerRows.map(({ user, orderCount, spent }) => (
                        <tr key={user.id} className="hover:bg-slate-50/70">
                          <td className="px-5 py-3.5">
                            <p className="font-semibold text-slate-900">{user.full_name}</p>
                            <p className="text-xs text-slate-500">
                              {user.email}
                              {user.phone ? ` · ${user.phone}` : ''}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                            {new Date(user.created_at).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </td>
                          <td className="px-4 py-3.5 text-right font-mono tabular-nums text-slate-700">
                            {orderCount}
                          </td>
                          <td className="px-4 py-3.5 text-right font-mono tabular-nums font-semibold text-slate-900">
                            {shopEaseApi.formatCurrency(spent)}
                          </td>
                          <td className="px-5 py-3.5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => toggleUserActive(user.id)}
                              className={`text-xs font-semibold hover:underline cursor-pointer ${
                                user.is_active ? 'text-emerald-700' : 'text-slate-400'
                              }`}
                            >
                              {user.is_active ? 'Active' : 'Inactive'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl border border-slate-200 w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-700">Product Name</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="Nova Studio Wireless Speaker"
                    className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Brand</label>
                  <input
                    type="text"
                    value={form.brand}
                    onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
                    placeholder="Auralis"
                    className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Category</label>
                  <select
                    value={form.category_slug}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, category_slug: e.target.value as CategorySlug }))
                    }
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-600 focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Sale Price ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                    placeholder="199"
                    className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono focus:bg-white focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Original Price ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.original_price}
                    onChange={(e) => setForm((f) => ({ ...f, original_price: e.target.value }))}
                    placeholder="249"
                    className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono focus:bg-white focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Stock Quantity</label>
                  <input
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
                    className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono focus:bg-white focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">SKU (optional)</label>
                  <input
                    type="text"
                    value={form.sku}
                    onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
                    placeholder="SE-ELE-201"
                    className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono focus:bg-white focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-700">
                    Variants (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={form.variants}
                    onChange={(e) => setForm((f) => ({ ...f, variants: e.target.value }))}
                    placeholder="Black, Silver, Cobalt Blue"
                    className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-700">Description</label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    placeholder="Key features, materials, and highlights..."
                    className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 text-xs text-slate-700">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) => setForm((f) => ({ ...f, is_featured: e.target.checked }))}
                    className="accent-blue-600"
                  />
                  Featured
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_bestseller}
                    onChange={(e) => setForm((f) => ({ ...f, is_bestseller: e.target.checked }))}
                    className="accent-blue-600"
                  />
                  Best Seller
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_new_arrival}
                    onChange={(e) => setForm((f) => ({ ...f, is_new_arrival: e.target.checked }))}
                    className="accent-blue-600"
                  />
                  New Arrival
                </label>
              </div>

              {formError && <p className="text-xs text-red-600">{formError}</p>}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-10 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
                >
                  {editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

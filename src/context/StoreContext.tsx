import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { simpleLocalHash } from '../data/seed';
import { shopEaseApi } from '../services/api';
import type {
  AppRoute,
  CartItem,
  Category,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductReview,
  ShippingAddress,
  User,
} from '../types/models';

export interface ToastMessage {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'error';
}

interface ProductInput {
  sku: string;
  name: string;
  brand: string;
  category_slug: Product['category_slug'];
  description: string;
  price: number;
  original_price: number;
  stock: number;
  variants: string[];
  is_featured: boolean;
  is_bestseller: boolean;
  is_new_arrival: boolean;
  artwork_variant?: Product['artwork_variant'];
  artwork_accent?: string;
}

interface StoreContextValue {
  route: AppRoute;
  navigate: (next: AppRoute) => void;
  categories: Category[];
  products: Product[];
  reviews: ProductReview[];
  users: User[];
  orders: Order[];
  cart: CartItem[];
  currentUser: User | null;
  activePromoCode: string | null;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  cartItemCount: number;
  cartSubtotal: number;
  cartTotals: ReturnType<typeof shopEaseApi.computeCartTotals>;
  toasts: ToastMessage[];
  dismissToast: (id: number) => void;
  pushToast: (message: string, tone?: ToastMessage['tone']) => void;
  addToCart: (productId: number, quantity?: number, variant?: string) => void;
  updateCartQuantity: (cartItemId: string, quantity: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  applyPromoCode: (code: string) => { ok: boolean; message: string };
  removePromoCode: () => void;
  login: (email: string, password: string) => { ok: boolean; message: string };
  register: (payload: {
    full_name: string;
    email: string;
    phone: string;
    password: string;
  }) => { ok: boolean; message: string };
  logout: () => void;
  placeOrder: (payload: {
    shipping_address: ShippingAddress;
    payment_method: PaymentMethod;
  }) => Order;
  addReview: (payload: {
    product_id: number;
    rating: number;
    title: string;
    comment: string;
    author_name: string;
  }) => void;
  // Admin CRUD actions
  createProduct: (input: ProductInput) => void;
  updateProduct: (id: number, input: Partial<ProductInput>) => void;
  deleteProduct: (id: number) => void;
  updateOrderStatus: (orderId: number, status: OrderStatus) => void;
  toggleUserActive: (userId: number) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const categories = useMemo(() => shopEaseApi.getCategories(), []);
  const [route, setRoute] = useState<AppRoute>({ name: 'home' });
  const [products, setProducts] = useState<Product[]>(() => shopEaseApi.loadProducts());
  const [reviews, setReviews] = useState<ProductReview[]>(() => shopEaseApi.loadReviews());
  const [users, setUsers] = useState<User[]>(() => shopEaseApi.loadUsers());
  const [orders, setOrders] = useState<Order[]>(() => shopEaseApi.loadOrders());
  const [cart, setCart] = useState<CartItem[]>(() => shopEaseApi.loadCart());
  const [sessionUserId, setSessionUserId] = useState<number | null>(() =>
    shopEaseApi.loadSessionUserId()
  );
  const [activePromoCode, setActivePromoCode] = useState<string | null>(() =>
    shopEaseApi.loadActivePromo()
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    shopEaseApi.saveProducts(products);
  }, [products]);

  useEffect(() => {
    shopEaseApi.saveReviews(reviews);
  }, [reviews]);

  useEffect(() => {
    shopEaseApi.saveUsers(users);
  }, [users]);

  useEffect(() => {
    shopEaseApi.saveOrders(orders);
  }, [orders]);

  useEffect(() => {
    shopEaseApi.saveCart(cart);
  }, [cart]);

  useEffect(() => {
    shopEaseApi.saveSessionUserId(sessionUserId);
  }, [sessionUserId]);

  useEffect(() => {
    shopEaseApi.saveActivePromo(activePromoCode);
  }, [activePromoCode]);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (message: string, tone: ToastMessage['tone'] = 'success') => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3200);
    },
    [dismissToast]
  );

  const navigate = useCallback((next: AppRoute) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const currentUser = useMemo(
    () => users.find((u) => u.id === sessionUserId) ?? null,
    [users, sessionUserId]
  );

  const cartItemCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(() => {
    return +cart
      .reduce((sum, item) => {
        const product = products.find((p) => p.id === item.product_id);
        return sum + (product ? product.price * item.quantity : 0);
      }, 0)
      .toFixed(2);
  }, [cart, products]);

  const cartTotals = useMemo(
    () => shopEaseApi.computeCartTotals(cartSubtotal, activePromoCode),
    [cartSubtotal, activePromoCode]
  );

  const addToCart = useCallback(
    (productId: number, quantity = 1, variant?: string) => {
      const product = products.find((p) => p.id === productId);
      if (!product) return;
      if (product.stock <= 0) {
        pushToast(`${product.name} is currently out of stock.`, 'error');
        return;
      }
      const chosenVariant = variant || product.variants[0] || 'Standard';
      const id = `${productId}::${chosenVariant}`;

      setCart((prev) => {
        const existing = prev.find((item) => item.id === id);
        if (existing) {
          const nextQty = Math.min(product.stock, existing.quantity + quantity);
          return prev.map((item) => (item.id === id ? { ...item, quantity: nextQty } : item));
        }
        return [
          ...prev,
          { id, product_id: productId, variant: chosenVariant, quantity: Math.min(product.stock, quantity) },
        ];
      });
      pushToast(`Added ${product.name} to cart`, 'success');
    },
    [products, pushToast]
  );

  const updateCartQuantity = useCallback(
    (cartItemId: string, quantity: number) => {
      setCart((prev) => {
        const target = prev.find((item) => item.id === cartItemId);
        if (!target) return prev;
        if (quantity <= 0) {
          return prev.filter((item) => item.id !== cartItemId);
        }
        const product = products.find((p) => p.id === target.product_id);
        const maxStock = product ? product.stock : 99;
        const clamped = Math.min(maxStock, quantity);
        return prev.map((item) => (item.id === cartItemId ? { ...item, quantity: clamped } : item));
      });
    },
    [products]
  );

  const removeFromCart = useCallback(
    (cartItemId: string) => {
      setCart((prev) => prev.filter((item) => item.id !== cartItemId));
      pushToast('Item removed from cart', 'info');
    },
    [pushToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setActivePromoCode(null);
  }, []);

  const applyPromoCode = useCallback(
    (rawCode: string): { ok: boolean; message: string } => {
      const code = rawCode.trim().toUpperCase();
      if (!code) {
        return { ok: false, message: 'Enter a promo code.' };
      }
      const promo = shopEaseApi.getPromoCodes().find((p) => p.code === code);
      if (!promo) {
        return { ok: false, message: 'Invalid promo code. Try EASE10 or WELCOME20.' };
      }
      if (cartSubtotal < promo.min_subtotal) {
        return {
          ok: false,
          message: `${promo.code} requires a subtotal of at least ${shopEaseApi.formatCurrency(promo.min_subtotal)}.`,
        };
      }
      setActivePromoCode(promo.code);
      pushToast(`Applied ${promo.code} (${promo.discount_percent}% off)`, 'success');
      return { ok: true, message: `${promo.code} applied — ${promo.description}` };
    },
    [cartSubtotal, pushToast]
  );

  const removePromoCode = useCallback(() => {
    setActivePromoCode(null);
    pushToast('Promo code removed', 'info');
  }, [pushToast]);

  const login = useCallback(
    (email: string, password: string): { ok: boolean; message: string } => {
      const normalized = email.trim().toLowerCase();
      const user = users.find((u) => u.email.toLowerCase() === normalized);
      if (!user) {
        return { ok: false, message: 'No account found with that email address.' };
      }
      if (!user.is_active) {
        return { ok: false, message: 'This account has been deactivated. Contact support.' };
      }
      if (user.password_hash !== simpleLocalHash(password)) {
        return { ok: false, message: 'Incorrect password. Please try again.' };
      }
      setSessionUserId(user.id);
      pushToast(`Welcome back, ${user.full_name}`, 'success');
      return { ok: true, message: 'Signed in successfully.' };
    },
    [users, pushToast]
  );

  const register = useCallback(
    (payload: {
      full_name: string;
      email: string;
      phone: string;
      password: string;
    }): { ok: boolean; message: string } => {
      const normalized = payload.email.trim().toLowerCase();
      if (users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, message: 'An account with this email already exists.' };
      }
      const nextId = users.reduce((max, u) => Math.max(max, u.id), 0) + 1;
      const newUser: User = {
        id: nextId,
        email: normalized,
        full_name: payload.full_name.trim(),
        phone: payload.phone.trim(),
        role: 'customer',
        is_active: true,
        password_hash: simpleLocalHash(payload.password),
        created_at: new Date().toISOString(),
      };
      setUsers((prev) => [...prev, newUser]);
      setSessionUserId(newUser.id);
      pushToast(`Account created — welcome, ${newUser.full_name}!`, 'success');
      return { ok: true, message: 'Account created.' };
    },
    [users, pushToast]
  );

  const logout = useCallback(() => {
    setSessionUserId(null);
    pushToast('Signed out of ShopEase', 'info');
    if (route.name === 'admin') {
      navigate({ name: 'home' });
    }
  }, [navigate, pushToast, route.name]);

  const placeOrder = useCallback(
    (payload: {
      shipping_address: ShippingAddress;
      payment_method: PaymentMethod;
    }): Order => {
      const nextOrderId = orders.reduce((max, o) => Math.max(max, o.id), 0) + 1;
      const orderNum = `SE-2026-${1040 + nextOrderId}`;
      const now = new Date().toISOString();

      const items = cart
        .map((c, idx) => {
          const product = products.find((p) => p.id === c.product_id);
          if (!product) return null;
          return {
            id: nextOrderId * 100 + idx + 1,
            order_id: nextOrderId,
            product_id: product.id,
            product_name: product.name,
            product_brand: product.brand,
            variant: c.variant,
            unit_price: product.price,
            quantity: c.quantity,
            line_total: +(product.price * c.quantity).toFixed(2),
            image_url: product.image_url,
            artwork_variant: product.artwork_variant,
            artwork_accent: product.artwork_accent,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      const newOrder: Order = {
        id: nextOrderId,
        order_number: orderNum,
        user_id: currentUser?.id ?? null,
        customer_name: payload.shipping_address.full_name,
        customer_email: payload.shipping_address.email,
        status: 'Processing',
        payment_method: payload.payment_method,
        payment_status: payload.payment_method === 'cod' ? 'Pending COD' : 'Paid',
        subtotal: cartTotals.subtotal,
        discount: cartTotals.discount,
        promo_code: cartTotals.appliedPromo?.code ?? null,
        shipping_cost: cartTotals.shipping,
        tax: cartTotals.tax,
        total_amount: cartTotals.total,
        shipping_address: payload.shipping_address,
        items,
        created_at: now,
        updated_at: now,
      };

      setOrders((prev) => [newOrder, ...prev]);

      // Decrement inventory stock for ordered items
      setProducts((prev) =>
        prev.map((prod) => {
          const bought = items.filter((it) => it.product_id === prod.id);
          if (bought.length === 0) return prod;
          const totalQty = bought.reduce((sum, it) => sum + it.quantity, 0);
          return {
            ...prod,
            stock: Math.max(0, prod.stock - totalQty),
            updated_at: now,
          };
        })
      );

      clearCart();
      pushToast(`Order ${orderNum} placed successfully!`, 'success');
      return newOrder;
    },
    [cart, cartTotals, clearCart, currentUser, orders, products, pushToast]
  );

  const addReview = useCallback(
    (payload: {
      product_id: number;
      rating: number;
      title: string;
      comment: string;
      author_name: string;
    }) => {
      const nextId = reviews.reduce((max, r) => Math.max(max, r.id), 0) + 1;
      const newReview: ProductReview = {
        id: nextId,
        product_id: payload.product_id,
        user_id: currentUser?.id ?? null,
        author_name: payload.author_name.trim(),
        rating: payload.rating,
        title: payload.title.trim(),
        comment: payload.comment.trim(),
        verified_purchase: Boolean(currentUser),
        created_at: new Date().toISOString(),
      };
      setReviews((prev) => [newReview, ...prev]);

      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== payload.product_id) return p;
          const nextCount = p.review_count + 1;
          const nextRating = +((p.rating * p.review_count + payload.rating) / nextCount).toFixed(1);
          return { ...p, rating: nextRating, review_count: nextCount };
        })
      );
      pushToast('Thank you for reviewing this product!', 'success');
    },
    [currentUser, pushToast, reviews]
  );

  const createProduct = useCallback(
    (input: ProductInput) => {
      const cat = categories.find((c) => c.slug === input.category_slug) ?? categories[0];
      const nextId = products.reduce((max, p) => Math.max(max, p.id), 100) + 1;
      const now = new Date().toISOString();
      const slug = input.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      const defaultArtwork: Record<Product['category_slug'], Product['artwork_variant']> = {
        electronics: 'earbuds',
        mobiles: 'tablet',
        laptops: 'keyboard',
        fashion: 'jacket',
        shoes: 'photo',
        accessories: 'smartwatch',
        'home-appliances': 'air-purifier',
      };

      const newProduct: Product = {
        id: nextId,
        sku: input.sku || `SE-${cat.slug.slice(0, 3).toUpperCase()}-${nextId}`,
        name: input.name.trim(),
        slug: `${slug}-${nextId}`,
        brand: input.brand.trim(),
        category_id: cat.id,
        category_slug: cat.slug,
        category_name: cat.name,
        description: input.description.trim(),
        price: input.price,
        original_price: input.original_price >= input.price ? input.original_price : input.price,
        stock: input.stock,
        rating: 4.8,
        review_count: 1,
        image_url:
          cat.slug === 'shoes'
            ? '/src/assets/images/prod_fashion_sneakers_1798612668639.jpg'
            : null,
        artwork_variant: input.artwork_variant ?? defaultArtwork[cat.slug],
        artwork_accent: input.artwork_accent ?? '#2563EB',
        variants: input.variants.length > 0 ? input.variants : ['Standard'],
        specs: [
          { label: 'SKU', value: input.sku || `SE-${cat.slug.slice(0, 3).toUpperCase()}-${nextId}` },
          { label: 'Brand', value: input.brand.trim() },
          { label: 'Warranty', value: '12-month manufacturer coverage' },
        ],
        is_featured: input.is_featured,
        is_bestseller: input.is_bestseller,
        is_new_arrival: input.is_new_arrival,
        created_at: now,
        updated_at: now,
      };
      setProducts((prev) => [newProduct, ...prev]);
      pushToast(`Created product "${newProduct.name}"`, 'success');
    },
    [categories, products, pushToast]
  );

  const updateProduct = useCallback(
    (id: number, input: Partial<ProductInput>) => {
      const now = new Date().toISOString();
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== id) return p;
          const cat = input.category_slug
            ? categories.find((c) => c.slug === input.category_slug) ?? null
            : null;
          return {
            ...p,
            ...input,
            category_id: cat ? cat.id : p.category_id,
            category_slug: cat ? cat.slug : p.category_slug,
            category_name: cat ? cat.name : p.category_name,
            updated_at: now,
          };
        })
      );
      pushToast('Product updated', 'success');
    },
    [categories, pushToast]
  );

  const deleteProduct = useCallback(
    (id: number) => {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setCart((prev) => prev.filter((c) => c.product_id !== id));
      pushToast('Product deleted', 'info');
    },
    [pushToast]
  );

  const updateOrderStatus = useCallback(
    (orderId: number, status: OrderStatus) => {
      const now = new Date().toISOString();
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status,
                payment_status: status === 'Delivered' ? 'Paid' : o.payment_status,
                updated_at: now,
              }
            : o
        )
      );
      pushToast(`Order status updated to ${status}`, 'success');
    },
    [pushToast]
  );

  const toggleUserActive = useCallback(
    (userId: number) => {
      setUsers((prev) =>
        prev.map((u) => (u.id === userId && u.role !== 'admin' ? { ...u, is_active: !u.is_active } : u))
      );
      pushToast('Customer account status updated', 'info');
    },
    [pushToast]
  );

  const value: StoreContextValue = {
    route,
    navigate,
    categories,
    products,
    reviews,
    users,
    orders,
    cart,
    currentUser,
    activePromoCode,
    searchQuery,
    setSearchQuery,
    cartItemCount,
    cartSubtotal,
    cartTotals,
    toasts,
    dismissToast,
    pushToast,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    applyPromoCode,
    removePromoCode,
    login,
    register,
    logout,
    placeOrder,
    addReview,
    createProduct,
    updateProduct,
    deleteProduct,
    updateOrderStatus,
    toggleUserActive,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

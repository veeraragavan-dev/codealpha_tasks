import {
  SEED_CATEGORIES,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_PROMO_CODES,
  SEED_REVIEWS,
  SEED_USERS,
} from '../data/seed';
import type {
  CartItem,
  Category,
  Order,
  Product,
  ProductReview,
  PromoCode,
  User,
} from '../types/models';

/**
 * Storage keys designed for effortless replacement with Django REST Framework
 * endpoints (e.g. GET /api/products/, POST /api/orders/, POST /api/auth/token/).
 */
const KEYS = {
  PRODUCTS: 'shopease_v2_products',
  ORDERS: 'shopease_v2_orders',
  USERS: 'shopease_v1_users',
  REVIEWS: 'shopease_v2_reviews',
  CART: 'shopease_v2_cart',
  SESSION_USER_ID: 'shopease_v1_session_user_id',
  PROMO: 'shopease_v1_active_promo',
} as const;

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJSON<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export const shopEaseApi = {
  getCategories(): Category[] {
    return SEED_CATEGORIES;
  },

  getPromoCodes(): PromoCode[] {
    return SEED_PROMO_CODES;
  },

  loadProducts(): Product[] {
    const stored = readJSON<Product[] | null>(KEYS.PRODUCTS, null);
    if (!stored || stored.length === 0) {
      writeJSON(KEYS.PRODUCTS, SEED_PRODUCTS);
      return SEED_PRODUCTS;
    }
    const existingSkus = new Set(stored.map((p) => p.sku));
    const missing = SEED_PRODUCTS.filter((p) => !existingSkus.has(p.sku));
    if (missing.length > 0) {
      const merged = [...stored, ...missing];
      writeJSON(KEYS.PRODUCTS, merged);
      return merged;
    }
    return stored;
  },

  saveProducts(products: Product[]): void {
    writeJSON(KEYS.PRODUCTS, products);
  },

  loadOrders(): Order[] {
    const stored = readJSON<Order[] | null>(KEYS.ORDERS, null);
    if (!stored) {
      writeJSON(KEYS.ORDERS, SEED_ORDERS);
      return SEED_ORDERS;
    }
    return stored;
  },

  saveOrders(orders: Order[]): void {
    writeJSON(KEYS.ORDERS, orders);
  },

  loadUsers(): User[] {
    const stored = readJSON<User[] | null>(KEYS.USERS, null);
    if (!stored || stored.length === 0) {
      writeJSON(KEYS.USERS, SEED_USERS);
      return SEED_USERS;
    }
    return stored;
  },

  saveUsers(users: User[]): void {
    writeJSON(KEYS.USERS, users);
  },

  loadReviews(): ProductReview[] {
    const stored = readJSON<ProductReview[] | null>(KEYS.REVIEWS, null);
    if (!stored) {
      writeJSON(KEYS.REVIEWS, SEED_REVIEWS);
      return SEED_REVIEWS;
    }
    return stored;
  },

  saveReviews(reviews: ProductReview[]): void {
    writeJSON(KEYS.REVIEWS, reviews);
  },

  loadCart(): CartItem[] {
    return readJSON<CartItem[]>(KEYS.CART, []);
  },

  saveCart(cart: CartItem[]): void {
    writeJSON(KEYS.CART, cart);
  },

  loadSessionUserId(): number | null {
    return readJSON<number | null>(KEYS.SESSION_USER_ID, null);
  },

  saveSessionUserId(userId: number | null): void {
    writeJSON(KEYS.SESSION_USER_ID, userId);
  },

  loadActivePromo(): string | null {
    return readJSON<string | null>(KEYS.PROMO, null);
  },

  saveActivePromo(code: string | null): void {
    writeJSON(KEYS.PROMO, code);
  },

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(amount);
  },

  computeDiscountPercent(price: number, originalPrice: number): number {
    if (!originalPrice || originalPrice <= price) return 0;
    return Math.round(((originalPrice - price) / originalPrice) * 100);
  },

  computeCartTotals(subtotal: number, promoCode: string | null) {
    const promo = promoCode
      ? SEED_PROMO_CODES.find((p) => p.code === promoCode.toUpperCase())
      : undefined;
    const discount =
      promo && subtotal >= promo.min_subtotal
        ? +(subtotal * (promo.discount_percent / 100)).toFixed(2)
        : 0;
    const afterDiscount = Math.max(0, subtotal - discount);
    const shipping = subtotal === 0 ? 0 : afterDiscount >= 99 ? 0 : 9.99;
    const tax = +(afterDiscount * 0.08).toFixed(2);
    const total = +(afterDiscount + shipping + tax).toFixed(2);
    return { subtotal, discount, shipping, tax, total, appliedPromo: discount > 0 ? promo ?? null : null };
  },
};

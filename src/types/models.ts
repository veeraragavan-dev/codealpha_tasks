/**
 * Normalized SQLite / PostgreSQL-ready data structures matching
 * future Django REST Framework (DRF) models and serializers.
 */

export type CategorySlug =
  | 'electronics'
  | 'mobiles'
  | 'laptops'
  | 'fashion'
  | 'shoes'
  | 'accessories'
  | 'home-appliances';

export type OrderStatus =
  | 'Pending'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod = 'card' | 'upi' | 'cod';

export type UserRole = 'customer' | 'admin';

export type ArtworkVariant =
  | 'photo'
  | 'earbuds'
  | 'smartwatch'
  | 'tablet'
  | 'keyboard'
  | 'jacket'
  | 'hoodie'
  | 'backpack'
  | 'sunglasses'
  | 'air-purifier'
  | 'vacuum';

export interface Category {
  id: number;
  name: string;
  slug: CategorySlug;
  description: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductReview {
  id: number;
  product_id: number;
  user_id: number | null;
  author_name: string;
  rating: number;
  title: string;
  comment: string;
  verified_purchase: boolean;
  created_at: string;
}

export interface Product {
  id: number;
  sku: string;
  name: string;
  slug: string;
  brand: string;
  category_id: number;
  category_slug: CategorySlug;
  category_name: string;
  description: string;
  price: number;
  original_price: number;
  stock: number;
  rating: number;
  review_count: number;
  image_url: string | null;
  artwork_variant: ArtworkVariant;
  artwork_accent: string;
  variants: string[];
  specs: ProductSpec[];
  is_featured: boolean;
  is_bestseller: boolean;
  is_new_arrival: boolean;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: number;
  email: string;
  full_name: string;
  phone: string;
  role: UserRole;
  is_active: boolean;
  password_hash: string; // Stored hashed locally; replace with Django auth/JWT on backend
  created_at: string;
}

export interface CartItem {
  id: string; // Composite key: `${product_id}::${variant}`
  product_id: number;
  variant: string;
  quantity: number;
}

export interface ShippingAddress {
  full_name: string;
  email: string;
  phone: string;
  street_address: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  product_name: string;
  product_brand: string;
  variant: string;
  unit_price: number;
  quantity: number;
  line_total: number;
  image_url: string | null;
  artwork_variant: ArtworkVariant;
  artwork_accent: string;
}

export interface Order {
  id: number;
  order_number: string; // e.g. SE-2026-1042
  user_id: number | null;
  customer_name: string;
  customer_email: string;
  status: OrderStatus;
  payment_method: PaymentMethod;
  payment_status: 'Paid' | 'Pending COD';
  subtotal: number;
  discount: number;
  promo_code: string | null;
  shipping_cost: number;
  tax: number;
  total_amount: number;
  shipping_address: ShippingAddress;
  items: OrderItem[];
  created_at: string;
  updated_at: string;
}

export interface PromoCode {
  code: string;
  discount_percent: number;
  description: string;
  min_subtotal: number;
}

export type AppRoute =
  | { name: 'home' }
  | { name: 'catalog'; category?: CategorySlug | 'all'; query?: string; collection?: 'featured' | 'bestsellers' | 'new' | 'all' }
  | { name: 'product'; productId: number }
  | { name: 'cart' }
  | { name: 'checkout' }
  | { name: 'order-confirmation'; orderNumber: string }
  | { name: 'orders' }
  | { name: 'auth'; mode: 'login' | 'register' | 'forgot' }
  | { name: 'admin'; tab?: 'overview' | 'products' | 'orders' | 'customers' };

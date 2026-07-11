export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  image_url: string | null;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  description: string;
  category_id: string | null;
  brand: string | null;
  price: number;
  discount: number;
  stock: number;
  rating: number;
  images: string[];
  specifications: Record<string, string>;
  featured: boolean;
  created_at: string;
  category?: Category | null;
}

export interface CartItem {
  id: string;
  product_id: string;
  quantity: number;
  product: Product;
}

export interface WishlistItem {
  id: string;
  product_id: string;
  product: Product;
}

export interface Address {
  full_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
  zip_code: string;
}

export type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export interface OrderItem {
  id: string;
  product_id: string | null;
  title_snapshot: string;
  image_snapshot: string | null;
  price_snapshot: number;
  quantity: number;
}

export interface Order {
  id: string;
  user_id: string;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  payment_status: PaymentStatus;
  shipping_address: Address;
  created_at: string;
  order_items?: OrderItem[];
}

export interface Review {
  id: string;
  user_id: string;
  product_id: string;
  rating: number;
  comment: string;
  created_at: string;
  profile?: { name: string | null } | null;
}

export interface Profile {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  address: Address | null;
  avatar_url: string | null;
}

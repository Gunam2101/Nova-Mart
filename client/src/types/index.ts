export type ProductCategory =
  | 'Electronics'
  | 'Home & Living'
  | 'Fashion'
  | 'Accessories'
  | 'Workspace';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number; // Stored in INR
  image: string;
  category: ProductCategory;
  rating: number;
  stock: number;
  featured?: boolean;
  trending?: boolean;
  newArrival?: boolean;
  createdAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface CustomerDetails {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export type OrderStatus = 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED';

export interface Order {
  orderId: string;
  customer: CustomerDetails;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  status: OrderStatus;
  paymentMethod: 'MOCK_PAYMENT';
  createdAt: string;
}

export type ToastVariant = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

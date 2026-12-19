export interface CustomerDetails {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface CreateOrderItemInput {
  productId: string;
  quantity: number;
}

export interface CreateOrderInput {
  customer: CustomerDetails;
  items: CreateOrderItemInput[];
  idempotencyKey?: string;
}

export interface OrderItemSummary {
  productId: string;
  name: string;
  image: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export type OrderStatus = 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED';

export interface OrderSummary {
  orderId: string;
  customer: CustomerDetails;
  items: OrderItemSummary[];
  subtotal: number;
  shippingFee: number;
  total: number;
  status: OrderStatus;
  paymentMethod: 'MOCK_PAYMENT';
  createdAt: string;
}

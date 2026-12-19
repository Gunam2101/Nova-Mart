import type { CustomerDetails, Order, Product } from '../types';

export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim().replace(/\/+$/, '') ||
  '/api';

export interface ApiValidationDetail {
  field: string;
  message: string;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: ApiValidationDetail[];
  public readonly isNetworkError: boolean;

  constructor(
    message: string,
    options: {
      status?: number;
      code?: string;
      details?: ApiValidationDetail[];
      isNetworkError?: boolean;
    } = {},
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = options.status ?? 500;
    this.code = options.code ?? 'API_ERROR';
    this.details = options.details;
    this.isNetworkError = options.isNetworkError ?? false;
  }
}

interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
}

interface ApiFailureResponse {
  success: false;
  error?: {
    message?: string;
    code?: string;
    details?: ApiValidationDetail[];
  };
}

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${path}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new ApiError(
      'Unable to connect to the NOVA MART server. Please verify the backend is running and try again.',
      {
        status: 0,
        code: 'NETWORK_ERROR',
        isNetworkError: true,
      },
    );
  }

  let payload: ApiSuccessResponse<T> | ApiFailureResponse | null = null;
  try {
    payload = (await response.json()) as ApiSuccessResponse<T> | ApiFailureResponse;
  } catch {
    throw new ApiError('Received an invalid response from the server.', {
      status: response.status,
      code: 'INVALID_RESPONSE',
    });
  }

  if (!response.ok || !payload || !payload.success) {
    const failure = payload as ApiFailureResponse | null;
    throw new ApiError(
      failure?.error?.message ?? `Request failed with status ${response.status}.`,
      {
        status: response.status,
        code: failure?.error?.code ?? 'API_ERROR',
        details: failure?.error?.details,
      },
    );
  }

  return payload.data;
}

export interface ProductQueryParams {
  search?: string;
  category?: string;
  sort?: string;
}

/**
 * Fetches products from GET /api/products with optional search, category, and sort filters.
 */
export async function fetchProducts(params: ProductQueryParams = {}): Promise<Product[]> {
  const query = new URLSearchParams();
  if (params.search?.trim()) {
    query.set('search', params.search.trim());
  }
  if (params.category && params.category !== 'All') {
    query.set('category', params.category);
  }
  if (params.sort && params.sort !== 'featured') {
    query.set('sort', params.sort);
  }

  const queryString = query.toString();
  const path = queryString ? `/products?${queryString}` : '/products';
  const data = await apiRequest<{ count: number; products: Product[] }>(path);
  return data.products;
}

/**
 * Fetches a single product from GET /api/products/:id.
 */
export async function fetchProductById(id: string): Promise<Product> {
  const data = await apiRequest<{ product: Product }>(
    `/products/${encodeURIComponent(id)}`,
  );
  return data.product;
}

export interface CreateOrderRequestPayload {
  customer: CustomerDetails;
  items: Array<{ productId: string; quantity: number }>;
}

/**
 * Submits an order to POST /api/orders. Prices and totals are calculated on the server.
 */
export async function createOrderApi(
  payload: CreateOrderRequestPayload,
  idempotencyKey?: string,
): Promise<Order> {
  const headers: Record<string, string> = {};
  if (idempotencyKey) {
    headers['Idempotency-Key'] = idempotencyKey;
  }

  const data = await apiRequest<{ order: Order }>('/orders', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  return data.order;
}

/**
 * Loads an order summary from GET /api/orders/:id.
 */
export async function fetchOrderById(orderId: string): Promise<Order> {
  const data = await apiRequest<{ order: Order }>(
    `/orders/${encodeURIComponent(orderId)}`,
  );
  return data.order;
}

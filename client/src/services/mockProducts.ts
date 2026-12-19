import type { Product, ProductCategory } from '../types';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Electronics',
  'Home & Living',
  'Fashion',
  'Accessories',
  'Workspace',
];

/**
 * Curated mock product catalog for NOVA MART (India Edition).
 * Prices are in INR (₹) and will be replaced by MongoDB records in Phase 8.
 */
export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'nm-elec-01',
    name: 'Aether Studio Wireless Headphones',
    description:
      'Active noise-cancelling over-ear headphones with 40-hour battery life, USB-C fast charging, and memory-foam ear cushions tuned for clear vocals and deep bass.',
    price: 4999,
    image:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    category: 'Electronics',
    rating: 4.8,
    stock: 18,
    featured: true,
    trending: true,
    newArrival: false,
    createdAt: '2026-11-10T10:00:00Z',
  },
  {
    id: 'nm-work-01',
    name: 'Kanso Aluminium Laptop Stand',
    description:
      'Precision-milled anodized aluminium riser that elevates laptops by 15 cm for ergonomic posture. Includes ventilated cooling cutouts and anti-slip silicone pads.',
    price: 1699,
    image:
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=80',
    category: 'Workspace',
    rating: 4.7,
    stock: 25,
    featured: true,
    trending: false,
    newArrival: true,
    createdAt: '2026-12-02T09:30:00Z',
  },
  {
    id: 'nm-home-01',
    name: 'Terra Stoneware Pour-Over Kettle',
    description:
      'Matte-finished 800 ml stainless steel gooseneck kettle with walnut handle, engineered for steady water flow during morning filter coffee and chai brewing.',
    price: 2499,
    image:
      'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=900&q=80',
    category: 'Home & Living',
    rating: 4.6,
    stock: 12,
    featured: true,
    trending: true,
    newArrival: false,
    createdAt: '2026-11-18T11:15:00Z',
  },
  {
    id: 'nm-fash-01',
    name: 'Monsoon Waxed Canvas Backpack',
    description:
      'Water-resistant 22L everyday commuter backpack with a padded 16-inch laptop sleeve, YKK zippers, and breathable mesh back panel suited for Indian monsoons.',
    price: 3299,
    image:
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
    category: 'Fashion',
    rating: 4.7,
    stock: 14,
    featured: true,
    trending: true,
    newArrival: true,
    createdAt: '2026-12-05T08:00:00Z',
  },
  {
    id: 'nm-elec-02',
    name: 'Pulse Mechanical Keyboard 75%',
    description:
      'Compact 75% hot-swappable mechanical keyboard with tactile brown switches, PBT keycaps, and multi-device Bluetooth 5.2 + wired USB-C connectivity.',
    price: 5499,
    image:
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80',
    category: 'Electronics',
    rating: 4.9,
    stock: 9,
    featured: false,
    trending: true,
    newArrival: true,
    createdAt: '2026-12-08T14:20:00Z',
  },
  {
    id: 'nm-acc-01',
    name: 'Chrono Minimalist Analog Watch',
    description:
      '40mm brushed steel case with sapphire-coated mineral glass, Japanese quartz movement, and quick-release genuine leather strap.',
    price: 3999,
    image:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
    category: 'Accessories',
    rating: 4.5,
    stock: 11,
    featured: false,
    trending: false,
    newArrival: true,
    createdAt: '2026-12-01T12:00:00Z',
  },
  {
    id: 'nm-home-02',
    name: 'Loom Handwoven Cotton Throw',
    description:
      '100% breathable combed Indian cotton throw blanket (150 x 220 cm) woven in neutral herringbone weave. Ideal for sofas and AC bedrooms.',
    price: 1299,
    image:
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80',
    category: 'Home & Living',
    rating: 4.4,
    stock: 22,
    featured: false,
    trending: false,
    newArrival: false,
    createdAt: '2026-10-28T07:45:00Z',
  },
  {
    id: 'nm-work-02',
    name: 'Halo Architectural Desk Lamp',
    description:
      'Stepless dimming LED task lamp with warm-to-daylight colour temperature (2700K–5500K), weighted base, and glare-free optical diffuser.',
    price: 2199,
    image:
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
    category: 'Workspace',
    rating: 4.6,
    stock: 16,
    featured: false,
    trending: true,
    newArrival: false,
    createdAt: '2026-11-22T16:10:00Z',
  },
  {
    id: 'nm-acc-02',
    name: 'Nomad Insulated Steel Flask 750ml',
    description:
      'Double-wall vacuum insulated 304 stainless steel bottle that keeps water cold for 24 hours or masala chai piping hot for 12 hours.',
    price: 899,
    image:
      'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80',
    category: 'Accessories',
    rating: 4.7,
    stock: 34,
    featured: false,
    trending: false,
    newArrival: false,
    createdAt: '2026-10-19T13:00:00Z',
  },
  {
    id: 'nm-fash-02',
    name: 'Solstice Polarized Sunglasses',
    description:
      'Lightweight bio-acetate frames fitted with UV400 polarized lenses to cut harsh highway and afternoon glare. Includes hard microfibre case.',
    price: 1799,
    image:
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=900&q=80',
    category: 'Fashion',
    rating: 4.3,
    stock: 4,
    featured: false,
    trending: false,
    newArrival: true,
    createdAt: '2026-12-09T10:30:00Z',
  },
  {
    id: 'nm-elec-03',
    name: 'Volt 65W GaN Fast Charger',
    description:
      'Compact 3-port GaN wall adapter with dual USB-C PD and USB-A ports, BIS certified for Indian voltage fluctuations with surge protection.',
    price: 2299,
    image:
      'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=80',
    category: 'Electronics',
    rating: 4.8,
    stock: 0,
    featured: false,
    trending: false,
    newArrival: false,
    createdAt: '2026-10-12T09:00:00Z',
  },
  {
    id: 'nm-work-03',
    name: 'Felt Merino Desk Mat (90 x 40 cm)',
    description:
      'Soft wool-blend felt desk pad that protects wooden surfaces, dampens keyboard acoustics, and keeps mouse tracking smooth.',
    price: 949,
    image:
      'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=900&q=80',
    category: 'Workspace',
    rating: 4.5,
    stock: 20,
    featured: false,
    trending: false,
    newArrival: false,
    createdAt: '2026-11-04T15:40:00Z',
  },
];

export function getMockProductById(id: string): Product | undefined {
  return MOCK_PRODUCTS.find((product) => product.id === id);
}

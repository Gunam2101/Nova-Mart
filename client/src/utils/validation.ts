import type { CustomerDetails } from '../types';

export type CheckoutFormErrors = Partial<Record<keyof CustomerDetails, string>>;

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INDIAN_PHONE_REGEX = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;
const INDIAN_PINCODE_REGEX = /^[1-9]\d{5}$/;

/**
 * Validates customer and Indian delivery address fields for checkout.
 * Returns a map of field-specific human-readable error messages.
 */
export function validateCheckoutForm(data: CustomerDetails): CheckoutFormErrors {
  const errors: CheckoutFormErrors = {};

  if (!data.name.trim() || data.name.trim().length < 2) {
    errors.name = 'Please enter your full name (at least 2 characters).';
  }

  if (!data.email.trim() || !EMAIL_REGEX.test(data.email.trim())) {
    errors.email = 'Please enter a valid email address (e.g., ananya@example.com).';
  }

  const normalizedPhone = data.phone.trim().replace(/\s+/g, '');
  if (!normalizedPhone || !INDIAN_PHONE_REGEX.test(normalizedPhone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number (starting with 6–9).';
  }

  if (!data.address.trim() || data.address.trim().length < 8) {
    errors.address = 'Please enter a complete street/house delivery address.';
  }

  if (!data.city.trim() || data.city.trim().length < 2) {
    errors.city = 'Please enter your city or town.';
  }

  if (!data.state.trim()) {
    errors.state = 'Please select your state or union territory.';
  }

  if (!data.pincode.trim() || !INDIAN_PINCODE_REGEX.test(data.pincode.trim())) {
    errors.pincode = 'Enter a valid 6-digit Indian pincode (e.g., 560001).';
  }

  return errors;
}

import { describe, expect, it } from 'vitest';
import type { CustomerDetails } from '../types';
import { validateCheckoutForm } from '../utils/validation';

const validCustomer: CustomerDetails = {
  name: 'Ananya Deshmukh',
  email: 'ananya.deshmukh@example.in',
  phone: '9876543210',
  address: '42 Indiranagar 100 Feet Road, HAL 2nd Stage',
  city: 'Bengaluru',
  state: 'Karnataka',
  pincode: '560038',
};

describe('validateCheckoutForm', () => {
  it('accepts valid Indian customer and delivery details', () => {
    const errors = validateCheckoutForm(validCustomer);
    expect(errors).toEqual({});
  });

  it('rejects empty required fields with helpful error messages', () => {
    const errors = validateCheckoutForm({
      name: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      state: '',
      pincode: '',
    });

    expect(errors.name).toBeTruthy();
    expect(errors.email).toBeTruthy();
    expect(errors.phone).toBeTruthy();
    expect(errors.address).toBeTruthy();
    expect(errors.city).toBeTruthy();
    expect(errors.state).toBeTruthy();
    expect(errors.pincode).toBeTruthy();
  });

  it('rejects invalid email formats', () => {
    expect(validateCheckoutForm({ ...validCustomer, email: 'not-an-email' }).email).toBeTruthy();
    expect(validateCheckoutForm({ ...validCustomer, email: 'user@domain' }).email).toBeTruthy();
    expect(validateCheckoutForm({ ...validCustomer, email: 'user@domain.c' }).email).toBeTruthy();
  });

  it('validates Indian mobile numbers with and without +91 prefix', () => {
    expect(validateCheckoutForm({ ...validCustomer, phone: '9876543210' }).phone).toBeUndefined();
    expect(validateCheckoutForm({ ...validCustomer, phone: '+919876543210' }).phone).toBeUndefined();
    expect(validateCheckoutForm({ ...validCustomer, phone: '+91 9876543210' }).phone).toBeUndefined();
    expect(validateCheckoutForm({ ...validCustomer, phone: '+91-6123456789' }).phone).toBeUndefined();

    expect(validateCheckoutForm({ ...validCustomer, phone: '5876543210' }).phone).toBeTruthy();
    expect(validateCheckoutForm({ ...validCustomer, phone: '98765' }).phone).toBeTruthy();
    expect(validateCheckoutForm({ ...validCustomer, phone: '98765432109' }).phone).toBeTruthy();
  });

  it('validates 6-digit Indian PIN codes', () => {
    expect(validateCheckoutForm({ ...validCustomer, pincode: '560001' }).pincode).toBeUndefined();
    expect(validateCheckoutForm({ ...validCustomer, pincode: '110001' }).pincode).toBeUndefined();

    expect(validateCheckoutForm({ ...validCustomer, pincode: '060001' }).pincode).toBeTruthy();
    expect(validateCheckoutForm({ ...validCustomer, pincode: '56001' }).pincode).toBeTruthy();
    expect(validateCheckoutForm({ ...validCustomer, pincode: '56000A' }).pincode).toBeTruthy();
  });

  it('requires selecting a state', () => {
    const errors = validateCheckoutForm({ ...validCustomer, state: '   ' });
    expect(errors.state).toBeTruthy();
  });
});

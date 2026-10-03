// Server functions for account reads made by route loaders. Loaders run on the
// server during SSR, where `fetch('/api/...')` has neither an origin nor the
// visitor's cookies, so these read the session directly instead.
import { createServerFn } from '@tanstack/react-start';
import { getCookie } from '@tanstack/react-start/server';
import {
  CUSTOMER_TOKEN_COOKIE,
  getCustomer,
} from '@/services/shopify/customer';

// Minimal session probe for the header menu — never returns the token.
export const getSessionCustomer = createServerFn({ method: 'GET' }).handler(
  async () => {
    const token = getCookie(CUSTOMER_TOKEN_COOKIE);
    if (!token) return null;

    const customer = await getCustomer(token, 0);
    if (!customer) return null;

    return {
      displayName: customer.displayName,
      email: customer.email,
      firstName: customer.firstName,
    };
  }
);

// Full profile with recent orders, for the order history page.
export const getAccountCustomer = createServerFn({ method: 'GET' }).handler(
  async () => {
    const token = getCookie(CUSTOMER_TOKEN_COOKIE);
    if (!token) return null;

    return getCustomer(token, 20);
  }
);

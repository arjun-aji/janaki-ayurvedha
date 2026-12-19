import type { Metadata } from 'next';
import { CheckoutClient } from '@/components/CheckoutClient';

export const metadata: Metadata = {
  title: 'Checkout',
  description:
    'Complete your delivery details and review your order summary at Janaki Ayurvedha Store.'
};

export default function CheckoutPage() {
  return <CheckoutClient />;
}

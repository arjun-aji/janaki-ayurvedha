import type { Metadata } from 'next';
import { CartClient } from '@/components/CartClient';

export const metadata: Metadata = {
  title: 'Shopping Bag',
  description: 'Review your selected Ayurvedic products before proceeding to checkout.'
};

export default function CartPage() {
  return <CartClient />;
}

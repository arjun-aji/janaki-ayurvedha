import type { Metadata } from 'next';
import { DedicatedOrdersClient } from '@/components/admin/DedicatedOrdersClient';

export const metadata: Metadata = {
  title: 'Orders Management | Admin CMS',
  robots: { index: false, follow: false }
};

export default function AdminOrdersPage() {
  return <DedicatedOrdersClient />;
}

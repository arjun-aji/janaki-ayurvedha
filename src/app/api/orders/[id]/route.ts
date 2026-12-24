import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import { handleCmsApiError } from '@/lib/apiUtils';
import { deleteOrder, updateOrder } from '@/lib/cmsStore';
import { OrderStatus } from '@/types/store';

const VALID_STATUSES: OrderStatus[] = [
  'pending',
  'confirmed',
  'packed',
  'shipped',
  'delivered',
  'cancelled'
];

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const patch = (await request.json()) as {
      status?: OrderStatus;
      trackingInfo?: string;
      adminNotes?: string;
    };

    if (patch.status && !VALID_STATUSES.includes(patch.status)) {
      return NextResponse.json({ error: 'Invalid order status.' }, { status: 400 });
    }

    const updated = await updateOrder(id, patch);
    if (!updated) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json({ order: updated });
  } catch (err) {
    return handleCmsApiError(err, 'Failed to update order.');
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const deleted = await deleteOrder(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json({ deleted: true });
  } catch (err) {
    return handleCmsApiError(err, 'Failed to delete order.');
  }
}

import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import { createOrder, getAllOrders } from '@/lib/cmsStore';
import { CheckoutFormData, OrderItem } from '@/types/store';

export async function GET() {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const orders = await getAllOrders();
  return NextResponse.json({ orders }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<CheckoutFormData> & {
      items?: OrderItem[];
    };

    if (
      !body.customerName?.trim() ||
      !body.phone?.trim() ||
      !body.address?.trim() ||
      !body.city?.trim() ||
      !body.pincode?.trim()
    ) {
      return NextResponse.json(
        { error: 'Customer name, phone, address, city, and pincode are required.' },
        { status: 400 }
      );
    }

    const items = Array.isArray(body.items) ? body.items : [];
    if (items.length === 0) {
      return NextResponse.json(
        { error: 'Your shopping bag is empty.' },
        { status: 400 }
      );
    }

    const sanitizedItems: OrderItem[] = items.map((item) => ({
      productId: String(item.productId || ''),
      variantId: String(item.variantId || ''),
      variantLabel: String(item.variantLabel || 'Standard Pack'),
      name: String(item.name || 'Ayurvedic Formulation'),
      brandName: String(item.brandName || ''),
      price: Math.max(0, Number(item.price) || 0),
      image: String(item.image || ''),
      slug: String(item.slug || ''),
      quantity: Math.max(1, Math.floor(Number(item.quantity) || 1)),
      weightGrams:
        typeof item.weightGrams === 'number' && item.weightGrams > 0
          ? item.weightGrams
          : undefined
    }));

    const subtotal = sanitizedItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 60;
    const total = subtotal + shipping;

    const order = await createOrder({
      customerName: body.customerName.trim(),
      email: body.email?.trim() || '',
      phone: body.phone.trim(),
      address: body.address.trim(),
      city: body.city.trim(),
      state: body.state?.trim() || 'Kerala',
      pincode: body.pincode.trim(),
      paymentMethod: body.paymentMethod || 'upi_placeholder',
      notes: body.notes?.trim() || undefined,
      items: sanitizedItems,
      subtotal,
      shipping,
      total
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to submit order.' }, { status: 400 });
  }
}

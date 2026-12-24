'use client';

import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  Save,
  Search,
  Trash2,
  Truck,
  XCircle
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { adminFetchJson } from '@/lib/adminFetch';
import { Order, OrderStatus } from '@/types/store';

interface OrdersManagerPanelProps {
  orders: Order[];
  onRefresh: () => Promise<void>;
}

const STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: 'Pending',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200'
  },
  confirmed: {
    label: 'Confirmed',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200'
  },
  packed: {
    label: 'Packed',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200'
  },
  shipped: {
    label: 'Shipped',
    badgeClass: 'bg-purple-50 text-purple-800 border-purple-200'
  },
  delivered: {
    label: 'Delivered',
    badgeClass: 'bg-sage text-forest border-botanical/25'
  },
  cancelled: {
    label: 'Cancelled',
    badgeClass: 'bg-red-50 text-red-700 border-red-200'
  }
};

export const OrdersManagerPanel: React.FC<OrdersManagerPanelProps> = ({
  orders,
  onRefresh
}) => {
  const { showToast } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [notesDrafts, setNotesDrafts] = useState<
    Record<string, { trackingInfo: string; adminNotes: string }>
  >({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const stats = useMemo(() => {
    const counts: Record<OrderStatus, number> = {
      pending: 0,
      confirmed: 0,
      packed: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0
    };
    orders.forEach((o) => {
      counts[o.status] = (counts[o.status] || 0) + 1;
    });
    return counts;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          o.orderNumber.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.phone.toLowerCase().includes(q) ||
          (o.email || '').toLowerCase().includes(q) ||
          o.city.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, statusFilter, search]);

  const getNotesDraft = (o: Order) =>
    notesDrafts[o.id] ?? {
      trackingInfo: o.trackingInfo || '',
      adminNotes: o.adminNotes || ''
    };

  const handleUpdateOrder = async (
    order: Order,
    patch: { status?: OrderStatus; trackingInfo?: string; adminNotes?: string }
  ) => {
    setSavingId(order.id);
    try {
      const result = await adminFetchJson<{ order: Order }>(`/api/orders/${order.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch)
      });
      if (!result.ok) {
        showToast(result.error || 'Failed to update order', 'warning');
        return;
      }
      showToast(`Order ${order.orderNumber} updated`);
      await onRefresh();
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteOrder = async (order: Order) => {
    const result = await adminFetchJson<{ deleted: boolean }>(`/api/orders/${order.id}`, {
      method: 'DELETE'
    });
    if (result.ok) {
      showToast(`Deleted order ${order.orderNumber}`, 'info');
      await onRefresh();
    } else {
      showToast(result.error || 'Failed to delete order', 'warning');
    }
  };

  return (
    <div className="space-y-6">
      {/* Status Overview Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
        <button
          type="button"
          onClick={() => setStatusFilter('all')}
          className={`rounded-2xl p-3.5 border text-left transition-colors ${
            statusFilter === 'all'
              ? 'bg-forest text-white border-forest'
              : 'bg-white text-ink border-ink/10 hover:bg-sage/50'
          }`}
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider opacity-80">All</p>
          <p className="text-xl font-bold mt-1">{orders.length}</p>
        </button>

        {(Object.keys(STATUS_META) as OrderStatus[]).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`rounded-2xl p-3.5 border text-left transition-colors ${
              statusFilter === st
                ? 'bg-forest text-white border-forest'
                : 'bg-white text-ink border-ink/10 hover:bg-sage/50'
            }`}
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider opacity-80">
              {STATUS_META[st].label}
            </p>
            <p className="text-xl font-bold mt-1">{stats[st]}</p>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border border-ink/10 p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-ink/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Order #, customer name, phone, or city..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-cream/60 border border-ink/10 text-sm focus:outline-none focus:border-forest"
          />
        </div>
        <p className="text-xs text-ink/60">
          Showing <strong>{filteredOrders.length}</strong> orders
        </p>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-ink/10 p-10 text-center space-y-2">
          <PackageCheck className="w-9 h-9 text-botanical mx-auto" />
          <h2 className="font-serif text-xl font-bold text-ink">No orders found</h2>
          <p className="text-sm text-ink/65">
            Orders placed via the website Checkout page will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const meta = STATUS_META[order.status] || STATUS_META.pending;
            const draft = getNotesDraft(order);
            const cleanPhone = order.phone.replace(/[^\d]/g, '');
            const waText = encodeURIComponent(
              `Namaste ${order.customerName}, thank you for your order ${order.orderNumber} (₹${order.total.toLocaleString('en-IN')}) at Janaki Ayurvedha Store. Current status: ${meta.label}.`
            );

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-ink/10 p-5 space-y-4"
              >
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-ink/10 pb-3.5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-serif text-lg font-bold text-ink">
                        {order.orderNumber}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full border text-xs font-semibold ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                      <span className="text-xs text-ink/55 inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(order.createdAt).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <p className="text-xs text-ink/60 mt-1">
                      Payment:{' '}
                      <strong>
                        {order.paymentMethod.replace('_placeholder', '').toUpperCase()}
                      </strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={order.status}
                      disabled={savingId === order.id}
                      onChange={(e) =>
                        handleUpdateOrder(order, {
                          status: e.target.value as OrderStatus
                        })
                      }
                      className="px-3 py-1.5 rounded-xl border border-ink/15 bg-cream text-xs font-semibold text-ink"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="packed">Packed</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>

                    {cleanPhone && (
                      <a
                        href={`https://wa.me/${cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone}?text=${waText}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sage text-forest text-xs font-semibold hover:bg-forest hover:text-white transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDeleteOrder(order)}
                      className="p-1.5 rounded-lg text-red-700 hover:bg-red-50"
                      title="Delete order"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Details + Items */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <div className="lg:col-span-5 space-y-2 text-xs sm:text-sm text-ink/80">
                    <p className="font-semibold text-ink text-sm">{order.customerName}</p>
                    <p className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-botanical shrink-0" />
                      <a href={`tel:${order.phone}`} className="hover:underline">
                        {order.phone}
                      </a>
                      {order.email && <span className="text-ink/55">• {order.email}</span>}
                    </p>
                    <p className="flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-botanical shrink-0 mt-0.5" />
                      <span>
                        {order.address}, {order.city}, {order.state} - {order.pincode}
                      </span>
                    </p>
                    {order.notes && (
                      <p className="p-2.5 rounded-xl bg-cream text-xs text-ink/75">
                        <strong>Customer Note:</strong> {order.notes}
                      </p>
                    )}
                  </div>

                  <div className="lg:col-span-7 space-y-3">
                    <div className="rounded-xl bg-cream/70 border border-ink/10 p-3 space-y-2">
                      {order.items.map((item, idx) => (
                        <div
                          key={`${item.productId}-${item.variantId}-${idx}`}
                          className="flex items-center justify-between gap-3 text-xs sm:text-sm"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {item.image && (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-9 h-9 rounded-lg object-cover bg-white shrink-0"
                              />
                            )}
                            <div className="min-w-0">
                              <p className="font-semibold text-ink truncate">{item.name}</p>
                              <p className="text-[11px] text-ink/60">
                                {item.variantLabel} × {item.quantity}
                              </p>
                            </div>
                          </div>
                          <span className="font-semibold text-ink shrink-0">
                            ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}

                      <div className="pt-2 border-t border-ink/10 flex flex-wrap justify-between text-xs text-ink/75">
                        <span>
                          Subtotal: ₹{order.subtotal.toLocaleString('en-IN')} • Shipping:{' '}
                          {order.shipping === 0 ? 'Free' : `₹${order.shipping}`}
                        </span>
                        <span className="text-sm font-bold text-forest">
                          Total: ₹{order.total.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    {/* Tracking & Staff Notes */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                      <div className="sm:col-span-5 relative">
                        <Truck className="w-3.5 h-3.5 text-ink/45 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={draft.trackingInfo}
                          onChange={(e) =>
                            setNotesDrafts((prev) => ({
                              ...prev,
                              [order.id]: { ...draft, trackingInfo: e.target.value }
                            }))
                          }
                          placeholder="Tracking ID / Courier info"
                          className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-ink/15 text-xs"
                        />
                      </div>
                      <input
                        type="text"
                        value={draft.adminNotes}
                        onChange={(e) =>
                          setNotesDrafts((prev) => ({
                            ...prev,
                            [order.id]: { ...draft, adminNotes: e.target.value }
                          }))
                        }
                        placeholder="Internal staff note..."
                        className="sm:col-span-5 px-3 py-1.5 rounded-xl border border-ink/15 text-xs"
                      />
                      <button
                        type="button"
                        disabled={savingId === order.id}
                        onClick={() =>
                          handleUpdateOrder(order, {
                            trackingInfo: draft.trackingInfo,
                            adminNotes: draft.adminNotes
                          })
                        }
                        className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl bg-forest text-white text-xs font-semibold hover:bg-botanical"
                      >
                        <Save className="w-3.5 h-3.5" />
                        Save
                      </button>
                    </div>

                    {/* Quick Status Buttons */}
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleUpdateOrder(order, { status: 'confirmed' })}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 text-blue-800 text-[11px] font-semibold hover:bg-blue-100"
                      >
                        <CheckCircle2 className="w-3 h-3" /> Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateOrder(order, { status: 'packed' })}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-800 text-[11px] font-semibold hover:bg-indigo-100"
                      >
                        Pack
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateOrder(order, { status: 'shipped' })}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-50 text-purple-800 text-[11px] font-semibold hover:bg-purple-100"
                      >
                        <Truck className="w-3 h-3" /> Ship
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateOrder(order, { status: 'delivered' })}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sage text-forest text-[11px] font-semibold hover:bg-forest hover:text-white"
                      >
                        Delivered
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateOrder(order, { status: 'cancelled' })}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-50 text-red-700 text-[11px] font-semibold hover:bg-red-100"
                      >
                        <XCircle className="w-3 h-3" /> Cancel
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

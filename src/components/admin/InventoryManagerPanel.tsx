'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  Minus,
  Plus,
  Save,
  Search,
  XCircle
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { adminFetchJson } from '@/lib/adminFetch';
import { Product, ProductStatus, StockStatus } from '@/types/store';

interface InventoryManagerPanelProps {
  products: Product[];
  onRefresh: () => Promise<void>;
}

interface RowDraft {
  stockCount: number;
  stockStatus: StockStatus;
  status: ProductStatus;
}

export const InventoryManagerPanel: React.FC<InventoryManagerPanelProps> = ({
  products,
  onRefresh
}) => {
  const { showToast } = useStore();
  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState<'all' | StockStatus>('all');
  const [drafts, setDrafts] = useState<Record<string, RowDraft>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const getDraft = (p: Product): RowDraft =>
    drafts[p.id] ?? {
      stockCount: typeof p.stockCount === 'number' ? p.stockCount : 25,
      stockStatus: p.stockStatus || 'in_stock',
      status: p.status || 'active'
    };

  const counts = useMemo(() => {
    let inStock = 0;
    let lowStock = 0;
    let outOfStock = 0;
    products.forEach((p) => {
      if (p.stockStatus === 'out_of_stock' || p.status === 'out_of_stock') {
        outOfStock++;
      } else if (p.stockStatus === 'low_stock') {
        lowStock++;
      } else {
        inStock++;
      }
    });
    return { total: products.length, inStock, lowStock, outOfStock };
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const effectiveOut = p.stockStatus === 'out_of_stock' || p.status === 'out_of_stock';
      if (stockFilter === 'out_of_stock' && !effectiveOut) return false;
      if (stockFilter === 'low_stock' && p.stockStatus !== 'low_stock') return false;
      if (
        stockFilter === 'in_stock' &&
        (effectiveOut || p.stockStatus === 'low_stock')
      ) {
        return false;
      }

      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.brandName.toLowerCase().includes(q) ||
          (p.sku || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, stockFilter, search]);

  const updateRowDraft = (p: Product, patch: Partial<RowDraft>) => {
    const current = getDraft(p);
    const next: RowDraft = { ...current, ...patch };
    setDrafts((prev) => ({ ...prev, [p.id]: next }));
  };

  const adjustCount = (p: Product, delta: number) => {
    const current = getDraft(p);
    const nextCount = Math.max(0, current.stockCount + delta);
    let nextStockStatus: StockStatus = current.stockStatus;
    let nextStatus: ProductStatus = current.status;

    if (nextCount === 0) {
      nextStockStatus = 'out_of_stock';
      if (nextStatus !== 'draft') nextStatus = 'out_of_stock';
    } else if (nextCount <= 5) {
      nextStockStatus = 'low_stock';
      if (nextStatus === 'out_of_stock') nextStatus = 'active';
    } else {
      nextStockStatus = 'in_stock';
      if (nextStatus === 'out_of_stock') nextStatus = 'active';
    }

    updateRowDraft(p, {
      stockCount: nextCount,
      stockStatus: nextStockStatus,
      status: nextStatus
    });
  };

  const handleSaveRow = async (p: Product, overrideDraft?: RowDraft) => {
    const draft = overrideDraft ?? getDraft(p);
    setSavingId(p.id);
    try {
      const result = await adminFetchJson<{ product: Product }>(`/api/products/${p.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stockCount: draft.stockCount,
          stockStatus: draft.stockStatus,
          status: draft.status
        })
      });

      if (!result.ok) {
        showToast(result.error || `Failed to update stock for ${p.name}`, 'warning');
        return;
      }

      setDrafts((prev) => {
        const copy = { ...prev };
        delete copy[p.id];
        return copy;
      });
      showToast(`Saved inventory for ${p.name}`);
      await onRefresh();
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Stock Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <button
          type="button"
          onClick={() => setStockFilter('all')}
          className={`text-left rounded-2xl p-4 border transition-colors ${
            stockFilter === 'all'
              ? 'bg-forest text-white border-forest'
              : 'bg-white text-ink border-ink/10 hover:bg-sage/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider opacity-80">
              All Catalogue
            </span>
            <Boxes className="w-4 h-4 opacity-80" />
          </div>
          <p className="text-2xl font-bold mt-2">{counts.total}</p>
        </button>

        <button
          type="button"
          onClick={() => setStockFilter('in_stock')}
          className={`text-left rounded-2xl p-4 border transition-colors ${
            stockFilter === 'in_stock'
              ? 'bg-forest text-white border-forest'
              : 'bg-white text-ink border-ink/10 hover:bg-sage/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider opacity-80">
              In Stock
            </span>
            <CheckCircle2 className="w-4 h-4 text-botanical" />
          </div>
          <p className="text-2xl font-bold mt-2">{counts.inStock}</p>
        </button>

        <button
          type="button"
          onClick={() => setStockFilter('low_stock')}
          className={`text-left rounded-2xl p-4 border transition-colors ${
            stockFilter === 'low_stock'
              ? 'bg-amber-700 text-white border-amber-700'
              : 'bg-white text-ink border-ink/10 hover:bg-amber-50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider opacity-80">
              Low Stock
            </span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold mt-2">{counts.lowStock}</p>
        </button>

        <button
          type="button"
          onClick={() => setStockFilter('out_of_stock')}
          className={`text-left rounded-2xl p-4 border transition-colors ${
            stockFilter === 'out_of_stock'
              ? 'bg-red-700 text-white border-red-700'
              : 'bg-white text-ink border-ink/10 hover:bg-red-50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider opacity-80">
              Out of Stock
            </span>
            <XCircle className="w-4 h-4 text-red-600" />
          </div>
          <p className="text-2xl font-bold mt-2">{counts.outOfStock}</p>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-ink/10 p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-ink/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name, brand, or SKU..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-cream/60 border border-ink/10 text-sm focus:outline-none focus:border-forest"
          />
        </div>
        <p className="text-xs text-ink/60">
          Showing <strong>{filteredProducts.length}</strong> of {products.length} products
        </p>
      </div>

      {/* Inventory Rows */}
      <div className="bg-white rounded-2xl border border-ink/10 overflow-hidden">
        <div className="divide-y divide-ink/10">
          {filteredProducts.length === 0 ? (
            <p className="p-8 text-center text-sm text-ink/60">
              No products matched your inventory filter.
            </p>
          ) : (
            filteredProducts.map((p) => {
              const draft = getDraft(p);
              const dirty = Boolean(drafts[p.id]);
              return (
                <div
                  key={p.id}
                  className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-cream/35 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-12 h-12 rounded-xl object-cover bg-cream shrink-0 border border-ink/5"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-ink truncate">{p.name}</p>
                      <p className="text-xs text-ink/60">
                        {p.brandName} • ₹{p.price}
                        {p.sku ? ` • SKU: ${p.sku}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {/* Quantity Adjuster */}
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-semibold text-ink/60 mr-1">Qty:</span>
                      <button
                        type="button"
                        onClick={() => adjustCount(p, -1)}
                        className="w-7 h-7 rounded-lg border border-ink/15 bg-cream hover:bg-sage inline-flex items-center justify-center"
                        aria-label={`Decrease stock for ${p.name}`}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <input
                        type="number"
                        min={0}
                        value={draft.stockCount}
                        onChange={(e) => {
                          const val = Math.max(0, Number(e.target.value) || 0);
                          updateRowDraft(p, {
                            stockCount: val,
                            stockStatus:
                              val === 0 ? 'out_of_stock' : val <= 5 ? 'low_stock' : 'in_stock',
                            status:
                              val === 0 && draft.status !== 'draft'
                                ? 'out_of_stock'
                                : val > 0 && draft.status === 'out_of_stock'
                                ? 'active'
                                : draft.status
                          });
                        }}
                        className="w-16 px-2 py-1 rounded-lg border border-ink/15 text-center text-sm font-semibold"
                      />
                      <button
                        type="button"
                        onClick={() => adjustCount(p, 1)}
                        className="w-7 h-7 rounded-lg border border-ink/15 bg-cream hover:bg-sage inline-flex items-center justify-center"
                        aria-label={`Increase stock for ${p.name}`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Stock Availability Selector */}
                    <select
                      value={draft.stockStatus}
                      onChange={(e) => {
                        const nextStock = e.target.value as StockStatus;
                        const nextStatus: ProductStatus =
                          nextStock === 'out_of_stock' && draft.status !== 'draft'
                            ? 'out_of_stock'
                            : nextStock !== 'out_of_stock' && draft.status === 'out_of_stock'
                            ? 'active'
                            : draft.status;
                        const nextDraft: RowDraft = {
                          ...draft,
                          stockStatus: nextStock,
                          status: nextStatus
                        };
                        updateRowDraft(p, nextDraft);
                      }}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-semibold ${
                        draft.stockStatus === 'out_of_stock'
                          ? 'bg-red-50 text-red-700 border-red-200'
                          : draft.stockStatus === 'low_stock'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-sage/60 text-forest border-botanical/20'
                      }`}
                    >
                      <option value="in_stock">In Stock</option>
                      <option value="low_stock">Low Stock</option>
                      <option value="out_of_stock">Out of Stock</option>
                    </select>

                    {/* Visibility Status */}
                    <select
                      value={draft.status}
                      onChange={(e) =>
                        updateRowDraft(p, { status: e.target.value as ProductStatus })
                      }
                      className="px-2.5 py-1.5 rounded-xl border border-ink/15 bg-white text-xs font-medium"
                    >
                      <option value="active">Active</option>
                      <option value="draft">Draft</option>
                      <option value="out_of_stock">Out of Stock</option>
                    </select>

                    <button
                      type="button"
                      disabled={savingId === p.id}
                      onClick={() => handleSaveRow(p)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                        dirty
                          ? 'bg-forest hover:bg-botanical text-white'
                          : 'bg-sage text-forest hover:bg-forest hover:text-white'
                      }`}
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{savingId === p.id ? 'Saving...' : 'Save'}</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

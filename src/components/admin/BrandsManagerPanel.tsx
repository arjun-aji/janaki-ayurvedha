'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  GripVertical,
  Save,
  Trash2,
  Upload
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { adminFetchJson } from '@/lib/adminFetch';
import { Brand } from '@/types/store';

interface BrandsManagerPanelProps {
  brands: Brand[];
  onRefresh: () => Promise<void>;
  onBrandsUpdated?: (brands: Brand[]) => void;
  onUploadImage: (
    e: React.ChangeEvent<HTMLInputElement>,
    onLoadUrl: (url: string) => void,
    folder: 'products' | 'blogs'
  ) => void;
}

interface BrandFormState {
  id?: string;
  name: string;
  slug: string;
  subtitle: string;
  established: string;
  origin: string;
  description: string;
  logoUrl: string;
  active: boolean;
}

function emptyBrandForm(): BrandFormState {
  return {
    name: '',
    slug: '',
    subtitle: '',
    established: '',
    origin: 'Kerala, India',
    description: '',
    logoUrl: '',
    active: true
  };
}

export const BrandsManagerPanel: React.FC<BrandsManagerPanelProps> = ({
  brands,
  onRefresh,
  onBrandsUpdated,
  onUploadImage
}) => {
  const { showToast } = useStore();
  const [form, setForm] = useState<BrandFormState>(emptyBrandForm);
  const [orderedBrands, setOrderedBrands] = useState<Brand[]>(brands);
  const [saving, setSaving] = useState(false);
  const [reordering, setReordering] = useState(false);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  useEffect(() => {
    setOrderedBrands(brands);
  }, [brands]);

  const handleEdit = (b: Brand) => {
    setForm({
      id: b.id,
      name: b.name,
      slug: b.slug,
      subtitle: b.subtitle || '',
      established: b.established || '',
      origin: b.origin || '',
      description: b.description || '',
      logoUrl: b.logoUrl || '',
      active: b.active !== false
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showToast('Brand name is required', 'warning');
      return;
    }

    setSaving(true);
    try {
      const result = await adminFetchJson<{ brand: Brand }>(
        form.id ? `/api/brands/${form.id}` : '/api/brands',
        {
          method: form.id ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form)
        }
      );

      if (!result.ok || !result.data?.brand) {
        showToast(result.error || 'Failed to save brand', 'warning');
        return;
      }

      const savedBrand = result.data.brand;
      const nextList = form.id
        ? orderedBrands.map((b) => (b.id === savedBrand.id ? savedBrand : b))
        : [...orderedBrands, savedBrand];
      setOrderedBrands(nextList);
      onBrandsUpdated?.(nextList);

      showToast(form.id ? 'Brand updated' : 'New brand added');
      setForm(emptyBrandForm());
      if (!onBrandsUpdated) {
        await onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const persistOrder = async (nextList: Brand[]) => {
    const previousList = orderedBrands;
    setOrderedBrands(nextList);
    setReordering(true);
    try {
      const result = await adminFetchJson<{ brands: Brand[] }>('/api/brands', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderedIds: nextList.map((b) => b.id) })
      });
      if (!result.ok) {
        setOrderedBrands(previousList);
        showToast(result.error || 'Failed to save brand display order', 'warning');
        return;
      }
      const updated = result.data?.brands?.length ? result.data.brands : nextList;
      setOrderedBrands(updated);
      onBrandsUpdated?.(updated);
      showToast('Brand display order saved');
    } finally {
      setReordering(false);
    }
  };

  const moveBrand = async (index: number, delta: -1 | 1) => {
    if (reordering) return;
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= orderedBrands.length) return;
    const next = [...orderedBrands];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    await persistOrder(next);
  };

  const handleDrop = async (targetId: string) => {
    if (reordering || !draggedId || draggedId === targetId) return;
    const fromIdx = orderedBrands.findIndex((b) => b.id === draggedId);
    const toIdx = orderedBrands.findIndex((b) => b.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const next = [...orderedBrands];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    setDraggedId(null);
    await persistOrder(next);
  };

  const handleToggleActive = async (b: Brand) => {
    const nextActive = b.active === false;
    const result = await adminFetchJson<{ brand: Brand }>(`/api/brands/${b.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: nextActive })
    });
    if (!result.ok) {
      showToast(result.error || `Failed to update ${b.name}`, 'warning');
      return;
    }
    const nextList = orderedBrands.map((item) =>
      item.id === b.id ? { ...item, active: nextActive } : item
    );
    setOrderedBrands(nextList);
    onBrandsUpdated?.(nextList);
    showToast(nextActive ? `${b.name} enabled` : `${b.name} hidden`, 'info');
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this brand? Products using it will keep their existing brandId.'))
      return;
    const result = await adminFetchJson<{ deleted: boolean }>(`/api/brands/${id}`, {
      method: 'DELETE'
    });
    if (!result.ok) {
      showToast(result.error || 'Failed to delete brand', 'warning');
      return;
    }
    const nextList = orderedBrands.filter((b) => b.id !== id);
    setOrderedBrands(nextList);
    onBrandsUpdated?.(nextList);
    showToast('Brand deleted', 'info');
    if (form.id === id) setForm(emptyBrandForm());
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
      {/* Add / Edit Brand Form */}
      <form
        onSubmit={handleSave}
        className="lg:col-span-5 bg-white rounded-2xl border border-ink/10 p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-bold text-ink">
            {form.id ? 'Edit Brand' : 'Add New Brand'}
          </h2>
          {form.id && (
            <button
              type="button"
              onClick={() => setForm(emptyBrandForm())}
              className="text-xs font-semibold text-forest hover:underline"
            >
              + New Brand
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-ink/75 mb-1">Brand Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Vaidyaratnam"
              className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink/75 mb-1">URL Slug</label>
            <input
              type="text"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="auto-generated"
              className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink/75 mb-1">Subtitle</label>
            <input
              type="text"
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              placeholder="e.g., Oushadhasala"
              className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink/75 mb-1">
              Established / Tag
            </label>
            <input
              type="text"
              value={form.established}
              onChange={(e) => setForm({ ...form, established: e.target.value })}
              placeholder="e.g., Since 1941"
              className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink/75 mb-1">Origin</label>
          <input
            type="text"
            value={form.origin}
            onChange={(e) => setForm({ ...form, origin: e.target.value })}
            placeholder="e.g., Ollur, Thrissur, Kerala"
            className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink/75 mb-1">
            Approved Brand Logo URL (Optional)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={form.logoUrl}
              onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
              placeholder="Leave blank for clean typographic card"
              className="flex-1 px-3 py-2 rounded-xl border border-ink/15 text-xs"
            />
            <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-sage text-forest text-xs font-semibold cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) =>
                  onUploadImage(e, (url) => setForm((prev) => ({ ...prev, logoUrl: url })), 'products')
                }
              />
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink/75 mb-1">Description</label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Heritage & specialty description shown on Shop and About pages..."
            className="w-full px-3 py-2 rounded-xl border border-ink/15 text-xs leading-relaxed"
          />
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(e) => setForm({ ...form, active: e.target.checked })}
            className="accent-forest"
          />
          Visible on Website (Active)
        </label>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-2.5 px-5 rounded-full bg-forest hover:bg-botanical text-white text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving Brand...' : form.id ? 'Save Brand Changes' : 'Add Brand'}</span>
        </button>
      </form>

      {/* Ordered Brand List with Drag & Up/Down Reorder */}
      <div className="lg:col-span-7 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl font-bold text-ink">
              Brand Display Order ({orderedBrands.length})
            </h2>
            <p className="text-xs text-ink/60">
              Drag rows or use the arrows to arrange the order shown on Homepage (top 7 featured),
              Shop filters, About page, and Footer.
            </p>
          </div>
          {reordering && (
            <span className="text-xs font-semibold text-botanical">Saving order...</span>
          )}
        </div>

        <div className="space-y-2.5">
          {orderedBrands.map((brand, idx) => (
            <div
              key={brand.id}
              draggable
              onDragStart={() => setDraggedId(brand.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(brand.id)}
              className={`bg-white rounded-2xl border p-3.5 flex items-center justify-between gap-3 transition-colors ${
                draggedId === brand.id
                  ? 'border-forest bg-sage/40'
                  : 'border-ink/10 hover:border-botanical/30'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="text-ink/40 cursor-grab active:cursor-grabbing shrink-0"
                  title="Drag to reorder"
                >
                  <GripVertical className="w-4 h-4" />
                </span>
                <span className="w-6 h-6 rounded-full bg-sage text-forest text-xs font-bold inline-flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-serif font-bold text-sm text-ink truncate">{brand.name}</p>
                    {idx < 7 && brand.active !== false && (
                      <span className="px-2 py-0.5 rounded-full bg-limeaccent/50 text-forest text-[10px] font-semibold">
                        Home Top 7
                      </span>
                    )}
                    {brand.active === false && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[10px] font-semibold">
                        Hidden
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-ink/60 truncate">
                    {brand.established ? `${brand.established} • ` : ''}
                    {brand.origin}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={idx === 0 || reordering}
                  onClick={() => moveBrand(idx, -1)}
                  title="Move up"
                  className="p-1.5 rounded-lg border border-ink/10 hover:bg-sage disabled:opacity-30"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === orderedBrands.length - 1 || reordering}
                  onClick={() => moveBrand(idx, 1)}
                  title="Move down"
                  className="p-1.5 rounded-lg border border-ink/10 hover:bg-sage disabled:opacity-30"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleEdit(brand)}
                  className="px-2.5 py-1 rounded-lg bg-sage text-forest text-xs font-semibold"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleActive(brand)}
                  className="px-2 py-1 rounded-lg border border-ink/15 text-[11px] font-medium text-ink/75"
                >
                  {brand.active === false ? 'Show' : 'Hide'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(brand.id)}
                  className="p-1.5 rounded-lg text-red-700 hover:bg-red-50"
                  title="Delete brand"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

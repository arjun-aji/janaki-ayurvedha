'use client';

import React, { useState } from 'react';
import { Plus, Save, Upload } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { SiteSettings } from '@/types/store';

interface SiteSettingsPanelProps {
  initialSettings: SiteSettings;
  onRefresh: () => Promise<void>;
  onUploadImage: (
    e: React.ChangeEvent<HTMLInputElement>,
    onLoadUrl: (url: string) => void,
    folder: 'products' | 'blogs'
  ) => void;
}

export const SiteSettingsPanel: React.FC<SiteSettingsPanelProps> = ({
  initialSettings,
  onRefresh,
  onUploadImage
}) => {
  const { showToast } = useStore();
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      if (!res.ok) {
        showToast('Failed to update site settings', 'warning');
        return;
      }
      showToast('Site settings & dynamic content saved');
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      {/* Store Identity & Contact */}
      <div className="bg-white rounded-2xl border border-ink/10 p-6 space-y-4">
        <h2 className="font-serif text-xl font-bold text-ink">
          Store Details, Contact &amp; Heritage
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-ink/75 mb-1">Store Name</label>
            <input
              type="text"
              value={settings.name}
              onChange={(e) => setSettings({ ...settings, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink/75 mb-1">Subtitle</label>
            <input
              type="text"
              value={settings.subtitle}
              onChange={(e) => setSettings({ ...settings, subtitle: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-ink/75 mb-1">Legacy Line</label>
            <input
              type="text"
              value={settings.legacy}
              onChange={(e) => setSettings({ ...settings, legacy: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-ink/75 mb-1">Full Address</label>
            <input
              type="text"
              value={settings.location}
              onChange={(e) => setSettings({ ...settings, location: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink/75 mb-1">Phone Display</label>
            <input
              type="text"
              value={settings.phoneDisplay}
              onChange={(e) => setSettings({ ...settings, phoneDisplay: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink/75 mb-1">Email</label>
            <input
              type="email"
              value={settings.email}
              onChange={(e) => setSettings({ ...settings, email: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-ink/75 mb-1">Store Photo</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={settings.storeImage}
                onChange={(e) => setSettings({ ...settings, storeImage: e.target.value })}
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
                    onUploadImage(
                      e,
                      (url) => setSettings((prev) => ({ ...prev, storeImage: url })),
                      'products'
                    )
                  }
                />
              </label>
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-ink/75 mb-1">
              Hero Section Banner Image
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={settings.heroBannerImage || ''}
                onChange={(e) =>
                  setSettings({ ...settings, heroBannerImage: e.target.value })
                }
                placeholder="https://pub-a948265a0c83439785a702f698d4b25b.r2.dev/site/hero-banner.jpg"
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
                    onUploadImage(
                      e,
                      (url) => setSettings((prev) => ({ ...prev, heroBannerImage: url })),
                      'products'
                    )
                  }
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Slides */}
      <div className="bg-white rounded-2xl border border-ink/10 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-bold text-ink">
            Homepage Hero Slides ({settings.heroSlides.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              setSettings({
                ...settings,
                heroSlides: [
                  ...settings.heroSlides,
                  {
                    eyebrow: 'NEW HIGHLIGHT',
                    title: 'Authentic Kerala Ayurveda',
                    description: 'Explore classical herbal formulations.',
                    ctaLabel: 'Shop Now',
                    ctaTo: '/shop'
                  }
                ]
              })
            }
            className="inline-flex items-center gap-1 text-xs font-semibold text-forest"
          >
            <Plus className="w-3.5 h-3.5" /> Add Slide
          </button>
        </div>

        <div className="space-y-3">
          {settings.heroSlides.map((slide, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-cream border border-ink/10 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-botanical">Slide #{idx + 1}</span>
                {settings.heroSlides.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        heroSlides: settings.heroSlides.filter((_, i) => i !== idx)
                      })
                    }
                    className="text-xs text-red-700"
                  >
                    Remove
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={slide.eyebrow}
                  onChange={(e) => {
                    const next = [...settings.heroSlides];
                    next[idx] = { ...next[idx], eyebrow: e.target.value };
                    setSettings({ ...settings, heroSlides: next });
                  }}
                  placeholder="Eyebrow"
                  className="px-3 py-1.5 rounded-lg border border-ink/15 bg-white text-xs"
                />
                <input
                  type="text"
                  value={slide.title}
                  onChange={(e) => {
                    const next = [...settings.heroSlides];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setSettings({ ...settings, heroSlides: next });
                  }}
                  placeholder="Headline"
                  className="px-3 py-1.5 rounded-lg border border-ink/15 bg-white text-xs font-semibold"
                />
                <input
                  type="text"
                  value={slide.ctaLabel}
                  onChange={(e) => {
                    const next = [...settings.heroSlides];
                    next[idx] = { ...next[idx], ctaLabel: e.target.value };
                    setSettings({ ...settings, heroSlides: next });
                  }}
                  placeholder="CTA Label"
                  className="px-3 py-1.5 rounded-lg border border-ink/15 bg-white text-xs"
                />
                <input
                  type="text"
                  value={slide.ctaTo}
                  onChange={(e) => {
                    const next = [...settings.heroSlides];
                    next[idx] = { ...next[idx], ctaTo: e.target.value };
                    setSettings({ ...settings, heroSlides: next });
                  }}
                  placeholder="CTA Route (/shop)"
                  className="px-3 py-1.5 rounded-lg border border-ink/15 bg-white text-xs"
                />
                <textarea
                  rows={2}
                  value={slide.description}
                  onChange={(e) => {
                    const next = [...settings.heroSlides];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setSettings({ ...settings, heroSlides: next });
                  }}
                  className="sm:col-span-2 px-3 py-1.5 rounded-lg border border-ink/15 bg-white text-xs"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* FAQs */}
      <div className="bg-white rounded-2xl border border-ink/10 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-bold text-ink">
            Ayurveda Page FAQs ({settings.faqs.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              setSettings({
                ...settings,
                faqs: [
                  ...settings.faqs,
                  { id: `faq-${Date.now()}`, question: 'New Question', answer: '' }
                ]
              })
            }
            className="inline-flex items-center gap-1 text-xs font-semibold text-forest"
          >
            <Plus className="w-3.5 h-3.5" /> Add FAQ
          </button>
        </div>

        <div className="space-y-2.5">
          {settings.faqs.map((faq, idx) => (
            <div key={faq.id} className="p-3.5 rounded-xl bg-cream border border-ink/10 space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={faq.question}
                  onChange={(e) => {
                    const next = [...settings.faqs];
                    next[idx] = { ...next[idx], question: e.target.value };
                    setSettings({ ...settings, faqs: next });
                  }}
                  className="flex-1 px-3 py-1.5 rounded-lg border border-ink/15 bg-white text-xs font-semibold"
                />
                <button
                  type="button"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      faqs: settings.faqs.filter((_, i) => i !== idx)
                    })
                  }
                  className="text-xs text-red-700 px-2"
                >
                  Remove
                </button>
              </div>
              <textarea
                rows={2}
                value={faq.answer}
                onChange={(e) => {
                  const next = [...settings.faqs];
                  next[idx] = { ...next[idx], answer: e.target.value };
                  setSettings({ ...settings, faqs: next });
                }}
                className="w-full px-3 py-1.5 rounded-lg border border-ink/15 bg-white text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="py-3 px-7 rounded-full bg-forest hover:bg-botanical text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50"
      >
        <Save className="w-4 h-4" />
        <span>{saving ? 'Saving Site Settings...' : 'Save All Site Settings'}</span>
      </button>
    </form>
  );
};

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Heart,
  Info,
  Leaf,
  Minus,
  Plus,
  ShoppingCart,
  X
} from 'lucide-react';
import { ProductCard } from '@/components/ProductCard';
import { useStore } from '@/context/StoreContext';
import { BlogArticle, Product } from '@/types/store';

interface ProductDetailClientProps {
  product: Product;
  related: Product[];
  associatedBlog?: BlogArticle | null;
}

interface AccordionBlock {
  id: string;
  title: string;
  content: React.ReactNode;
}

export const ProductDetailClient: React.FC<ProductDetailClientProps> = ({
  product,
  related,
  associatedBlog
}) => {
  const router = useRouter();
  const { addToCart, toggleWishlist, isWishlisted } = useStore();

  const variants = Array.isArray(product.variants) ? product.variants : [];
  const gallery =
    Array.isArray(product.gallery) && product.gallery.length > 0
      ? product.gallery
      : [product.image];

  const defaultVar =
    variants.find((v) => v.price === product.price) ?? variants[0];

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState(defaultVar?.id ?? '');
  const [quantity, setQuantity] = useState(1);
  const [openAccordions, setOpenAccordions] = useState<string[]>(['ingredients', 'usage']);
  const [blogSummaryOpen, setBlogSummaryOpen] = useState(false);

  const activeVariant =
    variants.find((v) => v.id === selectedVariantId) ?? variants[0];

  const activeSalePrice = Number(activeVariant?.price ?? product.price ?? 0) || 0;
  const activeRegularPrice = Number(activeVariant?.regularPrice ?? product.regularPrice ?? activeSalePrice) || activeSalePrice;
  const hasDiscount = activeRegularPrice > activeSalePrice;
  const discountPercent = hasDiscount
    ? Math.round(((activeRegularPrice - activeSalePrice) / activeRegularPrice) * 100)
    : 0;

  const isOutOfStock =
    product.status === 'out_of_stock' || product.stockStatus === 'out_of_stock';
  const wishlisted = isWishlisted(product.id);

  const toggleAccordion = (id: string) => {
    setOpenAccordions((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addToCart(product, activeVariant?.id, quantity);
    router.push('/checkout');
  };

  // Build optional Ayurvedic & product info blocks cleanly (description last)
  const accordionBlocks: AccordionBlock[] = [];

  if (product.mainIngredients || (product.ingredientsDetails && product.ingredientsDetails.length > 0)) {
    accordionBlocks.push({
      id: 'ingredients',
      title: 'Main Ingredients & Composition',
      content: (
        <div className="space-y-3">
          {product.mainIngredients && (
            <p className="text-ink/80 leading-relaxed">
              <strong className="text-ink">Key Botanicals:</strong> {product.mainIngredients}
            </p>
          )}
          {product.ingredientsDetails && product.ingredientsDetails.length > 0 && (
            <ul className="space-y-2 border-t border-ink/10 pt-2.5">
              {product.ingredientsDetails.map((ing, idx) => (
                <li key={`${ing.name}-${idx}`} className="text-xs sm:text-sm text-ink/75">
                  <strong className="text-ink">{ing.name}:</strong> {ing.description}
                </li>
              ))}
            </ul>
          )}
        </div>
      )
    });
  }

  if (product.directionsForUsage) {
    accordionBlocks.push({
      id: 'usage',
      title: 'Directions for Usage',
      content: <p className="text-ink/80 leading-relaxed">{product.directionsForUsage}</p>
    });
  }

  if (product.indications) {
    accordionBlocks.push({
      id: 'indications',
      title: 'Indications & Traditional Uses',
      content: (
        <div className="space-y-2">
          <p className="text-ink/80 leading-relaxed">{product.indications}</p>
          <p className="text-xs text-ink/55">
            Traditional Ayurvedic uses reflect classical texts and traditional practice; they do
            not constitute a clinical cure or medical claim.
          </p>
        </div>
      )
    });
  }

  if (product.storageInstructions) {
    accordionBlocks.push({
      id: 'storage',
      title: 'Storage Instructions',
      content: <p className="text-ink/80 leading-relaxed">{product.storageInstructions}</p>
    });
  }

  if (product.precautions) {
    accordionBlocks.push({
      id: 'precautions',
      title: 'Precautions & Safety Information',
      content: (
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 text-ink/85">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <p className="leading-relaxed">{product.precautions}</p>
        </div>
      )
    });
  }

  if (
    product.presentation ||
    product.classicalReference ||
    product.manufacturerInfo ||
    product.additionalInfo ||
    product.weightGrams ||
    product.lengthCm ||
    product.widthCm ||
    product.heightCm
  ) {
    const dimParts = [product.lengthCm, product.widthCm, product.heightCm].filter(
      (n) => typeof n === 'number' && n > 0
    );
    accordionBlocks.push({
      id: 'additional',
      title: 'Additional Product Information & Classification',
      content: (
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
          {product.presentation && (
            <div>
              <dt className="font-semibold text-ink">Presentation</dt>
              <dd className="text-ink/75">{product.presentation}</dd>
            </div>
          )}
          {typeof product.weightGrams === 'number' && product.weightGrams > 0 && (
            <div>
              <dt className="font-semibold text-ink">Shipping Weight</dt>
              <dd className="text-ink/75">{product.weightGrams} g</dd>
            </div>
          )}
          {dimParts.length === 3 && (
            <div>
              <dt className="font-semibold text-ink">Dimensions (L × W × H)</dt>
              <dd className="text-ink/75">
                {product.lengthCm} × {product.widthCm} × {product.heightCm} cm
              </dd>
            </div>
          )}
          {product.classicalReference && (
            <div>
              <dt className="font-semibold text-ink">Reference / Classification</dt>
              <dd className="text-ink/75">{product.classicalReference}</dd>
            </div>
          )}
          {product.manufacturerInfo && (
            <div>
              <dt className="font-semibold text-ink">Manufacturer</dt>
              <dd className="text-ink/75">{product.manufacturerInfo}</dd>
            </div>
          )}
          {product.additionalInfo && (
            <div className="sm:col-span-2">
              <dt className="font-semibold text-ink">Additional Notes</dt>
              <dd className="text-ink/75">{product.additionalInfo}</dd>
            </div>
          )}
        </dl>
      )
    });
  }

  if (product.fullDescription || product.shortDescription) {
    accordionBlocks.push({
      id: 'description',
      title: 'Product Description',
      content: (
        <p className="text-ink/80 leading-relaxed">
          {product.fullDescription || product.shortDescription}
        </p>
      )
    });
  }

  return (
    <div className="max-w-[1260px] mx-auto px-4 sm:px-7 py-8 sm:py-10">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-ink/65">
        <Link href="/" className="hover:text-forest">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/shop" className="hover:text-forest">
          Shop
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href={`/shop?brand=${product.brandId}`} className="hover:text-forest">
          {product.brandName}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-ink font-medium">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        {/* Gallery */}
        <div className="lg:col-span-5 space-y-3">
          <div className="aspect-square rounded-2xl bg-white border border-ink/10 overflow-hidden">
            {gallery[selectedImage] || product.image ? (
              <img
                src={gallery[selectedImage] || product.image}
                alt={`${product.name} — ${product.brandName}`}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-botanical/35 bg-cream">
                <Leaf className="w-16 h-16" />
              </div>
            )}
          </div>

          {gallery.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 transition-colors ${
                    selectedImage === idx ? 'border-forest' : 'border-transparent opacity-70'
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${product.name} gallery view ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Main Info */}
        <div className="lg:col-span-7 space-y-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <Link
                href={`/shop?brand=${product.brandId}`}
                className="inline-block px-3 py-1 rounded-full bg-sage text-forest text-xs font-semibold"
              >
                {product.brandName}
              </Link>
              <span className="px-3 py-1 rounded-full bg-white border border-ink/10 text-xs text-ink/70">
                {product.category}
              </span>
              {isOutOfStock ? (
                <span className="px-3 py-1 rounded-full bg-red-50 text-red-700 border border-red-200 text-xs font-semibold">
                  Out of Stock
                </span>
              ) : product.stockStatus === 'low_stock' ? (
                <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold">
                  Low Stock{product.stockCount ? ` (${product.stockCount} left)` : ''}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-sage text-forest text-xs font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  In Stock
                </span>
              )}
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">{product.name}</h1>
            <p className="text-base text-ink/70 mt-1">{product.shortDescription}</p>

            {(product.sku || product.weightQuantity) && (
              <p className="text-xs text-ink/55 mt-2">
                {product.weightQuantity && <span>Net Qty: {product.weightQuantity}</span>}
                {product.weightQuantity && product.sku && <span> • </span>}
                {product.sku && <span>SKU: {product.sku}</span>}
              </p>
            )}
          </div>

          {/* Price & Discount */}
          <div className="flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-bold text-forest">
              ₹{activeSalePrice.toLocaleString('en-IN')}
            </span>
            {hasDiscount && (
              <>
                <span className="text-lg text-ink/45 line-through">
                  ₹{activeRegularPrice.toLocaleString('en-IN')}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-limeaccent text-forest text-xs font-bold">
                  Save {discountPercent}%
                </span>
              </>
            )}
          </div>

          {/* Variants */}
          {variants.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-ink/60 mb-2">
                Select Capacity / Pack Option
              </p>
              <div className="flex flex-wrap gap-2.5">
                {variants.map((variant) => (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${
                      activeVariant?.id === variant.id
                        ? 'bg-forest text-white border-forest'
                        : 'bg-white text-ink border-ink/15 hover:border-forest'
                    }`}
                  >
                    {variant.label} — ₹{variant.price.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="inline-flex items-center gap-3 bg-white border border-ink/15 rounded-full px-3.5 py-2">
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="text-ink/75 hover:text-forest disabled:opacity-40"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-sm font-bold min-w-[20px] text-center">{quantity}</span>
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
                className="text-ink/75 hover:text-forest disabled:opacity-40"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={() => addToCart(product, activeVariant?.id, quantity)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-forest hover:bg-botanical text-white text-sm font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>{isOutOfStock ? 'Currently Unavailable' : 'Add to Cart'}</span>
            </button>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleBuyNow}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-limeaccent hover:bg-[#d2f070] text-forest text-sm font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span>Buy Now</span>
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              className={`p-3 rounded-full border transition-colors ${
                wishlisted
                  ? 'bg-forest text-white border-forest'
                  : 'bg-white text-ink border-ink/15 hover:border-forest'
              }`}
            >
              <Heart className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} />
            </button>
          </div>

          {product.isPlaceholderInfo && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-sage border border-botanical/20 text-xs text-ink/80">
              <Info className="w-4 h-4 text-forest shrink-0 mt-0.5" />
              <span>
                <strong>Medical &amp; Product Information Notice:</strong> Information below
                summarizes traditional Ayurvedic context for general educational awareness. Always
                verify the physical manufacturer label and consult a qualified physician before use.
              </span>
            </div>
          )}

          {/* Clean Expandable Accordion Sections for Ayurvedic Information */}
          <div className="bg-white rounded-2xl border border-ink/10 divide-y divide-ink/10">
            {accordionBlocks.map((block) => {
              const isOpen = openAccordions.includes(block.id);
              return (
                <div key={block.id}>
                  <button
                    type="button"
                    onClick={() => toggleAccordion(block.id)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-cream/50 transition-colors"
                  >
                    <h2 className="font-serif text-base font-bold text-ink">{block.title}</h2>
                    <ChevronDown
                      className={`w-4 h-4 text-ink/60 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-forest' : ''
                      }`}
                    />
                  </button>
                  {isOpen && <div className="px-5 pb-5 text-sm">{block.content}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Learn More About This Product (Linked Educational Blog) */}
      {product.enableEducationalArticle && associatedBlog && (
        <section
          className="mt-12 rounded-2xl bg-forest text-white p-6 sm:p-8 border border-botanical/40"
          aria-labelledby="learn-more-product-heading"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-4 aspect-[16/10] rounded-xl overflow-hidden bg-botanical/40">
              <img
                src={associatedBlog.featuredImage}
                alt={associatedBlog.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="md:col-span-8 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-limeaccent">
                <BookOpen className="w-4 h-4" />
                <span>Learn More About This Product</span>
              </div>
              <h2
                id="learn-more-product-heading"
                className="font-serif text-2xl sm:text-3xl font-bold leading-snug"
              >
                {associatedBlog.title}
              </h2>
              <p className="text-sm text-sage/90 leading-relaxed">{associatedBlog.shortIntro}</p>

              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  href={`/blogs/${associatedBlog.slug}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-limeaccent hover:bg-[#d2f070] text-forest text-sm font-semibold transition-colors"
                >
                  <span>Read Full Article</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setBlogSummaryOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/30 text-white text-sm font-medium hover:bg-white/10 transition-colors"
                >
                  <span>Quick Educational Summary</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="font-serif text-2xl font-bold text-ink mb-5">Related Formulations</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {related.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Optional Educational Summary Modal */}
      {blogSummaryOpen && associatedBlog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="fixed inset-0 bg-ink/55 backdrop-blur-[2px]"
            onClick={() => setBlogSummaryOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Educational Article Summary"
            className="relative z-10 w-full max-w-lg bg-white rounded-2xl border border-ink/10 p-6 space-y-4"
          >
            <button
              type="button"
              onClick={() => setBlogSummaryOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full inline-flex items-center justify-center hover:bg-sage"
              aria-label="Close summary modal"
            >
              <X className="w-5 h-5" />
            </button>

            <span className="inline-block px-3 py-1 rounded-full bg-sage text-forest text-xs font-semibold">
              {associatedBlog.category}
            </span>
            <h3 className="font-serif text-xl font-bold text-ink pr-6">{associatedBlog.title}</h3>
            <p className="text-sm text-ink/80 leading-relaxed">{associatedBlog.shortIntro}</p>
            <p className="text-xs text-ink/60 leading-relaxed">
              This summary is for educational orientation only and is not medical advice. Read the
              complete article for ingredient context, traditional background, and precautions.
            </p>
            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setBlogSummaryOpen(false)}
                className="px-4 py-2 rounded-full border border-ink/15 text-xs font-semibold text-ink"
              >
                Close
              </button>
              <Link
                href={`/blogs/${associatedBlog.slug}`}
                onClick={() => setBlogSummaryOpen(false)}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-forest text-white text-xs font-semibold hover:bg-botanical"
              >
                <span>Open Full Article</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

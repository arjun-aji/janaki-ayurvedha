'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, Leaf, ShoppingCart } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { Product } from '@/types/store';

interface ProductCardProps {
  product: Product;
  compactMobile?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, compactMobile = false }) => {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const wishlisted = isWishlisted(product.id);
  const isOutOfStock =
    product.status === 'out_of_stock' || product.stockStatus === 'out_of_stock';
  const hasDiscount =
    typeof product.regularPrice === 'number' &&
    product.regularPrice > product.price;

  return (
    <article
      className={`group bg-white rounded-2xl border border-ink/10 p-3 sm:p-3.5 flex flex-col justify-between transition-all duration-200 hover:border-botanical/35 hover:-translate-y-0.5 ${
        compactMobile ? 'min-w-[178px] sm:min-w-0 snap-start' : ''
      }`}
    >
      <div>
        <div className="relative aspect-[1/0.94] rounded-xl bg-cream overflow-hidden mb-3">
          {isOutOfStock ? (
            <span className="absolute top-2 right-2 z-10 px-2.5 py-0.5 rounded-full bg-ink/75 text-white text-[11px] font-semibold">
              Out of Stock
            </span>
          ) : product.bestseller ? (
            <span className="absolute top-2 right-2 z-10 px-2.5 py-0.5 rounded-full bg-forest text-white text-[11px] font-semibold">
              Bestseller
            </span>
          ) : null}

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(product);
            }}
            aria-label={
              wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`
            }
            className={`absolute top-2 left-2 z-10 w-7 h-7 rounded-full inline-flex items-center justify-center transition-colors ${
              wishlisted
                ? 'bg-forest text-white'
                : 'bg-white/90 text-ink/65 hover:text-forest hover:bg-white'
            }`}
          >
            <Heart className="w-3.5 h-3.5" fill={wishlisted ? 'currentColor' : 'none'} />
          </button>

          <Link href={`/product/${product.slug}`} prefetch={false} className="block w-full h-full">
            {product.image ? (
              <img
                src={product.image}
                alt={`${product.name} — ${product.brandName}`}
                loading="lazy"
                className="w-full h-full object-cover mix-blend-multiply group-hover:scale-[1.03] transition-transform duration-300"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-botanical/35">
                <Leaf className="w-10 h-10" />
              </div>
            )}
          </Link>
        </div>

        <Link href={`/product/${product.slug}`} prefetch={false} className="block mb-3">
          <p className="text-[11px] font-medium text-botanical/85 mb-0.5">{product.brandName}</p>
          <h3 className="font-sans text-[14.5px] font-bold text-ink leading-snug group-hover:text-forest transition-colors">
            {product.name}
          </h3>
          <p className="text-[12px] text-ink/65 mt-0.5 line-clamp-1">{product.shortDescription}</p>
        </Link>
      </div>

      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="flex items-baseline gap-1.5">
          <span className="text-[16.5px] font-bold text-ink tracking-tight">
            ₹{(product.price ?? 0).toLocaleString('en-IN')}
          </span>
          {hasDiscount && (
            <span className="text-[11.5px] text-ink/45 line-through">
              ₹{(product.regularPrice ?? 0).toLocaleString('en-IN')}
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={isOutOfStock}
          onClick={() => addToCart(product)}
          aria-label={`Add ${product.name} to cart`}
          className="w-9 h-7 rounded-md bg-botanical hover:bg-forest text-white inline-flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ShoppingCart className="w-4 h-4" strokeWidth={1.9} />
        </button>
      </div>
    </article>
  );
};

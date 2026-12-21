export interface Brand {
  id: string;
  slug: string;
  name: string;
  subtitle?: string;
  established?: string;
  description: string;
  origin: string;
  logoUrl?: string;
  order?: number;
  active?: boolean;
}

export interface HeroSlide {
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaTo: string;
}

export interface WhyChooseItem {
  id: string;
  title: string;
  description: string;
}

export interface SiteSettings {
  id: string;
  name: string;
  subtitle: string;
  legacy: string;
  location: string;
  shortLocation: string;
  phoneDisplay: string;
  phoneRaw: string;
  email: string;
  storeImage: string;
  heroBannerImage?: string;
  whatsappUrl: string;
  timingsPlaceholder: Array<{ day: string; hours: string }>;
  licencePlaceholders: Array<{ label: string; value: string }>;
  heroSlides: HeroSlide[];
  whyChooseUs: WhyChooseItem[];
  testimonials: Testimonial[];
  faqs: FAQItem[];
  updatedAt?: string;
}

export interface ProductVariant {
  id: string;
  label: string;
  price: number;
  regularPrice?: number;
  weightGrams?: number;
}

export interface IngredientDetail {
  name: string;
  description: string;
}

export type ProductStatus = 'active' | 'draft' | 'out_of_stock';
export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export interface ProductSEO {
  metaTitle?: string;
  metaDescription?: string;
  canonicalUrl?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  fullDescription?: string;
  brandId: string;
  brandName: string;
  category: string;

  // Pricing & inventory
  regularPrice: number;
  salePrice?: number;
  /** Effective selling price (salePrice ?? regularPrice) */
  price: number;
  stockStatus: StockStatus;
  stockCount?: number;
  weightQuantity?: string;
  weightGrams?: number;
  lengthCm?: number;
  widthCm?: number;
  heightCm?: number;
  sku?: string;
  status: ProductStatus;
  featured?: boolean;
  bestseller?: boolean;
  popularity: number;
  order?: number;

  // Media
  image: string;
  gallery: string[];
  variants: ProductVariant[];

  // Ayurvedic Product Information (all optional so partial records render cleanly)
  mainIngredients?: string;
  ingredientsDetails?: IngredientDetail[];
  indications?: string;
  directionsForUsage?: string;
  storageInstructions?: string;
  presentation?: string;
  classicalReference?: string;
  precautions?: string;
  additionalInfo?: string;
  manufacturerInfo?: string;

  // SEO & Educational Article link
  seo?: ProductSEO;
  enableEducationalArticle?: boolean;
  associatedBlogId?: string;
  isPlaceholderInfo?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type BlogStatus = 'draft' | 'published';

export interface BlogArticle {
  id: string;
  title: string;
  slug: string;
  category: string;
  featuredImage: string;
  shortIntro: string;
  /** Rich HTML content (sanitized before rendering) */
  content: string;
  keywords: string[];
  metaTitle: string;
  metaDescription: string;
  canonicalUrl?: string;
  authorName: string;
  publishedDate: string;
  status: BlogStatus;
  relatedProductIds: string[];
  createdAt: string;
  updatedAt: string;
}

export type PolicyType = 'return-refund' | 'cancellation' | 'shipping';

export interface PolicySection {
  heading: string;
  body: string;
}

export interface PolicyDocument {
  id: string;
  type: PolicyType;
  slug: 'return-refund-policy' | 'cancellation-policy' | 'shipping-policy';
  title: string;
  subtitle: string;
  clientReviewNote: string;
  sections: PolicySection[];
  updatedAt: string;
}

export interface CartItem {
  productId: string;
  variantId: string;
  variantLabel: string;
  name: string;
  brandName: string;
  price: number;
  image: string;
  slug: string;
  quantity: number;
  weightGrams?: number;
}

export interface CheckoutFormData {
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: 'razorpay_placeholder' | 'cod_placeholder' | 'upi_placeholder';
  notes?: string;
}

export interface SEOConfig {
  title: string;
  description: string;
}

export interface Testimonial {
  id: string;
  author: string;
  location: string;
  quote: string;
  rating: number;
  isSample: boolean;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface OrderItem {
  productId: string;
  variantId: string;
  variantLabel: string;
  name: string;
  brandName: string;
  price: number;
  image: string;
  slug: string;
  quantity: number;
  weightGrams?: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: 'razorpay_placeholder' | 'cod_placeholder' | 'upi_placeholder';
  notes?: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  trackingInfo?: string;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}

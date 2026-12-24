'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Boxes,
  ExternalLink,
  FileText,
  Layers,
  Leaf,
  Lock,
  LogOut,
  Package,
  Plus,
  Ruler,
  Save,
  Search,
  Settings,
  ShoppingBag,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import { BrandsManagerPanel } from '@/components/admin/BrandsManagerPanel';
import { InventoryManagerPanel } from '@/components/admin/InventoryManagerPanel';
import { OrdersManagerPanel } from '@/components/admin/OrdersManagerPanel';
import { RichTextEditor } from '@/components/admin/RichTextEditor';
import { SiteSettingsPanel } from '@/components/admin/SiteSettingsPanel';
import { useStore } from '@/context/StoreContext';
import { adminFetchJson } from '@/lib/adminFetch';
import {
  BlogArticle,
  BlogStatus,
  Brand,
  IngredientDetail,
  Order,
  PolicyDocument,
  PolicySection,
  PolicyType,
  Product,
  ProductStatus,
  SiteSettings,
  StockStatus
} from '@/types/store';

type AdminTab =
  | 'products'
  | 'inventory'
  | 'orders'
  | 'brands'
  | 'blogs'
  | 'policies'
  | 'settings';

interface VariantFormRow {
  id: string;
  label: string;
  price: string;
  regularPrice: string;
  weightGrams: string;
}

interface ProductFormState {
  id?: string;
  name: string;
  slug: string;
  brandId: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  regularPrice: string;
  salePrice: string;
  stockStatus: StockStatus;
  stockCount: string;
  weightQuantity: string;
  weightGrams: string;
  lengthCm: string;
  widthCm: string;
  heightCm: string;
  sku: string;
  status: ProductStatus;
  featured: boolean;
  bestseller: boolean;
  popularity: string;
  image: string;
  gallery: string[];
  variants: VariantFormRow[];
  mainIngredients: string;
  ingredientsDetails: IngredientDetail[];
  indications: string;
  directionsForUsage: string;
  storageInstructions: string;
  presentation: string;
  classicalReference: string;
  precautions: string;
  additionalInfo: string;
  manufacturerInfo: string;
  seoMetaTitle: string;
  seoMetaDescription: string;
  seoCanonicalUrl: string;
  enableEducationalArticle: boolean;
  blogLinkMode: 'existing' | 'new';
  associatedBlogId: string;
  // Inline new blog fields when creating alongside product
  newBlogTitle: string;
  newBlogSlug: string;
  newBlogCategory: string;
  newBlogImage: string;
  newBlogShortIntro: string;
  newBlogContent: string;
  newBlogKeywords: string;
  newBlogMetaTitle: string;
  newBlogMetaDescription: string;
  newBlogAuthor: string;
  newBlogStatus: BlogStatus;
}

interface BlogFormState {
  id?: string;
  title: string;
  slug: string;
  category: string;
  featuredImage: string;
  shortIntro: string;
  content: string;
  keywordsText: string;
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  authorName: string;
  publishedDate: string;
  status: BlogStatus;
  relatedProductIds: string[];
}

function emptyProductForm(defaultBrandId = ''): ProductFormState {
  return {
    name: '',
    slug: '',
    brandId: defaultBrandId,
    category: '',
    shortDescription: '',
    fullDescription: '',
    regularPrice: '',
    salePrice: '',
    stockStatus: 'in_stock',
    stockCount: '',
    weightQuantity: '',
    weightGrams: '',
    lengthCm: '',
    widthCm: '',
    heightCm: '',
    sku: '',
    status: 'active',
    featured: false,
    bestseller: false,
    popularity: '',
    image: '',
    gallery: [],
    variants: [],
    mainIngredients: '',
    ingredientsDetails: [],
    indications: '',
    directionsForUsage: '',
    storageInstructions: '',
    presentation: '',
    classicalReference: '',
    precautions: '',
    additionalInfo: '',
    manufacturerInfo: '',
    seoMetaTitle: '',
    seoMetaDescription: '',
    seoCanonicalUrl: '',
    enableEducationalArticle: false,
    blogLinkMode: 'existing',
    associatedBlogId: '',
    newBlogTitle: '',
    newBlogSlug: '',
    newBlogCategory: '',
    newBlogImage: '',
    newBlogShortIntro: '',
    newBlogContent: '',
    newBlogKeywords: '',
    newBlogMetaTitle: '',
    newBlogMetaDescription: '',
    newBlogAuthor: '',
    newBlogStatus: 'published'
  };
}

function emptyBlogForm(): BlogFormState {
  return {
    title: '',
    slug: '',
    category: 'Classical Formulations',
    featuredImage: 'https://pub-a948265a0c83439785a702f698d4b25b.r2.dev/site/ayurveda-way.jpg',
    shortIntro: '',
    content:
      '<h2>Introduction</h2><p>Write balanced, informative Ayurvedic educational content here without making unsupported medical cure claims.</p>',
    keywordsText: '',
    metaTitle: '',
    metaDescription: '',
    canonicalUrl: '',
    authorName: 'Janaki Ayurvedha Editorial Desk',
    publishedDate: new Date().toISOString().slice(0, 10),
    status: 'draft',
    relatedProductIds: []
  };
}

export const AdminDashboardClient: React.FC = () => {
  const { showToast } = useStore();
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('products');

  const [brands, setBrands] = useState<Brand[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reorderingProducts, setReorderingProducts] = useState(false);
  const [blogs, setBlogs] = useState<BlogArticle[]>([]);
  const [policies, setPolicies] = useState<PolicyDocument[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  // Forms
  const [productForm, setProductForm] = useState<ProductFormState>(() => emptyProductForm());
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [galleryInput, setGalleryInput] = useState('');
  const [savingProduct, setSavingProduct] = useState(false);

  const [blogForm, setBlogForm] = useState<BlogFormState>(emptyBlogForm);
  const [savingBlog, setSavingBlog] = useState(false);

  const [selectedPolicyType, setSelectedPolicyType] = useState<PolicyType>('return-refund');
  const [policyDraft, setPolicyDraft] = useState<PolicyDocument | null>(null);
  const [savingPolicy, setSavingPolicy] = useState(false);

  const loadAllCmsData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [brandRes, prodRes, orderRes, blogRes, polRes, setRes] = await Promise.all([
        fetch('/api/brands?includeInactive=true', { cache: 'no-store' }),
        fetch('/api/products?includeAll=true', { cache: 'no-store' }),
        fetch('/api/orders', { cache: 'no-store' }),
        fetch('/api/blogs?includeDrafts=true', { cache: 'no-store' }),
        fetch('/api/policies', { cache: 'no-store' }),
        fetch('/api/settings', { cache: 'no-store' })
      ]);

      if (brandRes.ok) {
        const d = (await brandRes.json()) as { brands: Brand[] };
        setBrands(d.brands);
        if (d.brands.length > 0) {
          setProductForm((prev) => (prev.brandId ? prev : { ...prev, brandId: d.brands[0].id }));
        }
      }
      if (prodRes.ok) {
        const d = (await prodRes.json()) as { products: Product[] };
        setProducts(d.products);
      }
      if (orderRes.ok) {
        const d = (await orderRes.json()) as { orders: Order[] };
        setOrders(Array.isArray(d.orders) ? d.orders : []);
      }
      if (blogRes.ok) {
        const d = (await blogRes.json()) as { blogs: BlogArticle[] };
        setBlogs(d.blogs);
      }
      if (polRes.ok) {
        const d = (await polRes.json()) as { policies: PolicyDocument[] };
        setPolicies(d.policies);
        const activePol = d.policies.find((p) => p.type === selectedPolicyType) ?? d.policies[0];
        if (activePol) setPolicyDraft(activePol);
      }
      if (setRes.ok) {
        const d = (await setRes.json()) as { settings: SiteSettings };
        setSiteSettings(d.settings);
      }
    } finally {
      setLoadingData(false);
    }
  }, [selectedPolicyType]);

  useEffect(() => {
    fetch('/api/admin/auth', { cache: 'no-store' })
      .then((res) => res.json() as Promise<{ authenticated?: boolean }>)
      .then((data) => {
        const isAuth = Boolean(data.authenticated);
        setAuthenticated(isAuth);
        if (isAuth) loadAllCmsData();
      })
      .catch(() => setAuthenticated(false));
  }, [loadAllCmsData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const res = await fetch('/api/admin/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode })
    });

    if (!res.ok) {
      const err = (await res.json()) as { error?: string };
      setAuthError(err.error || 'Authentication failed');
      return;
    }

    setAuthenticated(true);
    setPasscode('');
    showToast('Signed in to Janaki Admin CMS');
    loadAllCmsData();
  };

  const handleLogout = async () => {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    setAuthenticated(false);
    showToast('Signed out of Admin CMS', 'info');
  };

  // Upload image to Cloudflare R2 via protected /api/admin/upload endpoint
  const handleLocalFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    onLoadUrl: (url: string) => void,
    folder: 'products' | 'blogs' = 'products'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('Please choose an image under 5 MB', 'warning');
      e.target.value = '';
      return;
    }

    const body = new FormData();
    body.append('file', file);
    body.append('folder', folder);

    try {
      showToast('Uploading image to Cloudflare R2...', 'info');
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        showToast(data.error || 'R2 upload failed', 'warning');
      } else {
        onLoadUrl(data.url);
        showToast('Image uploaded to Cloudflare R2');
      }
    } catch {
      showToast('Network error during R2 upload', 'warning');
    } finally {
      e.target.value = '';
    }
  };

  // ---------- Product Handlers ----------
  const openAddProductModal = () => {
    setProductForm(emptyProductForm(brands[0]?.id || ''));
    setGalleryInput('');
    setIsProductModalOpen(true);
  };

  const handleEditProduct = (p: Product) => {
    setProductForm({
      id: p.id,
      name: p.name,
      slug: p.slug,
      brandId: p.brandId,
      category: p.category,
      shortDescription: p.shortDescription,
      fullDescription: p.fullDescription || '',
      regularPrice: String(p.regularPrice),
      salePrice: p.salePrice ? String(p.salePrice) : '',
      stockStatus: p.stockStatus,
      stockCount: p.stockCount !== undefined ? String(p.stockCount) : '',
      weightQuantity: p.weightQuantity || '',
      weightGrams: p.weightGrams !== undefined ? String(p.weightGrams) : '',
      lengthCm: p.lengthCm !== undefined ? String(p.lengthCm) : '',
      widthCm: p.widthCm !== undefined ? String(p.widthCm) : '',
      heightCm: p.heightCm !== undefined ? String(p.heightCm) : '',
      sku: p.sku || '',
      status: p.status,
      featured: Boolean(p.featured),
      bestseller: Boolean(p.bestseller),
      popularity: p.popularity !== undefined ? String(p.popularity) : '',
      image: p.image || '',
      gallery: p.gallery.length ? p.gallery : p.image ? [p.image] : [],
      variants: Array.isArray(p.variants)
        ? p.variants.map((v) => ({
            id: v.id,
            label: v.label,
            price: String(v.price ?? ''),
            regularPrice: v.regularPrice !== undefined ? String(v.regularPrice) : '',
            weightGrams: v.weightGrams !== undefined ? String(v.weightGrams) : ''
          }))
        : [],
      mainIngredients: p.mainIngredients || '',
      ingredientsDetails: p.ingredientsDetails || [],
      indications: p.indications || '',
      directionsForUsage: p.directionsForUsage || '',
      storageInstructions: p.storageInstructions || '',
      presentation: p.presentation || '',
      classicalReference: p.classicalReference || '',
      precautions: p.precautions || '',
      additionalInfo: p.additionalInfo || '',
      manufacturerInfo: p.manufacturerInfo || '',
      seoMetaTitle: p.seo?.metaTitle || '',
      seoMetaDescription: p.seo?.metaDescription || '',
      seoCanonicalUrl: p.seo?.canonicalUrl || '',
      enableEducationalArticle: Boolean(p.enableEducationalArticle),
      blogLinkMode: 'existing',
      associatedBlogId: p.associatedBlogId || '',
      newBlogTitle: '',
      newBlogSlug: '',
      newBlogCategory: '',
      newBlogImage: '',
      newBlogShortIntro: '',
      newBlogContent: '',
      newBlogKeywords: '',
      newBlogMetaTitle: '',
      newBlogMetaDescription: '',
      newBlogAuthor: '',
      newBlogStatus: 'published'
    });
    setGalleryInput('');
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const sanitizedVariants = productForm.variants
      .filter((v) => v.label.trim() && Number(v.price) > 0)
      .map((v, idx) => {
        const saleVal = Number(v.price);
        const regVal = v.regularPrice.trim() ? Number(v.regularPrice) : undefined;
        const wtVal = v.weightGrams.trim() ? Number(v.weightGrams) : undefined;
        return {
          id: v.id || `var-${Date.now()}-${idx}`,
          label: v.label.trim(),
          price: saleVal,
          regularPrice: regVal && regVal > 0 ? regVal : undefined,
          weightGrams: wtVal && wtVal > 0 ? wtVal : undefined
        };
      });

    if (!productForm.name.trim()) {
      showToast('Product name is required', 'warning');
      return;
    }

    const fallbackVariantPrice =
      sanitizedVariants.length > 0
        ? sanitizedVariants[0].regularPrice ?? sanitizedVariants[0].price
        : undefined;
    const regularNum = productForm.regularPrice.trim()
      ? Number(productForm.regularPrice)
      : fallbackVariantPrice ?? NaN;
    const saleNum = productForm.salePrice ? Number(productForm.salePrice) : undefined;
    if (Number.isNaN(regularNum) || regularNum <= 0) {
      showToast('Enter a valid regular price or add at least one pack option with a price', 'warning');
      return;
    }
    if (saleNum !== undefined && (Number.isNaN(saleNum) || saleNum <= 0 || saleNum > regularNum)) {
      showToast('Sale price must be positive and not exceed regular price', 'warning');
      return;
    }

    setSavingProduct(true);
    try {
      let linkedBlogId = productForm.associatedBlogId;

      // Option: Create new educational article inline when saving product
      if (productForm.enableEducationalArticle && productForm.blogLinkMode === 'new') {
        if (!productForm.newBlogTitle.trim() || !productForm.newBlogContent.trim()) {
          showToast('Please enter a title and content for the new educational article', 'warning');
          setSavingProduct(false);
          return;
        }

        const blogRes = await adminFetchJson<{ blog: BlogArticle }>('/api/blogs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: productForm.newBlogTitle.trim(),
            slug: productForm.newBlogSlug.trim() || productForm.newBlogTitle.trim(),
            category: productForm.newBlogCategory,
            featuredImage: productForm.newBlogImage || productForm.image,
            shortIntro:
              productForm.newBlogShortIntro.trim() ||
              `Educational overview for ${productForm.name}.`,
            content: productForm.newBlogContent,
            keywords: productForm.newBlogKeywords
              .split(',')
              .map((k) => k.trim())
              .filter(Boolean),
            metaTitle: productForm.newBlogMetaTitle.trim() || productForm.newBlogTitle.trim(),
            metaDescription:
              productForm.newBlogMetaDescription.trim() ||
              productForm.newBlogShortIntro.trim() ||
              productForm.newBlogTitle.trim(),
            authorName: productForm.newBlogAuthor.trim() || 'Janaki Ayurvedha Editorial Desk',
            publishedDate: new Date().toISOString().slice(0, 10),
            status: productForm.newBlogStatus,
            relatedProductIds: productForm.id ? [productForm.id] : []
          })
        });

        if (!blogRes.ok || !blogRes.data?.blog) {
          showToast(blogRes.error || 'Failed to create linked educational article', 'warning');
          setSavingProduct(false);
          return;
        }

        linkedBlogId = blogRes.data.blog.id;
      }

      const brandObj = brands.find((b) => b.id === productForm.brandId);
      const payload = {
        name: productForm.name.trim(),
        slug: productForm.slug.trim() || productForm.name.trim(),
        brandId: productForm.brandId,
        brandName: brandObj?.name || productForm.brandId,
        category: productForm.category.trim() || 'Ayurvedic Wellness',
        shortDescription:
          productForm.shortDescription.trim() || 'Classical Ayurvedic formulation',
        fullDescription: productForm.fullDescription.trim(),
        regularPrice: regularNum,
        salePrice: saleNum,
        stockStatus: productForm.stockStatus,
        stockCount: Number(productForm.stockCount) || 0,
        weightQuantity: productForm.weightQuantity.trim(),
        weightGrams: productForm.weightGrams.trim()
          ? Number(productForm.weightGrams) || undefined
          : undefined,
        lengthCm: productForm.lengthCm.trim()
          ? Number(productForm.lengthCm) || undefined
          : undefined,
        widthCm: productForm.widthCm.trim()
          ? Number(productForm.widthCm) || undefined
          : undefined,
        heightCm: productForm.heightCm.trim()
          ? Number(productForm.heightCm) || undefined
          : undefined,
        sku: productForm.sku.trim(),
        status: productForm.status,
        featured: productForm.featured,
        bestseller: productForm.bestseller,
        popularity: productForm.popularity.trim() ? Number(productForm.popularity) || 80 : 80,
        image: productForm.image.trim(),
        gallery: productForm.gallery.length
          ? productForm.gallery
          : productForm.image.trim()
          ? [productForm.image.trim()]
          : [],
        variants: sanitizedVariants,
        mainIngredients: productForm.mainIngredients.trim(),
        ingredientsDetails: productForm.ingredientsDetails.filter((i) => i.name.trim()),
        indications: productForm.indications.trim(),
        directionsForUsage: productForm.directionsForUsage.trim(),
        storageInstructions: productForm.storageInstructions.trim(),
        presentation: productForm.presentation.trim(),
        classicalReference: productForm.classicalReference.trim(),
        precautions: productForm.precautions.trim(),
        additionalInfo: productForm.additionalInfo.trim(),
        manufacturerInfo: productForm.manufacturerInfo.trim(),
        seo: {
          metaTitle: productForm.seoMetaTitle.trim(),
          metaDescription: productForm.seoMetaDescription.trim(),
          canonicalUrl: productForm.seoCanonicalUrl.trim()
        },
        enableEducationalArticle: productForm.enableEducationalArticle,
        associatedBlogId: productForm.enableEducationalArticle ? linkedBlogId || undefined : undefined
      };

      const res = await adminFetchJson<{ product: Product }>(
        productForm.id ? `/api/products/${productForm.id}` : '/api/products',
        {
          method: productForm.id ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }
      );

      if (!res.ok || !res.data?.product) {
        showToast(res.error || 'Unable to save product', 'warning');
        return;
      }

      const savedData = res.data;

      // Ensure newly created blog links back to the newly created product ID
      if (
        productForm.enableEducationalArticle &&
        productForm.blogLinkMode === 'new' &&
        linkedBlogId &&
        !productForm.id
      ) {
        await adminFetchJson(`/api/blogs/${linkedBlogId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ relatedProductIds: [savedData.product.id] })
        });
      }

      setProducts((prev) =>
        productForm.id
          ? prev.map((item) => (item.id === savedData.product.id ? savedData.product : item))
          : [savedData.product, ...prev]
      );
      showToast(productForm.id ? 'Product updated successfully' : 'New product published');
      setProductForm(emptyProductForm(brands[0]?.id || ''));
      setIsProductModalOpen(false);
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('Delete this product from the catalogue?')) return;
    const res = await adminFetchJson(`/api/products/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setProducts((prev) => prev.filter((item) => item.id !== id));
      showToast('Product deleted', 'info');
      if (productForm.id === id) setProductForm(emptyProductForm(brands[0]?.id || ''));
    } else {
      showToast(res.error || 'Failed to delete product', 'warning');
    }
  };

  const moveProduct = async (index: number, delta: -1 | 1) => {
    if (reorderingProducts) return;
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= products.length) return;
    const previous = products;
    const next = [...products];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    setProducts(next);
    setReorderingProducts(true);
    try {
      const res = await adminFetchJson<{ products: Product[] }>('/api/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderedIds: next.map((item) => item.id) })
      });
      if (!res.ok) {
        setProducts(previous);
        showToast(res.error || 'Failed to save catalog order', 'warning');
        return;
      }
      if (res.data?.products?.length) {
        setProducts(res.data.products);
      }
      showToast('Catalog display order updated');
    } finally {
      setReorderingProducts(false);
    }
  };

  // ---------- Blog Handlers ----------
  const handleEditBlog = (b: BlogArticle) => {
    setBlogForm({
      id: b.id,
      title: b.title,
      slug: b.slug,
      category: b.category,
      featuredImage: b.featuredImage,
      shortIntro: b.shortIntro,
      content: b.content,
      keywordsText: b.keywords.join(', '),
      metaTitle: b.metaTitle,
      metaDescription: b.metaDescription,
      canonicalUrl: b.canonicalUrl || '',
      authorName: b.authorName,
      publishedDate: b.publishedDate,
      status: b.status,
      relatedProductIds: b.relatedProductIds
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blogForm.title.trim() || !blogForm.content.trim()) {
      showToast('Blog title and article content are required', 'warning');
      return;
    }

    setSavingBlog(true);
    try {
      const payload = {
        title: blogForm.title.trim(),
        slug: blogForm.slug.trim() || blogForm.title.trim(),
        category: blogForm.category.trim() || 'Ayurveda Knowledge',
        featuredImage:
          blogForm.featuredImage.trim() ||
          'https://pub-a948265a0c83439785a702f698d4b25b.r2.dev/site/ayurveda-way.jpg',
        shortIntro: blogForm.shortIntro.trim() || blogForm.title.trim(),
        content: blogForm.content,
        keywords: blogForm.keywordsText
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean),
        metaTitle: blogForm.metaTitle.trim() || blogForm.title.trim(),
        metaDescription:
          blogForm.metaDescription.trim() || blogForm.shortIntro.trim() || blogForm.title.trim(),
        canonicalUrl: blogForm.canonicalUrl.trim() || undefined,
        authorName: blogForm.authorName.trim() || 'Janaki Ayurvedha Editorial Desk',
        publishedDate: blogForm.publishedDate,
        status: blogForm.status,
        relatedProductIds: blogForm.relatedProductIds
      };

      const res = await adminFetchJson<{ blog: BlogArticle }>(
        blogForm.id ? `/api/blogs/${blogForm.id}` : '/api/blogs',
        {
          method: blogForm.id ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }
      );

      if (!res.ok || !res.data?.blog) {
        showToast(res.error || 'Failed to save article', 'warning');
        return;
      }

      const savedBlog = res.data.blog;
      setBlogs((prev) =>
        blogForm.id
          ? prev.map((item) => (item.id === savedBlog.id ? savedBlog : item))
          : [savedBlog, ...prev]
      );
      showToast(blogForm.id ? 'Article updated' : 'Article created');
      setBlogForm(emptyBlogForm());
    } finally {
      setSavingBlog(false);
    }
  };

  const handleToggleBlogStatus = async (b: BlogArticle) => {
    const nextStatus: BlogStatus = b.status === 'published' ? 'draft' : 'published';
    const res = await adminFetchJson<{ blog: BlogArticle }>(`/api/blogs/${b.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus })
    });
    if (res.ok && res.data?.blog) {
      const updated = res.data.blog;
      setBlogs((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      showToast(nextStatus === 'published' ? 'Article published' : 'Article moved to draft');
    } else {
      showToast(res.error || 'Failed to update article status', 'warning');
    }
  };

  const handleDeleteBlog = async (id: string) => {
    if (!window.confirm('Delete this educational article?')) return;
    const res = await adminFetchJson(`/api/blogs/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setBlogs((prev) => prev.filter((item) => item.id !== id));
      showToast('Article deleted', 'info');
      if (blogForm.id === id) setBlogForm(emptyBlogForm());
    } else {
      showToast(res.error || 'Failed to delete article', 'warning');
    }
  };

  // ---------- Policy Handlers ----------
  const handleSelectPolicy = (type: PolicyType) => {
    setSelectedPolicyType(type);
    const found = policies.find((p) => p.type === type);
    if (found) setPolicyDraft({ ...found, sections: [...found.sections] });
  };

  const handleSavePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!policyDraft) return;
    setSavingPolicy(true);
    try {
      const res = await adminFetchJson<{ policy: PolicyDocument }>('/api/policies', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(policyDraft)
      });
      if (!res.ok || !res.data?.policy) {
        showToast(res.error || 'Failed to update policy', 'warning');
        return;
      }
      const savedPolicy = res.data.policy;
      setPolicies((prev) =>
        prev.map((p) => (p.type === savedPolicy.type ? savedPolicy : p))
      );
      setPolicyDraft(savedPolicy);
      showToast(`${savedPolicy.title} updated`);
    } finally {
      setSavingPolicy(false);
    }
  };

  if (authenticated === null) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center text-sm text-ink/60">
        Checking administrator session...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white rounded-2xl border border-ink/10 p-7 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-forest text-limeaccent inline-flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold text-ink">Admin CMS Sign In</h1>
              <p className="text-xs text-ink/60">Authorized store administrators only</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-ink/75 mb-1">
                Administrator Passcode
              </label>
              <input
                type="password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter admin passcode"
                className="w-full px-3.5 py-2.5 rounded-xl border border-ink/15 bg-cream/60 text-sm focus:outline-none focus:border-forest"
              />
              {authError && <p className="text-xs text-red-700 mt-1">{authError}</p>}
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-5 rounded-full bg-forest hover:bg-botanical text-white text-sm font-semibold transition-colors"
            >
              Sign In to CMS
            </button>
          </form>

          {process.env.NODE_ENV !== 'production' && (
            <p className="text-[11px] text-ink/60 bg-sage/70 p-3 rounded-xl">
              <strong>Local Dev Mode:</strong> Set <code>ADMIN_PASSCODE</code> in environment, or
              use default dev passcode <code>janaki-admin-2026</code>.
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1260px] mx-auto px-4 sm:px-7 py-8 sm:py-10 space-y-7">
      {/* Top Bar */}
      <div className="bg-forest text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-limeaccent">
            JANAKI AYURVEDHA STORE CMS
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold mt-1">
            Products, Inventory, Orders &amp; Policies
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-limeaccent text-forest text-xs font-semibold hover:bg-[#d2f070]"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Orders Page ({orders.length})</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/25 text-xs font-semibold hover:bg-white/10 w-fit"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-ink/10 pb-3">
        {[
          { id: 'products', label: `Products (${products.length})`, icon: Package },
          { id: 'inventory', label: 'Inventory & Stock', icon: Boxes },
          { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingBag },
          { id: 'brands', label: `Brands & Order (${brands.length})`, icon: Layers },
          { id: 'blogs', label: `Educational Blogs (${blogs.length})`, icon: BookOpen },
          { id: 'policies', label: 'Store Policies', icon: FileText },
          { id: 'settings', label: 'Site & Hero Settings', icon: Settings }
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as AdminTab)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                active
                  ? 'bg-forest text-white'
                  : 'bg-white border border-ink/10 text-ink/75 hover:bg-sage'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {loadingData && <p className="text-xs text-ink/60">Refreshing CMS data...</p>}

      {/* ==================== TAB 1: PRODUCTS ==================== */}
      {activeTab === 'products' && (
        <div className="space-y-5">
          {isProductModalOpen && (
            <div
              className="fixed inset-0 z-50 bg-ink/55 backdrop-blur-[2px] flex items-start justify-center p-3 sm:p-6 overflow-y-auto"
              role="dialog"
              aria-modal="true"
              aria-label={productForm.id ? 'Edit Product' : 'Add New Product'}
            >
              <form
                onSubmit={handleSaveProduct}
                className="relative w-full max-w-3xl my-4 bg-white rounded-2xl border border-ink/10 p-5 sm:p-7 space-y-6 shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-ink/10 pb-3.5">
                  <div>
                    <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink">
                      {productForm.id ? 'Edit Product' : 'Add New Product'}
                    </h2>
                    <p className="text-xs text-ink/60 mt-0.5">
                      Enter product details, shipping weight/dimensions, and optional Ayurvedic info.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsProductModalOpen(false)}
                    className="w-9 h-9 rounded-full inline-flex items-center justify-center hover:bg-sage text-ink/70"
                    aria-label="Close product modal"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Basic Product Info */}
                <div className="space-y-3.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-botanical">
                    1. Basic Product Information
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-ink/75 mb-1">
                        Product Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={productForm.name}
                        onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                        placeholder="e.g., Oushadhi Pramehoushadhi Choornam"
                        className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-ink/75 mb-1">
                        URL Slug
                      </label>
                      <input
                        type="text"
                        value={productForm.slug}
                        onChange={(e) => setProductForm({ ...productForm, slug: e.target.value })}
                        placeholder="auto-generated-from-name"
                        className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-ink/75 mb-1">Brand *</label>
                      <select
                        value={productForm.brandId}
                        onChange={(e) => setProductForm({ ...productForm, brandId: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm bg-white"
                      >
                        {brands.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-ink/75 mb-1">Category</label>
                      <input
                        type="text"
                        value={productForm.category}
                        onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                        placeholder="e.g., Classical Churnas, Skin Care"
                    className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink/75 mb-1">
                    Regular Price (₹) *
                  </label>
                  <input
                    type="number"
                    required={productForm.variants.length === 0}
                    min={1}
                    value={productForm.regularPrice}
                    onChange={(e) =>
                      setProductForm({ ...productForm, regularPrice: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink/75 mb-1">
                    Sale Price (₹)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={productForm.salePrice}
                    onChange={(e) => setProductForm({ ...productForm, salePrice: e.target.value })}
                    placeholder="Optional"
                    className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink/75 mb-1">
                    Weight / Quantity
                  </label>
                  <input
                    type="text"
                    value={productForm.weightQuantity}
                    onChange={(e) =>
                      setProductForm({ ...productForm, weightQuantity: e.target.value })
                    }
                    placeholder="e.g., 200 g"
                    className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink/75 mb-1">SKU</label>
                  <input
                    type="text"
                    value={productForm.sku}
                    onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                    placeholder="e.g., JAN-PRA-200"
                    className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink/75 mb-1">
                    Stock Count
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={productForm.stockCount}
                    onChange={(e) =>
                      setProductForm({ ...productForm, stockCount: e.target.value })
                    }
                    placeholder="e.g., 25"
                    className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink/75 mb-1">
                    Stock Availability
                  </label>
                  <select
                    value={productForm.stockStatus}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        stockStatus: e.target.value as StockStatus
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm bg-white"
                  >
                    <option value="in_stock">In Stock</option>
                    <option value="low_stock">Low Stock</option>
                    <option value="out_of_stock">Out of Stock</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-ink/75 mb-1">
                    Product Status
                  </label>
                  <select
                    value={productForm.status}
                    onChange={(e) =>
                      setProductForm({ ...productForm, status: e.target.value as ProductStatus })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm bg-white"
                  >
                    <option value="active">Active (Published)</option>
                    <option value="draft">Draft (Hidden from Sitemap &amp; Shop)</option>
                    <option value="out_of_stock">Out of Stock</option>
                  </select>
                </div>
              </div>

              {/* Shipping Weight & Dimensions */}
              <div className="p-4 rounded-xl bg-cream/70 border border-ink/10 space-y-3">
                <div className="flex items-center gap-2">
                  <Ruler className="w-4 h-4 text-botanical" />
                  <span className="text-xs font-bold uppercase tracking-wider text-botanical">
                    Shipping Weight &amp; Package Dimensions (Used for Shipping Calculation)
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-ink/75 mb-1">
                      Weight (grams)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="1"
                      value={productForm.weightGrams}
                      onChange={(e) =>
                        setProductForm({ ...productForm, weightGrams: e.target.value })
                      }
                      placeholder="e.g., 250"
                      className="w-full px-3 py-2 rounded-xl border border-ink/15 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-ink/75 mb-1">
                      Length (cm)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="0.1"
                      value={productForm.lengthCm}
                      onChange={(e) =>
                        setProductForm({ ...productForm, lengthCm: e.target.value })
                      }
                      placeholder="e.g., 12"
                      className="w-full px-3 py-2 rounded-xl border border-ink/15 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-ink/75 mb-1">
                      Width (cm)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="0.1"
                      value={productForm.widthCm}
                      onChange={(e) =>
                        setProductForm({ ...productForm, widthCm: e.target.value })
                      }
                      placeholder="e.g., 8"
                      className="w-full px-3 py-2 rounded-xl border border-ink/15 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-ink/75 mb-1">
                      Height (cm)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="0.1"
                      value={productForm.heightCm}
                      onChange={(e) =>
                        setProductForm({ ...productForm, heightCm: e.target.value })
                      }
                      placeholder="e.g., 6"
                      className="w-full px-3 py-2 rounded-xl border border-ink/15 bg-white text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Manual Pack Options / Capacity / Box / Strip Variants */}
              <div className="p-4 rounded-xl bg-sage/45 border border-botanical/20 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-forest">
                      Pack Options / Purchase Types &amp; Pricing
                    </p>
                    <p className="text-[11px] text-ink/65 mt-0.5">
                      Add any option customers can choose (e.g. 250 ml Bottle, 500 ml, 1 L, 1 Strip,
                      Half Box, Full Box) with its own price.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setProductForm((prev) => ({
                        ...prev,
                        variants: [
                          ...prev.variants,
                          {
                            id: `var-${Date.now()}-${prev.variants.length}`,
                            label: '',
                            price: '',
                            regularPrice: '',
                            weightGrams: ''
                          }
                        ]
                      }))
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-forest text-white text-xs font-semibold hover:bg-botanical shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Option</span>
                  </button>
                </div>

                {productForm.variants.length > 0 && (
                  <div className="space-y-2">
                    {productForm.variants.map((variant, idx) => (
                      <div
                        key={variant.id || idx}
                        className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-white p-2.5 rounded-xl border border-ink/10"
                      >
                        <input
                          type="text"
                          value={variant.label}
                          onChange={(e) => {
                            const next = [...productForm.variants];
                            next[idx] = { ...next[idx], label: e.target.value };
                            setProductForm({ ...productForm, variants: next });
                          }}
                          placeholder="Type (e.g. 500 ml / 1 Strip / Full Box)"
                          className="sm:col-span-5 px-2.5 py-1.5 rounded-lg border border-ink/15 text-xs"
                        />
                        <input
                          type="number"
                          min={1}
                          value={variant.price}
                          onChange={(e) => {
                            const next = [...productForm.variants];
                            next[idx] = { ...next[idx], price: e.target.value };
                            setProductForm({ ...productForm, variants: next });
                          }}
                          placeholder="Price (₹)"
                          className="sm:col-span-2 px-2.5 py-1.5 rounded-lg border border-ink/15 text-xs"
                        />
                        <input
                          type="number"
                          min={1}
                          value={variant.regularPrice}
                          onChange={(e) => {
                            const next = [...productForm.variants];
                            next[idx] = { ...next[idx], regularPrice: e.target.value };
                            setProductForm({ ...productForm, variants: next });
                          }}
                          placeholder="MRP (₹)"
                          className="sm:col-span-2 px-2.5 py-1.5 rounded-lg border border-ink/15 text-xs"
                        />
                        <input
                          type="number"
                          min={0}
                          value={variant.weightGrams}
                          onChange={(e) => {
                            const next = [...productForm.variants];
                            next[idx] = { ...next[idx], weightGrams: e.target.value };
                            setProductForm({ ...productForm, variants: next });
                          }}
                          placeholder="Wt (g)"
                          className="sm:col-span-2 px-2.5 py-1.5 rounded-lg border border-ink/15 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setProductForm((prev) => ({
                              ...prev,
                              variants: prev.variants.filter((_, i) => i !== idx)
                            }))
                          }
                          className="sm:col-span-1 text-xs font-bold text-red-700 hover:bg-red-50 rounded-lg py-1"
                          aria-label="Remove option"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink/75 mb-1">
                  Short Description
                </label>
                <input
                  type="text"
                  value={productForm.shortDescription}
                  onChange={(e) =>
                    setProductForm({ ...productForm, shortDescription: e.target.value })
                  }
                  placeholder="Concise summary for product cards"
                  className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink/75 mb-1">
                  Full Description
                </label>
                <textarea
                  rows={3}
                  value={productForm.fullDescription}
                  onChange={(e) =>
                    setProductForm({ ...productForm, fullDescription: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
                />
              </div>

              <div className="flex flex-wrap gap-5 pt-1 text-xs font-medium">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.featured}
                    onChange={(e) =>
                      setProductForm({ ...productForm, featured: e.target.checked })
                    }
                    className="accent-forest"
                  />
                  Featured Product
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.bestseller}
                    onChange={(e) =>
                      setProductForm({ ...productForm, bestseller: e.target.checked })
                    }
                    className="accent-forest"
                  />
                  Show &ldquo;Bestseller&rdquo; Badge
                </label>
                <label className="inline-flex items-center gap-2">
                  <span>Display Priority:</span>
                  <input
                    type="number"
                    min={1}
                    max={999}
                    value={productForm.popularity}
                    onChange={(e) =>
                      setProductForm({ ...productForm, popularity: e.target.value })
                    }
                    className="w-16 px-2 py-1 rounded-lg border border-ink/15 text-xs"
                  />
                </label>
              </div>
            </div>

            {/* Product Images & Gallery */}
            <div className="pt-4 border-t border-ink/10 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-botanical">
                2. Images &amp; Gallery (Cloudflare R2 Ready)
              </h3>
              <div className="flex flex-wrap gap-2 items-center">
                <input
                  type="text"
                  value={productForm.image}
                  onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                  placeholder="Primary image URL"
                  className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-ink/15 text-sm"
                />
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sage text-forest text-xs font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleLocalFileUpload(e, (url) =>
                        setProductForm((prev) => ({
                          ...prev,
                          image: url,
                          gallery: prev.gallery.includes(url) ? prev.gallery : [url, ...prev.gallery]
                        }))
                      )
                    }
                  />
                </label>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={galleryInput}
                  onChange={(e) => setGalleryInput(e.target.value)}
                  placeholder="Add extra gallery image URL..."
                  className="flex-1 px-3 py-2 rounded-xl border border-ink/15 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!galleryInput.trim()) return;
                    setProductForm((prev) => ({
                      ...prev,
                      gallery: [...prev.gallery, galleryInput.trim()]
                    }));
                    setGalleryInput('');
                  }}
                  className="px-3 py-2 rounded-xl border border-forest/30 text-xs font-semibold text-forest"
                >
                  Add Gallery URL
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {productForm.gallery.map((g, idx) => (
                  <div key={`${g}-${idx}`} className="relative w-14 h-14 rounded-lg overflow-hidden border border-ink/10">
                    <img src={g} alt="Gallery" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setProductForm((prev) => ({
                          ...prev,
                          gallery: prev.gallery.filter((_, i) => i !== idx)
                        }))
                      }
                      className="absolute top-0.5 right-0.5 bg-black/65 text-white rounded-full w-4 h-4 text-[10px] leading-none"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Ayurvedic Information */}
            <div className="pt-4 border-t border-ink/10 space-y-3.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-botanical">
                3. Ayurvedic Product Information (Optional Fields)
              </h3>
              <div>
                <label className="block text-xs font-semibold text-ink/75 mb-1">
                  Main Ingredients
                </label>
                <input
                  type="text"
                  value={productForm.mainIngredients}
                  onChange={(e) =>
                    setProductForm({ ...productForm, mainIngredients: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
                />
              </div>

              {/* Dynamic Ingredient Descriptions */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink/75">
                    Ingredients &amp; Descriptions
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setProductForm((prev) => ({
                        ...prev,
                        ingredientsDetails: [
                          ...prev.ingredientsDetails,
                          { name: '', description: '' }
                        ]
                      }))
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-forest"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Ingredient
                  </button>
                </div>
                {productForm.ingredientsDetails.map((ing, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <input
                      type="text"
                      value={ing.name}
                      onChange={(e) => {
                        const next = [...productForm.ingredientsDetails];
                        next[idx] = { ...next[idx], name: e.target.value };
                        setProductForm({ ...productForm, ingredientsDetails: next });
                      }}
                      placeholder="Ingredient name"
                      className="sm:col-span-4 px-3 py-1.5 rounded-lg border border-ink/15 text-xs"
                    />
                    <input
                      type="text"
                      value={ing.description}
                      onChange={(e) => {
                        const next = [...productForm.ingredientsDetails];
                        next[idx] = { ...next[idx], description: e.target.value };
                        setProductForm({ ...productForm, ingredientsDetails: next });
                      }}
                      placeholder="Description"
                      className="sm:col-span-7 px-3 py-1.5 rounded-lg border border-ink/15 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setProductForm((prev) => ({
                          ...prev,
                          ingredientsDetails: prev.ingredientsDetails.filter((_, i) => i !== idx)
                        }))
                      }
                      className="sm:col-span-1 text-xs text-red-700"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-ink/75 mb-1">
                    Indications / Traditional Uses
                  </label>
                  <textarea
                    rows={2}
                    value={productForm.indications}
                    onChange={(e) =>
                      setProductForm({ ...productForm, indications: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-ink/15 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink/75 mb-1">
                    Directions for Usage
                  </label>
                  <textarea
                    rows={2}
                    value={productForm.directionsForUsage}
                    onChange={(e) =>
                      setProductForm({ ...productForm, directionsForUsage: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-ink/15 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink/75 mb-1">
                    Storage Instructions
                  </label>
                  <textarea
                    rows={2}
                    value={productForm.storageInstructions}
                    onChange={(e) =>
                      setProductForm({ ...productForm, storageInstructions: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-ink/15 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink/75 mb-1">
                    Precautions &amp; Warnings
                  </label>
                  <textarea
                    rows={2}
                    value={productForm.precautions}
                    onChange={(e) =>
                      setProductForm({ ...productForm, precautions: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-ink/15 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink/75 mb-1">
                    Presentation (e.g., 200 gm powder)
                  </label>
                  <input
                    type="text"
                    value={productForm.presentation}
                    onChange={(e) =>
                      setProductForm({ ...productForm, presentation: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-ink/15 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink/75 mb-1">
                    Classical Reference / Classification
                  </label>
                  <input
                    type="text"
                    value={productForm.classicalReference}
                    onChange={(e) =>
                      setProductForm({ ...productForm, classicalReference: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-ink/15 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink/75 mb-1">
                    Manufacturer Information
                  </label>
                  <input
                    type="text"
                    value={productForm.manufacturerInfo}
                    onChange={(e) =>
                      setProductForm({ ...productForm, manufacturerInfo: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-ink/15 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink/75 mb-1">
                    Additional Information
                  </label>
                  <input
                    type="text"
                    value={productForm.additionalInfo}
                    onChange={(e) =>
                      setProductForm({ ...productForm, additionalInfo: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-ink/15 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Product SEO */}
            <div className="pt-4 border-t border-ink/10 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-botanical">
                4. Product SEO Metadata
              </h3>
              <input
                type="text"
                value={productForm.seoMetaTitle}
                onChange={(e) =>
                  setProductForm({ ...productForm, seoMetaTitle: e.target.value })
                }
                placeholder="Meta title (unique SEO title)"
                className="w-full px-3 py-2 rounded-xl border border-ink/15 text-xs"
              />
              <textarea
                rows={2}
                value={productForm.seoMetaDescription}
                onChange={(e) =>
                  setProductForm({ ...productForm, seoMetaDescription: e.target.value })
                }
                placeholder="Meta description"
                className="w-full px-3 py-2 rounded-xl border border-ink/15 text-xs"
              />
            </div>

            {/* Enable Educational Article for This Product */}
            <div className="pt-4 border-t border-ink/10 space-y-4">
              <label className="flex items-center gap-2.5 p-3.5 rounded-xl bg-sage/80 border border-botanical/20 cursor-pointer">
                <input
                  type="checkbox"
                  checked={productForm.enableEducationalArticle}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      enableEducationalArticle: e.target.checked
                    })
                  }
                  className="accent-forest w-4 h-4"
                />
                <div>
                  <p className="text-sm font-bold text-forest">
                    Enable Educational Article for This Product
                  </p>
                  <p className="text-xs text-ink/70">
                    Connect an existing article or author a new educational blog for this product.
                  </p>
                </div>
              </label>

              {productForm.enableEducationalArticle && (
                <div className="p-4 rounded-xl bg-cream border border-ink/10 space-y-4">
                  <div className="flex gap-3 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() =>
                        setProductForm({ ...productForm, blogLinkMode: 'existing' })
                      }
                      className={`px-3.5 py-1.5 rounded-full ${
                        productForm.blogLinkMode === 'existing'
                          ? 'bg-forest text-white'
                          : 'bg-white border border-ink/15'
                      }`}
                    >
                      Link Existing Article
                    </button>
                    <button
                      type="button"
                      onClick={() => setProductForm({ ...productForm, blogLinkMode: 'new' })}
                      className={`px-3.5 py-1.5 rounded-full ${
                        productForm.blogLinkMode === 'new'
                          ? 'bg-forest text-white'
                          : 'bg-white border border-ink/15'
                      }`}
                    >
                      Create &amp; Link New Article
                    </button>
                  </div>

                  {productForm.blogLinkMode === 'existing' ? (
                    <div>
                      <label className="block text-xs font-semibold text-ink/75 mb-1">
                        Select Educational Article
                      </label>
                      <select
                        value={productForm.associatedBlogId}
                        onChange={(e) =>
                          setProductForm({ ...productForm, associatedBlogId: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm bg-white"
                      >
                        <option value="">-- Choose an article --</option>
                        {blogs.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.title} ({b.status})
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={productForm.newBlogTitle}
                        onChange={(e) =>
                          setProductForm({ ...productForm, newBlogTitle: e.target.value })
                        }
                        placeholder="Blog title (e.g., Understanding Pramehoushadhi...)"
                        className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm bg-white"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          value={productForm.newBlogSlug}
                          onChange={(e) =>
                            setProductForm({ ...productForm, newBlogSlug: e.target.value })
                          }
                          placeholder="SEO URL slug (auto if blank)"
                          className="px-3 py-2 rounded-xl border border-ink/15 text-xs bg-white"
                        />
                        <select
                          value={productForm.newBlogStatus}
                          onChange={(e) =>
                            setProductForm({
                              ...productForm,
                              newBlogStatus: e.target.value as BlogStatus
                            })
                          }
                          className="px-3 py-2 rounded-xl border border-ink/15 text-xs bg-white"
                        >
                          <option value="published">Publish Immediately</option>
                          <option value="draft">Save as Draft</option>
                        </select>
                      </div>
                      <textarea
                        rows={2}
                        value={productForm.newBlogShortIntro}
                        onChange={(e) =>
                          setProductForm({ ...productForm, newBlogShortIntro: e.target.value })
                        }
                        placeholder="Short introduction shown on product page"
                        className="w-full px-3 py-2 rounded-xl border border-ink/15 text-xs bg-white"
                      />
                      <RichTextEditor
                        value={productForm.newBlogContent}
                        onChange={(html) =>
                          setProductForm({ ...productForm, newBlogContent: html })
                        }
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          value={productForm.newBlogMetaTitle}
                          onChange={(e) =>
                            setProductForm({ ...productForm, newBlogMetaTitle: e.target.value })
                          }
                          placeholder="Article Meta Title"
                          className="px-3 py-2 rounded-xl border border-ink/15 text-xs bg-white"
                        />
                        <input
                          type="text"
                          value={productForm.newBlogMetaDescription}
                          onChange={(e) =>
                            setProductForm({
                              ...productForm,
                              newBlogMetaDescription: e.target.value
                            })
                          }
                          placeholder="Article Meta Description"
                          className="px-3 py-2 rounded-xl border border-ink/15 text-xs bg-white"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

                <div className="pt-3 border-t border-ink/10 flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsProductModalOpen(false)}
                    className="px-5 py-2.5 rounded-full border border-ink/20 text-sm font-semibold text-ink/80 hover:bg-cream"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingProduct}
                    className="py-2.5 px-7 rounded-full bg-forest hover:bg-botanical text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    <span>
                      {savingProduct
                        ? 'Saving Product...'
                        : productForm.id
                        ? 'Save Product Changes'
                        : 'Add & Save Product'}
                    </span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Full-Width Catalogue Header + Search + Add Button */}
          <div className="bg-white rounded-2xl border border-ink/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-xl font-bold text-ink">
                Catalogue ({products.length})
              </h2>
              <p className="text-xs text-ink/60 mt-0.5">
                Arrange display order with arrows, edit product details, or delete items.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-ink/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Search catalogue..."
                  className="w-full sm:w-64 pl-9 pr-3 py-2 rounded-xl bg-cream/70 border border-ink/10 text-sm focus:outline-none focus:border-forest"
                />
              </div>

              <button
                type="button"
                onClick={openAddProductModal}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-forest hover:bg-botanical text-white text-sm font-semibold transition-colors shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Add Product</span>
              </button>
            </div>
          </div>

          {/* Full-Width Catalogue Products List */}
          <div className="space-y-2.5">
            {products
              .filter((p) => {
                if (!catalogSearch.trim()) return true;
                const q = catalogSearch.trim().toLowerCase();
                return (
                  p.name.toLowerCase().includes(q) ||
                  p.brandName.toLowerCase().includes(q) ||
                  (p.sku || '').toLowerCase().includes(q)
                );
              })
              .map((p, idx) => {
                const isFiltering = catalogSearch.trim().length > 0;
                const dims = [p.lengthCm, p.widthCm, p.heightCm].filter(
                  (n) => typeof n === 'number' && n > 0
                );
                return (
                  <div
                    key={p.id}
                    className="bg-white rounded-2xl border border-ink/10 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex flex-col items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          disabled={isFiltering || reorderingProducts || idx === 0}
                          onClick={() => moveProduct(idx, -1)}
                          className="w-7 h-6 rounded-md border border-ink/10 inline-flex items-center justify-center hover:bg-sage disabled:opacity-30"
                          title={isFiltering ? 'Clear search to reorder' : 'Move up in catalogue'}
                          aria-label={`Move ${p.name} up`}
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-[10px] font-bold text-ink/50">#{idx + 1}</span>
                        <button
                          type="button"
                          disabled={isFiltering || reorderingProducts || idx === products.length - 1}
                          onClick={() => moveProduct(idx, 1)}
                          className="w-7 h-6 rounded-md border border-ink/10 inline-flex items-center justify-center hover:bg-sage disabled:opacity-30"
                          title={isFiltering ? 'Clear search to reorder' : 'Move down in catalogue'}
                          aria-label={`Move ${p.name} down`}
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {p.image ? (
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-14 h-14 rounded-xl object-cover bg-cream shrink-0 border border-ink/5"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-xl bg-cream shrink-0 border border-ink/5 flex items-center justify-center text-botanical/40">
                          <Leaf className="w-6 h-6" />
                        </div>
                      )}

                      <div className="min-w-0">
                        <p className="font-semibold text-sm sm:text-[15px] text-ink truncate">
                          {p.name}
                        </p>
                        <p className="text-xs text-ink/65">
                          {p.brandName} • ₹{p.price}
                          {p.category ? ` • ${p.category}` : ''} •{' '}
                          <span className="uppercase font-semibold">{p.status}</span>
                        </p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-ink/55 mt-0.5">
                          <span>
                            Stock: <strong>{p.stockCount ?? 0}</strong> (
                            {p.stockStatus === 'out_of_stock'
                              ? 'Out of Stock'
                              : p.stockStatus === 'low_stock'
                              ? 'Low Stock'
                              : 'In Stock'}
                            )
                          </span>
                          {typeof p.weightGrams === 'number' && p.weightGrams > 0 && (
                            <span>Ship Wt: {p.weightGrams} g</span>
                          )}
                          {dims.length === 3 && (
                            <span>
                              Size: {p.lengthCm}×{p.widthCm}×{p.heightCm} cm
                            </span>
                          )}
                          {p.enableEducationalArticle && p.associatedBlogId && (
                            <span className="text-botanical font-medium">Blog linked</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      <Link
                        href={`/product/${p.slug}`}
                        target="_blank"
                        className="p-2 rounded-lg hover:bg-sage text-ink/60 border border-ink/10"
                        title="Preview live product"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleEditProduct(p)}
                        className="px-3.5 py-1.5 rounded-lg bg-sage text-forest text-xs font-semibold hover:bg-forest hover:text-white transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id)}
                        className="p-2 rounded-lg text-red-700 hover:bg-red-50 border border-red-100"
                        title="Delete product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* ==================== TAB 2: BLOGS ==================== */}
      {activeTab === 'blogs' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <form
            onSubmit={handleSaveBlog}
            className="lg:col-span-7 bg-white rounded-2xl border border-ink/10 p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold text-ink">
                {blogForm.id ? 'Edit Educational Article' : 'Create Educational Article'}
              </h2>
              {blogForm.id && (
                <button
                  type="button"
                  onClick={() => setBlogForm(emptyBlogForm())}
                  className="text-xs font-semibold text-forest hover:underline"
                >
                  + New Article
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-ink/75 mb-1">
                  Blog Title *
                </label>
                <input
                  type="text"
                  required
                  value={blogForm.title}
                  onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink/75 mb-1">
                  SEO URL Slug
                </label>
                <input
                  type="text"
                  value={blogForm.slug}
                  onChange={(e) => setBlogForm({ ...blogForm, slug: e.target.value })}
                  placeholder="auto-generated-from-title"
                  className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink/75 mb-1">Category</label>
                <input
                  type="text"
                  value={blogForm.category}
                  onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink/75 mb-1">Author Name</label>
                <input
                  type="text"
                  value={blogForm.authorName}
                  onChange={(e) => setBlogForm({ ...blogForm, authorName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink/75 mb-1">
                  Published Date &amp; Status
                </label>
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={blogForm.publishedDate}
                    onChange={(e) => setBlogForm({ ...blogForm, publishedDate: e.target.value })}
                    className="flex-1 px-2.5 py-2 rounded-xl border border-ink/15 text-xs"
                  />
                  <select
                    value={blogForm.status}
                    onChange={(e) =>
                      setBlogForm({ ...blogForm, status: e.target.value as BlogStatus })
                    }
                    className="px-2.5 py-2 rounded-xl border border-ink/15 text-xs bg-white"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink/75 mb-1">
                Featured Image
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={blogForm.featuredImage}
                  onChange={(e) => setBlogForm({ ...blogForm, featuredImage: e.target.value })}
                  className="flex-1 px-3 py-2 rounded-xl border border-ink/15 text-sm"
                />
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sage text-forest text-xs font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleLocalFileUpload(
                        e,
                        (url) =>
                          setBlogForm((prev) => ({ ...prev, featuredImage: url })),
                        'blogs'
                      )
                    }
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink/75 mb-1">
                Short Introduction
              </label>
              <textarea
                rows={2}
                value={blogForm.shortIntro}
                onChange={(e) => setBlogForm({ ...blogForm, shortIntro: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink/75 mb-1">
                Article Content (Rich Text Editor)
              </label>
              <RichTextEditor
                value={blogForm.content}
                onChange={(html) => setBlogForm({ ...blogForm, content: html })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={blogForm.keywordsText}
                onChange={(e) => setBlogForm({ ...blogForm, keywordsText: e.target.value })}
                placeholder="Keywords (comma-separated)"
                className="px-3 py-2 rounded-xl border border-ink/15 text-xs"
              />
              <input
                type="text"
                value={blogForm.metaTitle}
                onChange={(e) => setBlogForm({ ...blogForm, metaTitle: e.target.value })}
                placeholder="SEO Meta Title"
                className="px-3 py-2 rounded-xl border border-ink/15 text-xs"
              />
              <textarea
                rows={2}
                value={blogForm.metaDescription}
                onChange={(e) => setBlogForm({ ...blogForm, metaDescription: e.target.value })}
                placeholder="SEO Meta Description"
                className="sm:col-span-2 px-3 py-2 rounded-xl border border-ink/15 text-xs"
              />
            </div>

            <div>
              <p className="text-xs font-semibold text-ink/75 mb-2">Link Related Products</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-36 overflow-y-auto p-3 rounded-xl bg-cream border border-ink/10">
                {products.map((p) => {
                  const checked = blogForm.relatedProductIds.includes(p.id);
                  return (
                    <label key={p.id} className="inline-flex items-center gap-2 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          setBlogForm((prev) => ({
                            ...prev,
                            relatedProductIds: e.target.checked
                              ? [...prev.relatedProductIds, p.id]
                              : prev.relatedProductIds.filter((id) => id !== p.id)
                          }));
                        }}
                        className="accent-forest"
                      />
                      <span className="truncate">{p.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={savingBlog}
              className="w-full py-3 px-6 rounded-full bg-forest hover:bg-botanical text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>{savingBlog ? 'Saving Article...' : 'Save Article'}</span>
            </button>
          </form>

          {/* Blogs List */}
          <div className="lg:col-span-5 space-y-3">
            <h2 className="font-serif text-xl font-bold text-ink">
              All Articles ({blogs.length})
            </h2>
            <div className="space-y-3 max-h-[820px] overflow-y-auto pr-1">
              {blogs.map((b) => (
                <div
                  key={b.id}
                  className="bg-white rounded-2xl border border-ink/10 p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                          b.status === 'published'
                            ? 'bg-sage text-forest'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {b.status}
                      </span>
                      <h3 className="font-serif font-bold text-sm text-ink mt-1">{b.title}</h3>
                      <p className="text-[11px] text-ink/55">
                        /blogs/{b.slug} • {b.publishedDate}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleEditBlog(b)}
                      className="px-3 py-1 rounded-lg bg-sage text-forest text-xs font-semibold"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleBlogStatus(b)}
                      className="px-3 py-1 rounded-lg border border-ink/15 text-xs font-semibold text-ink/80"
                    >
                      {b.status === 'published' ? 'Unpublish' : 'Publish'}
                    </button>
                    {b.status === 'published' && (
                      <Link
                        href={`/blogs/${b.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 text-xs text-forest hover:underline ml-auto"
                      >
                        View <ExternalLink className="w-3 h-3" />
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteBlog(b.id)}
                      className="p-1.5 rounded-lg text-red-700 hover:bg-red-50"
                      title="Delete article"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 3: POLICIES ==================== */}
      {activeTab === 'policies' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {[
              { type: 'return-refund', label: 'Return & Refund Policy' },
              { type: 'cancellation', label: 'Cancellation Policy' },
              { type: 'shipping', label: 'Shipping Policy' }
            ].map((item) => (
              <button
                key={item.type}
                type="button"
                onClick={() => handleSelectPolicy(item.type as PolicyType)}
                className={`px-4 py-2 rounded-full text-xs font-semibold ${
                  selectedPolicyType === item.type
                    ? 'bg-forest text-white'
                    : 'bg-white border border-ink/10 text-ink/75'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {policyDraft && (
            <form
              onSubmit={handleSavePolicy}
              className="bg-white rounded-2xl border border-ink/10 p-6 space-y-4 max-w-3xl"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-bold text-ink">
                  Edit {policyDraft.title}
                </h2>
                <Link
                  href={`/${policyDraft.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-forest hover:underline"
                >
                  Open Live Page <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-ink/75 mb-1">Title</label>
                  <input
                    type="text"
                    value={policyDraft.title}
                    onChange={(e) =>
                      setPolicyDraft({ ...policyDraft, title: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink/75 mb-1">Subtitle</label>
                  <input
                    type="text"
                    value={policyDraft.subtitle}
                    onChange={(e) =>
                      setPolicyDraft({ ...policyDraft, subtitle: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-ink/15 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink/75 mb-1">
                  Client Review Banner Note
                </label>
                <input
                  type="text"
                  value={policyDraft.clientReviewNote}
                  onChange={(e) =>
                    setPolicyDraft({ ...policyDraft, clientReviewNote: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-ink/15 text-xs"
                />
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-botanical">
                    Policy Sections
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setPolicyDraft({
                        ...policyDraft,
                        sections: [
                          ...policyDraft.sections,
                          { heading: 'New Section', body: '' }
                        ]
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-forest"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Section
                  </button>
                </div>

                {policyDraft.sections.map((sec: PolicySection, idx: number) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-cream border border-ink/10 space-y-2">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={sec.heading}
                        onChange={(e) => {
                          const next = [...policyDraft.sections];
                          next[idx] = { ...next[idx], heading: e.target.value };
                          setPolicyDraft({ ...policyDraft, sections: next });
                        }}
                        className="flex-1 px-3 py-1.5 rounded-lg border border-ink/15 bg-white text-sm font-semibold"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setPolicyDraft({
                            ...policyDraft,
                            sections: policyDraft.sections.filter((_, i) => i !== idx)
                          })
                        }
                        className="text-xs text-red-700 px-2"
                      >
                        Remove
                      </button>
                    </div>
                    <textarea
                      rows={3}
                      value={sec.body}
                      onChange={(e) => {
                        const next = [...policyDraft.sections];
                        next[idx] = { ...next[idx], body: e.target.value };
                        setPolicyDraft({ ...policyDraft, sections: next });
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-ink/15 bg-white text-xs leading-relaxed"
                    />
                  </div>
                ))}
              </div>

              <button
                type="submit"
                disabled={savingPolicy}
                className="py-2.5 px-6 rounded-full bg-forest hover:bg-botanical text-white text-sm font-semibold inline-flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>{savingPolicy ? 'Saving Policy...' : 'Save Policy'}</span>
              </button>
            </form>
          )}
        </div>
      )}

      {/* ==================== TAB: INVENTORY & STOCK ==================== */}
      {activeTab === 'inventory' && (
        <InventoryManagerPanel products={products} onRefresh={loadAllCmsData} />
      )}

      {/* ==================== TAB: ORDERS ==================== */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-2xl font-bold text-ink">Customer Orders</h2>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-forest text-white text-xs font-semibold hover:bg-botanical"
            >
              <span>Open Dedicated Orders Page</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
          <OrdersManagerPanel orders={orders} onRefresh={loadAllCmsData} />
        </div>
      )}

      {/* ==================== TAB 4: BRANDS & DISPLAY ORDER ==================== */}
      {activeTab === 'brands' && (
        <BrandsManagerPanel
          brands={brands}
          onRefresh={loadAllCmsData}
          onBrandsUpdated={setBrands}
          onUploadImage={handleLocalFileUpload}
        />
      )}

      {/* ==================== TAB 5: SITE & CONTENT SETTINGS ==================== */}
      {activeTab === 'settings' && siteSettings && (
        <SiteSettingsPanel
          initialSettings={siteSettings}
          onRefresh={loadAllCmsData}
          onSettingsUpdated={setSiteSettings}
          onUploadImage={handleLocalFileUpload}
        />
      )}
    </div>
  );
};

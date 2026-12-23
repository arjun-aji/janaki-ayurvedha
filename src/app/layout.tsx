import type { Metadata } from 'next';
import { Inter, Lora } from 'next/font/google';
import { AccountModal } from '@/components/AccountModal';
import { CartDrawer } from '@/components/CartDrawer';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { InitialPreloader } from '@/components/InitialPreloader';
import { SearchModal } from '@/components/SearchModal';
import { ToastContainer } from '@/components/ToastContainer';
import { WhatsAppFloat } from '@/components/WhatsAppFloat';
import { StoreProvider } from '@/context/StoreContext';
import { createDefaultSiteSettings, getAllBrands, getSiteSettings } from '@/lib/cmsStore';
import { buildOrganizationJsonLd } from '@/lib/seo';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap'
});

const lora = Lora({
  subsets: ['latin'],
  variable: '--font-lora',
  display: 'swap'
});

export const metadata: Metadata = {
  title: {
    default: 'India Ayurveda Store | Janaki Ayurvedha Store (Oushadhi), Varkala, Kerala',
    template: '%s | India Ayurveda Store'
  },
  description:
    'India Ayurveda Store (physical dispensary: Janaki Ayurvedha Store, Oushadhi, Varkala, Kerala) — Ancient Ayurveda Wellness delivered to your doorstep.'
};

export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  let brands: Awaited<ReturnType<typeof getAllBrands>> = [];
  let settings: Awaited<ReturnType<typeof getSiteSettings>> | undefined;
  try {
    [brands, settings] = await Promise.all([getAllBrands(), getSiteSettings()]);
  } catch {
    brands = [];
  }

  const safeSettings = settings ?? createDefaultSiteSettings();
  const orgJsonLd = buildOrganizationJsonLd(safeSettings);

  return (
    <html lang="en" className={`${inter.variable} ${lora.variable}`}>
      <body className="min-h-screen flex flex-col bg-cream text-ink font-sans antialiased">
        <InitialPreloader />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <StoreProvider>
          <Header />
          <main className="flex-1 min-w-0 w-full overflow-x-clip">{children}</main>
          <Footer brands={brands} settings={safeSettings} />
          <CartDrawer />
          <SearchModal />
          <AccountModal />
          <ToastContainer />
          <WhatsAppFloat whatsappUrl={safeSettings.whatsappUrl} />
        </StoreProvider>
      </body>
    </html>
  );
}

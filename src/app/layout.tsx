import type { Metadata } from 'next';
import { Inter, Lora } from 'next/font/google';
import { AccountModal } from '@/components/AccountModal';
import { CartDrawer } from '@/components/CartDrawer';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { SearchModal } from '@/components/SearchModal';
import { ToastContainer } from '@/components/ToastContainer';
import { WhatsAppFloat } from '@/components/WhatsAppFloat';
import { StoreProvider } from '@/context/StoreContext';
import { getAllBrands, getSiteSettings } from '@/lib/cmsStore';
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
    default: 'Janaki Ayurvedha Store | Oushadhi — Authentic Ayurveda in Varkala, Kerala',
    template: '%s | Janaki Ayurvedha Store'
  },
  description:
    'Janaki Ayurvedha Store (Oushadhi) in Varkala, Kerala — Pure, traditional and authentic Ayurvedic formulations from Kottakkal, Arya Vaidya Sala, Vaidyaratnam, Dabur, Himalaya, Baidyanath, and Patanjali.'
};

export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [brands, settings] = await Promise.all([getAllBrands(), getSiteSettings()]);
  const orgJsonLd = buildOrganizationJsonLd(settings);

  return (
    <html lang="en" className={`${inter.variable} ${lora.variable}`}>
      <body className="min-h-screen flex flex-col bg-cream text-ink font-sans antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <StoreProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer brands={brands} settings={settings} />
          <CartDrawer />
          <SearchModal />
          <AccountModal />
          <ToastContainer />
          <WhatsAppFloat whatsappUrl={settings.whatsappUrl} />
        </StoreProvider>
      </body>
    </html>
  );
}

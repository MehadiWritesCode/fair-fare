import type { Metadata, Viewport } from "next";
import { Hind_Siliguri, Baloo_Da_2 } from "next/font/google";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const body = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

const display = Baloo_Da_2({
  subsets: ["bengali", "latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const DEFAULT_TITLE = `${SITE_NAME} | সরকারি রেটে ন্যায্য ভাড়া যাচাই`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "ভাড়া",
    "সিএনজি ভাড়া",
    "বাস ভাড়া",
    "ঢাকা",
    "ন্যায্য ভাড়া",
    "ভাড়া ক্যালকুলেটর",
    "fare calculator",
    "Dhaka CNG fare",
  ],
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "bn_BD",
    url: "/",
    title: DEFAULT_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: SITE_DESCRIPTION,
  },
  appleWebApp: {
    capable: true,
    title: SITE_NAME,
    statusBarStyle: "default",
  },
  formatDetection: { telephone: false },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#17283a",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="bn" className={`${body.variable} ${display.variable}`}>
      <body>{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = "https://futurebydesignforum.com";
const previewImage = "/images/frontend.jpg";
const siteIcon = "/images/site-icon.png";
const title = "Future By Design | Her Vision, Our Future";
const description =
  "Future By Design is a women's leadership forum at Beirut Arab University celebrating vision, resilience, impact, and the women shaping a better tomorrow.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: title,
    template: "%s | Future By Design",
  },
  description,
  applicationName: "Future By Design",
  keywords: [
    "Future By Design",
    "women's leadership forum",
    "Beirut Arab University",
    "Her Vision Our Future",
    "women in leadership",
  ],
  openGraph: {
    title,
    description,
    url: siteUrl,
    siteName: "Future By Design",
    type: "website",
    images: [
      {
        url: previewImage,
        width: 1200,
        height: 630,
        alt: "Future By Design event preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [previewImage],
  },
  icons: {
    icon: [
      { url: siteIcon, type: "image/png", sizes: "512x512" },
    ],
    shortcut: siteIcon,
    apple: siteIcon,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

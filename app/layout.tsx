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

const previewImage = "/images/frontend.jpg";
const description = "A women's leadership, resilience, and impact forum.";

export const metadata: Metadata = {
  metadataBase: new URL("https://futurebydesignforum.com"),
  title: "Future By Design",
  description,
  openGraph: {
    title: "Future By Design",
    description,
    url: "https://futurebydesignforum.com",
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
    title: "Future By Design",
    description,
    images: [previewImage],
  },
  icons: {
    icon: previewImage,
    shortcut: previewImage,
    apple: previewImage,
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

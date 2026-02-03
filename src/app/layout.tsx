import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DhanSathi - Smart Personal Finance App for India",
  description: "Track expenses, manage budgets, grow investments, and achieve financial freedom. Built for India, by Indians. Features UPI tracking, festival budgets, SIP calculator, bill reminders, and split expenses.",
  keywords: ["personal finance", "expense tracker", "budget app", "India", "UPI", "money management", "investment tracker", "bill reminder", "split expenses"],
  authors: [{ name: "DhanSathi" }],
  creator: "DhanSathi",
  publisher: "DhanSathi",
  openGraph: {
    title: "DhanSathi - Smart Personal Finance App for India",
    description: "Track expenses, manage budgets, grow investments, and achieve financial freedom. Built for India, by Indians.",
    url: "https://dhansathi.app",
    siteName: "DhanSathi",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "DhanSathi - Smart Personal Finance App for India",
    description: "Track expenses, manage budgets, grow investments. Built for India.",
  },
  robots: {
    index: true,
    follow: true,
  },
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      </head>
      <body className="font-sans antialiased">
        {children}
      </body>
    </html>
  );
}

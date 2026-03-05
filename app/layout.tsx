import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans, DM_Mono } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const dmMono = DM_Mono({
  variable: "--font-dm-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Myran Studio · Client Management Platform",
  description:
    "Premium multi-brand production workspace for AI-native fashion creative campaigns.",
  icons: {
    icon: "/myran-logo.jpeg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${cormorant.variable} ${dmSans.variable} ${dmMono.variable} antialiased`}
      >
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 4000,
            style: {
              borderRadius: "10px",
              fontFamily: "var(--font-dm-sans), system-ui, sans-serif",
              fontSize: "13px",
            },
            success: {
              style: {
                borderLeft: "4px solid var(--color-success)",
              },
            },
            error: {
              style: {
                borderLeft: "4px solid var(--color-error)",
              },
            },
          }}
        />
      </body>
    </html>
  );
}

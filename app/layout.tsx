import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ReduxProvider } from "@/lib/redux/provider";
import { ReactQueryProvider } from "@/lib/react-query/provider";
import { ThemeProvider } from "@/lib/theme/ThemeProvider";
import { Toaster } from "@/components/ui/sonner";
import { WebVitalsReporter } from "@/components/web-vitals-reporter";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "latin-ext"], // the rupee sign is in latin-ext
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "WheelShift Pro", template: "%s | WheelShift Pro" },
  description: "Vehicles, clients, sales and finance of a dealership",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // The font variables belong here: Tailwind sets the font on this element
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="antialiased">
        <ReduxProvider>
          <ThemeProvider>
            <ReactQueryProvider>
              <WebVitalsReporter />
              {children}
              <Toaster />
            </ReactQueryProvider>
          </ThemeProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}

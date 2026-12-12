import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AnalyticsProvider } from "@/components/layout/AnalyticsProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TripSync — Plan Group Adventures on Bucketlistt",
  description:
    "Stop saying 'kal dekhte hain'. Create a private group room, pick an adventure, agree on a budget, and book on Bucketlistt with just 10% today.",
  openGraph: {
    title: "TripSync — Plan Group Adventures on Bucketlistt",
    description:
      "Private group rooms to pick adventures, set a secret budget, pick dates, and book on Bucketlistt with just 10% today.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0B1020",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-dvh bg-[#FAF9F6] text-[#121726] antialiased flex flex-col">
        <AnalyticsProvider>{children}</AnalyticsProvider>
      </body>
    </html>
  );
}

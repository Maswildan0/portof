import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "wildan. | Finance, Data, Technology",
  description: "Muhammad Wildan Haidar Astofuat. Bridging finance, data, and technology.",
  openGraph: {
    title: "wildan. | Finance, Data, Technology",
    description: "Bridging finance, data, and technology.",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}

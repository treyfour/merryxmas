import type { Metadata, Viewport } from "next";
import { cover, display, text } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Merry Christmas, Mom",
  description: "A pop-up card that opens into a drive up the California coast, from San Francisco to Mendocino.",
  // Anyone with the link can open the card, but search engines should not list it
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#17473d",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${cover.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  );
}

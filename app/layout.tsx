import type { Metadata, Viewport } from "next";
import { cover, display, text } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Merry Christmas, the long way",
  description: "A pop-up card that opens into a drive up the California coast, from San Francisco to Mendocino.",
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

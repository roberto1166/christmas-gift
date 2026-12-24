import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Para ti",
  description: "Un mensaje especial para ti",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

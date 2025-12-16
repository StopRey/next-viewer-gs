import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Model Viewer",
  description: "3D Model Viewer powered by PlayCanvas",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}

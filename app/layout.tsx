import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { getProfile } from "@/lib/content";
import "./globals.css";

export function generateMetadata(): Metadata {
  const { name, tagline } = getProfile();
  // Set by Vercel. Link previews need full addresses for images.
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

  return {
    metadataBase: new URL(host ? `https://${host}` : "http://localhost:3000"),
    title: { default: name, template: `%s | ${name}` },
    description: tagline,
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <main className="mx-auto max-w-2xl px-5 py-10">{children}</main>
        <Analytics />
      </body>
    </html>
  );
}

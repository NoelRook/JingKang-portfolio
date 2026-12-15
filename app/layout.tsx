import type { Metadata } from "next";
import { Fraunces, Nunito_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { getProfile } from "@/lib/content";
import "./globals.css";

// Downloaded when the site is built and served from it, so visitors never contact Google.
// Fraunces changes shape with size, which the "opsz" axis carries.
const display = Fraunces({ subsets: ["latin"], axes: ["opsz"], variable: "--font-fraunces" });
const text = Nunito_Sans({ subsets: ["latin"], variable: "--font-nunito-sans" });

export function generateMetadata(): Metadata {
  const { name, tagline } = getProfile();
  // Set by Vercel. Link previews need full addresses for images.
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

  return {
    metadataBase: new URL(host ? `https://${host}` : "http://localhost:3000"),
    title: { default: name, template: `%s | ${name}` },
    description: tagline,
    // The picture is app/opengraph-image.png, a capture of the room. Case studies set their own.
    openGraph: { type: "website", siteName: name, title: name, description: tagline, url: "/" },
    twitter: { card: "summary_large_image", title: name, description: tagline },
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}

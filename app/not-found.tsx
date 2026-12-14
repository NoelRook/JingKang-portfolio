import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/PageShell";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <PageShell>
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="mt-4">There is nothing at this address.</p>
      <p className="mt-4">
        <Link href="/">Back to the portfolio</Link>
      </p>
    </PageShell>
  );
}

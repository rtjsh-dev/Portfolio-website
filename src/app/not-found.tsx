import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/PageTitle";

export const metadata: Metadata = { title: { absolute: "Page not found | Rajesh Thapa" }, robots: { index: false } };

export default function NotFound() {
  return (
    <div className="wrap page-top min-h-[60svh]">
      <PageTitle>There's no page here</PageTitle>
      <p className="lead mt-8 max-w-xl">The address may be mistyped, or the page has moved.</p>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link href="/" className="button">
          Go to the home page
        </Link>
        <Link href="/projects" className="link py-2">
          See projects
        </Link>
      </div>
    </div>
  );
}

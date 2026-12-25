import type { Metadata } from "next";
import { site, socials, skills } from "@/content/site";
import portrait from "@/assets/rajesh-thapa.webp";

export const absolute = (path: string) => new URL(path, site.url).toString();

/** One place for title, description, canonical and share tags, so pages can't disagree. */
export function pageMeta({
  title,
  description,
  path,
  image,
  imageAlt,
}: {
  title: string;
  description: string;
  path: string;
  image?: { src: string; width: number; height: number };
  imageAlt?: string;
}): Metadata {
  const images = image
    ? [{ url: image.src, width: image.width, height: image.height, alt: imageAlt }]
    : [{ url: "/og.jpg", width: 1200, height: 630, alt: "Rajesh Thapa in very large letters beside a blue ID card with his photo, hanging from a black strap" }];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: site.name, type: "website", locale: "en_US", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

const personId = `${site.url}/#person`;
const websiteId = `${site.url}/#website`;

export const personSchema = {
  "@type": "Person",
  "@id": personId,
  name: site.name,
  alternateName: [site.nameDevanagari, site.handle],
  url: site.url,
  image: absolute(portrait.src),
  jobTitle: site.role,
  description: site.description,
  homeLocation: {
    "@type": "Place",
    name: site.place,
    address: { "@type": "PostalAddress", addressLocality: "Okhaldhunga", addressCountry: "NP" },
  },
  affiliation: { "@type": "CollegeOrUniversity", name: "IOE Purwanchal Campus, Tribhuvan University" },
  knowsAbout: skills,
  sameAs: socials.filter((s) => s.label !== "Discord").map((s) => s.href),
};

export const websiteSchema = {
  "@type": "WebSite",
  "@id": websiteId,
  url: site.url,
  name: site.name,
  description: site.description,
  inLanguage: "en",
  publisher: { "@id": personId },
};

export const personRef = { "@id": personId };

export const breadcrumbs = (trail: [name: string, path: string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [["Home", "/"] as [string, string], ...trail].map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: absolute(path),
  })),
});

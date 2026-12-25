import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { nav, site } from "@/content/site";
import { absolute } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, lastModified: site.updated },
    ...nav.map(({ href }) => ({ url: absolute(href), lastModified: site.updated })),
    ...projects.map((p) => ({
      url: absolute(`/projects/${p.slug}`),
      lastModified: site.updated,
      images: [absolute(p.image.src)],
    })),
  ];
}

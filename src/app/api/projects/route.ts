import { NextResponse } from "next/server";
import { projects } from "@/content/projects";
import { absolute } from "@/lib/seo";

export const dynamic = "force-static";

export function GET() {
  return NextResponse.json(
    projects.map((p, i) => ({
      id: i + 1,
      title: p.title,
      description: p.summary,
      imageUrl: absolute(p.image.src),
      link: p.source,
      live: p.live,
      categories: [p.kind],
    })),
  );
}

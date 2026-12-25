import { NextResponse } from "next/server";
import { certifications } from "@/content/certifications";
import { absolute } from "@/lib/seo";

export const dynamic = "force-static";

export function GET() {
  return NextResponse.json(
    certifications.map((c, i) => ({
      id: i + 1,
      title: c.title,
      issuer: c.issuer,
      issuedDate: c.issued,
      imageUrl: absolute(c.image.src),
      link: c.link,
    })),
  );
}

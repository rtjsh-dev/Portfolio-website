import { CertificateWall } from "@/components/CertificateWall";
import { JsonLd } from "@/components/JsonLd";
import { certifications, formatIssued } from "@/content/certifications";
import { breadcrumbs, pageMeta } from "@/lib/seo";
import { toSlide } from "@/lib/slide";

export const metadata = pageMeta({
  title: "Certificates | Rajesh Thapa, Full-Stack Developer",
  description:
    "Certificates earned by Rajesh Thapa in React, Node.js, JavaScript, Python, Java and responsive web design, with the original document for each.",
  path: "/certifications",
});

export default function CertificationsPage() {
  return (
    <>
      <JsonLd graph={[breadcrumbs([["Certificates", "/certifications"]])]} />
      <div className="wrap page-top">
        <CertificateWall
          items={certifications.map(({ title, issuer, issued, link, image }) => ({
            title,
            issuer,
            issued: formatIssued(issued),
            link,
            slide: toSlide(image, 720),
          }))}
        />
      </div>
    </>
  );
}

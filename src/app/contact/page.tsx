import { ContactForm } from "@/components/ContactForm";
import { JsonLd } from "@/components/JsonLd";
import { PageTitle } from "@/components/PageTitle";
import { site, socials } from "@/content/site";
import { absolute, breadcrumbs, pageMeta, personRef } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Contact Rajesh Thapa | Full-Stack Developer in Nepal",
  description:
    "Contact Rajesh Thapa about a project, a role or a technical problem. Send a message, write to rajesh025thapa@gmail.com, or find me on GitHub and LinkedIn.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <JsonLd
        graph={[
          breadcrumbs([["Contact", "/contact"]]),
          { "@type": "ContactPage", url: absolute("/contact"), mainEntity: personRef },
        ]}
      />
      <div className="wrap page-top">
        <PageTitle>Contact</PageTitle>
        <div className="grid-12 mt-10 gap-y-14 lg:mt-14">
          <div className="lg:col-span-5!">
            <p className="lead max-w-sm">
              Tell me what you&apos;re building or where you&apos;re stuck. Every message comes straight to my inbox.
            </p>
            <p className="mt-8">
              <a href={`mailto:${site.email}`} className="link inline-block py-1.5 text-xl font-bold break-all">
                {site.email}
              </a>
            </p>
            <p>
              <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="link inline-block py-1.5 text-xl font-bold">
                {site.phone}
              </a>
            </p>
            <p className="mt-6 flex flex-wrap gap-x-5">
              {socials.map(({ label, href }) => (
                <a key={href} href={href} rel="me noopener" className="link py-2">
                  {label}
                </a>
              ))}
            </p>
          </div>
          <section aria-label="Send a message" className="lg:col-span-7!">
            <ContactForm />
          </section>
        </div>
      </div>
    </>
  );
}

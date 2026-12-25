import Link from "next/link";
import { contactQr } from "@/components/id-card/contact-qr";
import { IdCard } from "@/components/id-card/IdCard";
import { Roles } from "@/components/Roles";
import { Showcase } from "@/components/Showcase";
import { Tools } from "@/components/Tools";
import { certifications } from "@/content/certifications";
import { projects } from "@/content/projects";
import { education, experience, site } from "@/content/site";
import { toSlide } from "@/lib/slide";

export default function HomePage() {
  const [first, last] = site.name.split(" ");
  const shown = projects.map(({ slug, title, kind, year, summary, live, source, imageAlt, image }) => ({
    slug,
    title,
    kind,
    year,
    summary,
    live,
    source,
    imageAlt,
    slide: toSlide(image, 960),
  }));

  return (
    <>
      <section className="hero" data-stage>
        <div className="wrap hero-inner">
          <h1 className="hero-name">
            <span data-stretch>{first}</span> <span data-stretch>{last}</span>
          </h1>
          <div className="hero-say">
            <p className="lead max-w-md">
              Full-stack developer from {site.place}. I build web apps with React, Next.js and Node.js.
            </p>
            <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 sm:gap-x-6">
              <Link href="/projects" className="button">
                See projects
              </Link>
              <a href={site.cv} download="Rajesh-Thapa-CV.pdf" className="link py-2">
                Download CV
              </a>
            </p>
          </div>
          <IdCard qr={contactQr()} />
        </div>
      </section>

      <section className="wrap mt-24 lg:mt-0" aria-labelledby="projects">
        <h2 id="projects" className="sr-only">
          Projects
        </h2>
        <Showcase items={shown} />
      </section>

      <section className="wrap mt-(--section)" aria-labelledby="now">
        <h2 id="now" className="section-title mb-12 max-w-2xl lg:mb-16">
          Two roles and a degree, all at once
        </h2>
        <Roles items={[...experience, education[0]]} />
        <p className="mt-6">
          <Link href="/about" className="link">
            More about me
          </Link>
        </p>
      </section>

      <section className="wrap mt-(--section)" aria-labelledby="tools">
        <div className="grid-12 mb-12 items-end gap-y-5 lg:mb-16">
          <h2 id="tools" className="section-title md:col-span-7!">
            The wider the name, the more places I&apos;ve used it
          </h2>
          <p className="max-w-sm md:col-span-5!">
            I&apos;ve also taken courses in Python and Java. All {certifications.length} of my certificates are{" "}
            <Link href="/certifications" className="link">
              here to read
            </Link>
            .
          </p>
        </div>
        <Tools />
      </section>

      <section className="wrap mt-(--section)" aria-label="Contact">
        <p className="lead max-w-md">
          Write to me about a project, a role or a technical problem you&apos;re stuck on.
        </p>
        <a href={`mailto:${site.email}`} className="email link mt-6">
          {site.email}
        </a>
      </section>
    </>
  );
}

import Image from "next/image";
import Link from "next/link";
import portrait from "@/assets/rajesh-thapa.webp";
import { JsonLd } from "@/components/JsonLd";
import { PageTitle } from "@/components/PageTitle";
import { Roles } from "@/components/Roles";
import { Tilt } from "@/components/Tilt";
import { education, experience, pastExperience, site } from "@/content/site";
import { absolute, breadcrumbs, pageMeta, personRef } from "@/lib/seo";

export const metadata = pageMeta({
  title: "About Rajesh Thapa | Developer from Okhaldhunga, Nepal",
  description:
    "Rajesh Thapa is a full-stack developer and a computer engineering student at IOE Purwanchal Campus in Dharan, Nepal. Read about past work and teaching.",
  path: "/about",
});

const [degree, ...schools] = education;

export default function AboutPage() {
  return (
    <>
      <JsonLd
        graph={[
          breadcrumbs([["About", "/about"]]),
          { "@type": "ProfilePage", url: absolute("/about"), dateModified: site.updated, mainEntity: personRef },
        ]}
      />
      <div className="wrap page-top">
        <PageTitle>About Rajesh Thapa</PageTitle>
        <div className="grid-12 mt-10 items-start gap-y-12 lg:mt-14">
          <div className="lg:col-span-6!">
            <div className="lead space-y-5">
              <p>
                I&apos;m a full-stack developer from Okhaldhunga, in the hills of eastern Nepal. I study
                computer engineering at IOE Purwanchal Campus in Dharan, and I&apos;ve built React interfaces at
                Sayapatri Group.
              </p>
              <p>
                My latest project,{" "}
                <Link href="/projects/interview-master" className="link">
                  Interview Master
                </Link>
                , covers everything from the form a user fills in down to the database, with an AI model and a PDF
                printer in between.
              </p>
              <p>
                I also teach. I&apos;ve mentored a five-day HTML and CSS boot camp in Itahari, and I plan workshops and
                hackathons for ACES, my college&apos;s tech society.
              </p>
            </div>
            <p className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href="/contact" className="button">
                Contact me
              </Link>
              <a href={site.cv} download="Rajesh-Thapa-CV.pdf" className="link py-2">
                Download CV
              </a>
            </p>
          </div>
          <Tilt className="portrait lg:col-span-5! lg:col-start-8!">
            <Image
              src={portrait}
              alt="Rajesh Thapa in a dark suit and white shirt"
              preload
              sizes="(min-width: 1024px) 38vw, 92vw"
              className="portrait-scene aspect-4/5 w-full object-cover object-[50%_40%]"
            />
          </Tilt>
        </div>
      </div>
      <section className="wrap mt-(--section)" aria-labelledby="now">
        <h2 id="now" className="section-title mb-12 lg:mb-16">
          What I do now
        </h2>
        <Roles items={[...experience, degree]} />
      </section>
      <section className="wrap mt-(--section)" aria-labelledby="before">
        <h2 id="before" className="section-title">
          Before that
        </h2>
        <ul className="mt-10 grid gap-x-(--gap) gap-y-8 md:grid-cols-2">
          {[...pastExperience, ...schools].map((item) => (
            <li key={item.title} className="border-t-2 border-ink pt-4">
              <h3 className="item-title">{item.title}</h3>
              <p>
                {item.org}, <span className="whitespace-nowrap">{item.period}</span>
              </p>
              {item.description && <p className="mt-2 max-w-md text-muted">{item.description}</p>}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

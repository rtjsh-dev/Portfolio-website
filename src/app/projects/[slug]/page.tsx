import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { JsonLd } from "@/components/JsonLd";
import { LayerStack } from "@/components/LayerStack";
import { PageTitle } from "@/components/PageTitle";
import { getProject, projects } from "@/content/projects";
import { absolute, breadcrumbs, pageMeta, personRef } from "@/lib/seo";
import { titleSize } from "@/lib/title";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return pageMeta({
    title: `${project.title}: ${project.kind} by Rajesh Thapa`,
    description: project.metaDescription,
    path: `/projects/${project.slug}`,
    image: { src: `/og/${project.slug}.jpg`, width: 1200, height: 630 },
    imageAlt: project.imageAlt,
  });
}

export default async function ProjectPage({ params }: Props) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const path = `/projects/${project.slug}`;

  return (
    <>
      <JsonLd
        graph={[
          breadcrumbs([
            ["Projects", "/projects"],
            [project.title, path],
          ]),
          {
            "@type": "SoftwareApplication",
            name: project.title,
            description: project.metaDescription,
            url: project.live,
            mainEntityOfPage: absolute(path),
            image: absolute(project.image.src),
            applicationCategory: "WebApplication",
            operatingSystem: "Any",
            author: personRef,
          },
          {
            "@type": "SoftwareSourceCode",
            name: `${project.title} source code`,
            codeRepository: project.source,
            programmingLanguage: project.stack.includes("TypeScript") ? "TypeScript" : "JavaScript",
            author: personRef,
          },
        ]}
      />
      <article className="wrap page-top">
        <nav aria-label="Breadcrumb">
          <Link href="/projects" className="link inline-block py-2">
            All projects
          </Link>
        </nav>
        <PageTitle className="mt-4">{project.title}</PageTitle>
        <ViewTransition name={`shot-${project.slug}`} share="morph" default="none">
          <Image
            src={project.image}
            alt={project.imageAlt}
            quality={88}
            preload
            sizes="(min-width: 1440px) 1296px, 92vw"
            className="mt-10 h-auto w-full lg:mt-14"
          />
        </ViewTransition>

        <div className="grid-12 mt-12 gap-y-8 lg:mt-16">
          <p className="lead lg:col-span-7!">{project.intro}</p>
          <div className="lg:col-span-4! lg:col-start-9!">
            <p>
              {project.kind}, {project.year}
            </p>
            <p className="text-muted">{project.stack.join(", ")}</p>
            <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a href={project.live} className="button" rel="noopener">
                Open the app<span className="sr-only">: {project.title}</span>
              </a>
              <a href={project.source} className="link py-2" rel="noopener">
                Source code
              </a>
            </p>
          </div>
        </div>

        <section className="grid-12 mt-(--section) items-center gap-y-8" aria-labelledby="layers">
          <h2 id="layers" className="section-title lg:col-span-4!">
            What it&apos;s made of
          </h2>
          <div className="lg:col-span-8!">
            <LayerStack project={project} labelled sizes="(min-width: 1024px) 36vw, 66vw" />
          </div>
        </section>

        <section className="mt-(--section)" aria-labelledby="notes">
          <h2 id="notes" className="section-title">
            How it behaves
          </h2>
          <div className="grid-12 mt-10 gap-y-10 lg:mt-14">
            {project.notes.map((note) => (
              <div key={note.heading} className="border-t-2 border-ink pt-4 md:col-span-6!">
                <h3 className="item-title max-w-md">{note.heading}</h3>
                <p className="mt-3 max-w-prose">{note.body}</p>
              </div>
            ))}
          </div>
        </section>

        <p className="mt-(--section)">
          Next project
          <Link
            href={`/projects/${next.slug}`}
            className="page-title stretch mt-2 block font-extrabold"
            style={titleSize(next.title)}
          >
            {next.title}
          </Link>
        </p>
      </article>
    </>
  );
}

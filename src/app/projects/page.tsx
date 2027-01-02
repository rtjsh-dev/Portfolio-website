import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { LayerStack } from "@/components/LayerStack";
import { PageTitle } from "@/components/PageTitle";
import { projects } from "@/content/projects";
import { absolute, breadcrumbs, pageMeta } from "@/lib/seo";
import { titleSize } from "@/lib/title";

const description =
  "Web apps by Rajesh Thapa: an AI interview coach in Node.js and React, a daily task board and a cinema booking site with live seat maps. Each has a live demo and source code.";

export const metadata = pageMeta({
  title: "Projects by Rajesh Thapa | React and Node.js Apps",
  description,
  path: "/projects",
});

export default function ProjectsPage() {
  return (
    <>
      <JsonLd
        graph={[
          breadcrumbs([["Projects", "/projects"]]),
          {
            "@type": "ItemList",
            itemListElement: projects.map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: p.title,
              url: absolute(`/projects/${p.slug}`),
            })),
          },
        ]}
      />
      <div className="wrap page-top">
        <PageTitle>Projects</PageTitle>
        <p className="lead mt-8 max-w-lg">
          Three apps, all live, all with their source on GitHub. Each stack shows what an app is made of, from the
          screen you use down to where its data lives.
        </p>
        {projects.map((project, i) => (
          <article key={project.slug} className="grid-12 mt-20 items-center gap-y-8 lg:mt-32">
            <div className="title-column lg:col-span-4!" style={titleSize(...projects.map((p) => p.title))}>
              <h2 className="section-title">
                <Link href={`/projects/${project.slug}`} className="hover:text-accent">
                  {project.title}
                </Link>
              </h2>
              <p className="mt-5 max-w-sm">{project.summary}</p>
              <p className="mt-2 text-muted">
                {project.kind}, {project.year}
              </p>
              <p className="mt-4 flex flex-wrap gap-x-5">
                <Link href={`/projects/${project.slug}`} className="link py-2">
                  How it works<span className="sr-only">: {project.title}</span>
                </Link>
                <a href={project.live} className="link py-2" rel="noopener">
                  Live site<span className="sr-only">: {project.title}</span>
                </a>
                <a href={project.source} className="link py-2" rel="noopener">
                  Source<span className="sr-only">: {project.title}</span>
                </a>
              </p>
            </div>
            <div className="lg:col-span-8!">
              <LayerStack project={project} labelled sizes="(min-width: 1024px) 36vw, 66vw" priority={i === 0} />
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

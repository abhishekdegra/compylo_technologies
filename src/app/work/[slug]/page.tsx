import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays } from "lucide-react";
import { CTA } from "@/components/cta";
import { JsonLd } from "@/components/json-ld";
import { getProjects } from "@/lib/content";
import { buildProjectEntity, buildProjectMetadata, getInnerPageJsonLd } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";
import { getWebsiteSections } from "@/lib/website-settings";
import styles from "./project-detail.module.css";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const projects = await getProjects();
  const project = projects.find((item) => item.slug === slug);
  if (!project) return {};
  return buildProjectMetadata(project);
}

export default async function ProjectDetailPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const [projects, sections] = await Promise.all([getProjects(), getWebsiteSections()]);
  const index = projects.findIndex((item) => item.slug === slug);
  if (index === -1) notFound();

  const project = projects[index];
  const prevProject = index > 0 ? projects[index - 1] : null;
  const nextProject = index < projects.length - 1 ? projects[index + 1] : null;

  const structuredData = await getInnerPageJsonLd({
    crumbs: [
      { name: "Home", path: "/" },
      { name: "Work", path: "/work" },
      { name: project.title, path: `/work/${project.slug}` },
    ],
    extraEntities: [buildProjectEntity(project, absoluteUrl(`/work/${project.slug}`))],
  });

  return (
    <>
      <JsonLd data={structuredData} />
      <section className={styles.hero} aria-labelledby="project-title">
        <div className="shell">
          <Link href="/work#work-examples" className={styles.crumb}>
            <ArrowLeft size={16} aria-hidden="true" /> Back to Selected work
          </Link>
          <div className={styles.heroGrid}>
            <div className={styles.copy}>
              <p className="eyebrow">{project.industry}</p>
              <h1 id="project-title">{project.title}</h1>
              <p className={styles.lead}>{project.summary}</p>
              <div className={styles.actions}>
                <Link href="/contact#project-brief" className="button">
                  Start a similar project
                </Link>
                <Link href="/book#call-booking" className="button button-secondary">
                  <CalendarDays size={18} aria-hidden="true" /> Book a free call
                </Link>
              </div>
            </div>
            {project.imageUrl && (
              <div className={styles.visual}>
                <Image
                  src={project.imageUrl}
                  alt={`${project.title} (${project.industry}) project preview`}
                  fill
                  sizes="(max-width: 860px) 92vw, 600px"
                  preload
                />
              </div>
            )}
          </div>
        </div>
      </section>

      <section className={`section ${styles.overview}`}>
        <div className="shell">
          <div className={styles.overviewGrid}>
            <article className={styles.story}>
              <h2>Project overview</h2>
              <p>{project.description || project.summary}</p>
              {project.services.length > 0 && (
                <>
                  <h3>Capabilities &amp; stack</h3>
                  <ul className="studio-tags" role="list">
                    {project.services.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </>
              )}
              {project.projectUrl && (
                <p>
                  <a href={project.projectUrl} target="_blank" rel="noreferrer" className="text-link">
                    Visit live project <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                </p>
              )}
            </article>
            <aside className={styles.metaCard} aria-label="Project summary">
              <h3>At a glance</h3>
              <dl className={styles.metaList}>
                <div>
                  <dt>Category</dt>
                  <dd>{project.industry}</dd>
                </div>
                <div>
                  <dt>Built by</dt>
                  <dd>Compylo Technologies</dd>
                </div>
                {project.services.length > 0 && (
                  <div>
                    <dt>Deliverables</dt>
                    <dd>{project.services.join(" · ")}</dd>
                  </div>
                )}
              </dl>
            </aside>
          </div>

          {(prevProject || nextProject) && (
            <nav className={styles.pager} aria-label="More projects">
              {prevProject ? (
                <Link href={`/work/${prevProject.slug}`}>
                  <ArrowLeft size={16} aria-hidden="true" /> {prevProject.title}
                </Link>
              ) : (
                <span />
              )}
              {nextProject && (
                <Link href={`/work/${nextProject.slug}`}>
                  {nextProject.title} <ArrowRight size={16} aria-hidden="true" />
                </Link>
              )}
            </nav>
          )}
        </div>
      </section>

      {sections.workCta.enabled && (
        <CTA title={sections.workCta.title} text={sections.workCta.text} variant="portfolio" />
      )}
    </>
  );
}

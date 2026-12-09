import Image from "next/image";
import { ArrowUpRight, PanelsTopLeft } from "lucide-react";
import { FragmentScroll } from "@/components/fragment-scroll";
import type { PublicProject } from "@/lib/fallback-data";
import { ProjectMotion } from "./project-motion";
import styles from "./portfolio.module.css";

export function ProjectPortfolio({ projects }: { projects: PublicProject[] }) {
  return (
    <section className={`section ${styles.portfolio}`} id="work-examples" aria-labelledby="selected-projects-title">
      <FragmentScroll id="work-examples" />
      <div className="shell">
        <h2 id="selected-projects-title" className="studio-title">Selected projects.</h2>
        <div className={styles.grid} data-work-projects>
          {projects.map((project, index) => (
            <article className={styles.project} key={project.id} data-work-project>
              <div className={styles.media}>
                {project.imageUrl ? (
                  <Image src={project.imageUrl} alt={`${project.title} (${project.industry}) project preview`} fill
                    sizes={index === 0 || index % 3 === 1 && index === projects.length - 1
                      ? "(max-width: 680px) 94vw, (max-width: 1200px) 55vw, 660px"
                      : "(max-width: 680px) 94vw, (max-width: 960px) 46vw, 390px"} />
                ) : <span className={styles.placeholder} aria-hidden="true"><PanelsTopLeft size={45} strokeWidth={1.25} /></span>}
              </div>
              <div className={styles.copy}>
                <p className="studio-kicker">{project.industry}</p>
                <h3>{project.title}</h3>
                <p>{project.summary}</p>
                {project.services.length > 0 && <ul className="studio-tags" role="list">{project.services.map((service, index) => <li key={index}>{service}</li>)}</ul>}
                {project.description && <details className={styles.details}><summary>Project details</summary><p>{project.description}</p></details>}
                {project.projectUrl && <a href={project.projectUrl} target="_blank" rel="noreferrer" className={styles.link} aria-label={`View ${project.title} project`}>View project <ArrowUpRight size={16} aria-hidden="true" /></a>}
              </div>
            </article>
          ))}
        </div>
      </div>
      <ProjectMotion />
    </section>
  );
}

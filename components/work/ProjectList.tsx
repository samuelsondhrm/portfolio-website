import { ScrambleText } from "@/components/site/ScrambleText";
import { contact, work } from "@/content/site";
import { getRepoMeta } from "@/lib/github";
import { publicRepo, type Project } from "@/lib/projects";
import { ProjectListMotion } from "./ProjectListMotion";
import { ProjectRow } from "./ProjectRow";

export async function ProjectList({ projects }: { projects: Project[] }) {
  const repos = await Promise.all(projects.map((project) => getRepoMeta(publicRepo(project))));

  return (
    <section id="work" className="shell py-16 md:py-24" aria-labelledby="work-heading" data-section="work">
      <h2 id="work-heading" className="font-display text-section font-bold">
        <ScrambleText trigger="view">{work.heading}</ScrambleText>
      </h2>
      {projects.length > 0 ? (
        <ol className="mt-8 border-t border-ink" data-project-list="">
          {projects.map((project, i) => (
            <ProjectRow key={project.slug} project={project} index={i} repo={repos[i]} />
          ))}
        </ol>
      ) : (
        <p className="mt-6">
          {work.empty}{" "}
          <a href={contact.github.href} className="link">
            {contact.github.label}
          </a>
        </p>
      )}
      {/* A9 mounts the thumbnail that follows the cursor here. */}
      <div data-row-preview-mount="" aria-hidden="true" />
      <ProjectListMotion />
    </section>
  );
}

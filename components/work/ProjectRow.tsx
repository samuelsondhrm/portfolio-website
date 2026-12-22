import { getImageProps } from "next/image";
import Link from "next/link";
import { ScrambleText } from "@/components/site/ScrambleText";
import { work } from "@/content/site";
import { formatMonth, type RepoMeta } from "@/lib/github";
import { projectHref, type Project } from "@/lib/projects";

type Props = { project: Project; index: number; repo: RepoMeta };

export function ProjectRow({ project, index, repo }: Props) {
  const href = projectHref(project);
  const pushed = formatMonth(repo.pushedAt);
  const stack = project.stack.length > 0 ? project.stack.slice(0, 4) : [repo.language];
  const stackLine = stack.filter(Boolean).join(", ");
  const facts = [
    project.period,
    project.team,
    pushed && `last push ${pushed}`,
    repo.stars ? `${repo.stars} ${repo.stars === 1 ? "star" : "stars"}` : null,
  ].filter(Boolean);
  // The cursor preview is 320px wide. The full card would cost ten times more.
  const preview =
    project.card &&
    getImageProps({ src: project.card.src, alt: "", width: 320, height: 200 }).props.src;
  const name = <ScrambleText trigger="hover">{project.title}</ScrambleText>;

  return (
    <li
      className="project-row"
      data-project-row={project.slug}
      data-linked={href ? "" : undefined}
      data-preview={preview ?? undefined}
    >
      <div className="grid grid-cols-[6rem_1fr] gap-x-4 py-5 md:grid-cols-12 md:gap-x-6 md:px-4 md:py-8">
        <div className="md:hidden">
          {project.card && (
            // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- optimized props, without the client code of <Image>
            <img
              {...getImageProps({
                src: project.card.src,
                alt: "",
                width: project.card.width,
                height: project.card.height,
                sizes: "96px",
                className: "w-full",
              }).props}
            />
          )}
        </div>
        <p
          className="hidden font-display text-2xl leading-none text-ink-mute md:col-span-1 md:block project-row-meta"
          aria-hidden="true"
        >
          {String(index + 1).padStart(2, "0")}
        </p>
        <div className="min-w-0 md:col-span-7">
          <h3 className="font-display text-base leading-tight font-bold break-words sm:text-lg md:text-2xl">
            {href ? (
              <Link href={href} className="project-row-link">
                {name}
              </Link>
            ) : (
              name
            )}
          </h3>
          {project.oneLiner && (
            <p className="mt-2 max-w-[58ch] text-sm md:text-base">{project.oneLiner}</p>
          )}
          {project.award && (
            <p className="mt-2 text-sm font-medium text-accent-text">{project.award}</p>
          )}
        </div>
        <div className="project-row-meta text-sm text-ink-mute max-md:col-start-2 max-md:mt-3 md:col-span-4">
          {stackLine && <p>{stackLine}</p>}
          {facts.length > 0 && <p className="mt-1">{facts.join(" / ")}</p>}
          {href && (
            <p className="mt-1" aria-hidden="true">
              {project.hasCaseStudy ? "Case study" : "GitHub ↗"}
            </p>
          )}
        </div>
      </div>
      {/* A project with a case study plays its demo there. */}
      {project.demo && !project.hasCaseStudy && (
        <details className="project-row-demo pb-5 max-md:pl-28 md:pb-8 md:pl-[calc(100%/12+1.5rem)]">
          <summary>
            {work.demoLink}
            <span className="sr-only">: {project.title}</span>
          </summary>
          <figure className="mt-4 max-w-3xl max-md:-ml-28">
            <video
              className="w-full border border-rule"
              src={project.demo.src}
              poster={project.demo.poster ?? undefined}
              aria-label={`${project.title} demo, no sound`}
              controls
              loop
              muted
              playsInline
              preload="none"
            />
            {project.demo.caption && (
              <figcaption className="mt-2 text-sm text-ink-mute">{project.demo.caption}</figcaption>
            )}
          </figure>
        </details>
      )}
      <span className="project-row-line" data-row-line="" aria-hidden="true" />
    </li>
  );
}

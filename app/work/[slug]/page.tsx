import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseBody } from "@/components/work/CaseBody";
import { Figure } from "@/components/work/Figure";
import { caseStudy as copy, site } from "@/content/site";
import { getCaseStudy, getCaseStudySlugs } from "@/lib/case-studies";
import { PROJECT_ORDER, publicRepo } from "@/lib/projects";

export const dynamicParams = false;

export function generateStaticParams() {
  return getCaseStudySlugs().map((slug) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const study = getCaseStudy((await params).slug);
  if (!study) return {};
  return {
    title: study.title,
    description: study.oneLiner ?? undefined,
    openGraph: {
      siteName: site.title,
      type: "article",
      locale: "en",
      images: study.project?.socialImage ? [study.project.socialImage] : [],
    },
  };
}

export default async function WorkPage({ params }: Props) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) notFound();

  const { project } = study;
  const heroImage = project?.images[0] ?? project?.card ?? null;
  const body = study.summary + study.rest;
  const gallery = (project?.images ?? []).filter(
    (image) =>
      image.src !== heroImage?.src &&
      image.src !== project?.demo?.poster &&
      !body.includes(image.src),
  );

  const facts = [
    { label: copy.role, value: study.role },
    { label: copy.team, value: project?.team ?? null },
    { label: copy.period, value: study.period },
    { label: copy.stack, value: study.stack.join(", ") || null },
  ].filter((fact): fact is { label: string; value: string } => fact.value !== null);

  const links = [
    { label: copy.repo, href: project && publicRepo(project) },
    { label: copy.live, href: project?.links.live },
    { label: copy.demo, href: project?.links.demo },
  ].filter((link): link is { label: string; href: string } => Boolean(link.href));

  const slugs = getCaseStudySlugs().sort(
    (a, b) => PROJECT_ORDER.findIndex((s) => s === a) - PROJECT_ORDER.findIndex((s) => s === b),
  );
  const nextSlug = slugs.length > 1 ? slugs[(slugs.indexOf(slug) + 1) % slugs.length] : null;
  const next = nextSlug ? getCaseStudy(nextSlug) : null;

  return (
    <article className="shell py-12 md:py-20">
      <header>
        <h1 className="font-display text-section font-bold break-words">{study.title}</h1>
        {study.oneLiner && (
          <p className="mt-4 max-w-[60ch] text-intro">
            {study.oneLiner}
          </p>
        )}
        {project?.award && (
          <p className="mt-3 font-medium text-accent-text">{project.award}</p>
        )}
        {(facts.length > 0 || links.length > 0) && (
          <dl className="mt-8 grid gap-x-6 gap-y-4 border-t border-ink pt-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt className="text-ink-mute">{fact.label}</dt>
                <dd className="text-ink">{fact.value}</dd>
              </div>
            ))}
            {links.length > 0 && (
              <div>
                <dt className="text-ink-mute">{copy.links}</dt>
                <dd className="flex gap-4">
                  {links.map((link) => (
                    <a key={link.label} href={link.href} className="link py-1">
                      {link.label}
                    </a>
                  ))}
                </dd>
              </div>
            )}
          </dl>
        )}
      </header>

      {heroImage && <Figure image={heroImage} preload className="mt-10" />}

      <div className="mt-14">
        <CaseBody source={study.summary} slug={slug} images={project?.images} />
      </div>

      {project && project.metrics.length > 0 && (
        <dl className="mt-10 grid max-w-[68ch] gap-6 sm:grid-cols-3">
          {project.metrics.slice(0, 3).map((metric) => (
            <div key={metric.label} className="flex flex-col-reverse justify-end">
              <dt className="text-sm">{metric.label}</dt>
              <dd className="font-medium text-ink">{metric.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {project?.demo && (
        <figure className="mt-10">
          <video
            className="w-full border border-rule"
            src={project.demo.src}
            poster={project.demo.poster ?? undefined}
            aria-label={`${study.title} demo, no sound`}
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
      )}

      <div className="mt-14">
        <CaseBody source={study.rest} slug={slug} images={project?.images} />
      </div>

      {gallery.length > 0 && (
        <section className="mt-16 border-t border-rule pt-6" aria-labelledby="figures">
          <h2 id="figures" className="font-display text-xl font-bold">
            {copy.figures}
          </h2>
          <div className="mt-6 grid gap-10 md:grid-cols-2 md:gap-6">
            {gallery.map((image) => (
              <Figure key={image.src} image={image} />
            ))}
          </div>
        </section>
      )}

      <nav aria-label="Projects" className="mt-20 flex flex-wrap justify-between gap-4 border-t border-ink pt-4">
        <Link href="/#work" className="link py-2">
          {copy.back}
        </Link>
        {next && (
          <Link href={`/work/${next.slug}`} className="link py-2">
            {copy.next}: {next.title}
          </Link>
        )}
      </nav>
    </article>
  );
}

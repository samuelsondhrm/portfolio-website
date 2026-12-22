import Link from "next/link";
import { Hero } from "@/components/hero/Hero";
import { PinnedReveal } from "@/components/signature/PinnedReveal";
import { HowIWork } from "@/components/site/HowIWork";
import { ScrambleText } from "@/components/site/ScrambleText";
import { ProjectList } from "@/components/work/ProjectList";
import { aboutTeaser } from "@/content/site";
import { getProjects } from "@/lib/projects";

export default function HomePage() {
  const projects = getProjects();
  const lead = projects.find((project) => project.card);

  return (
    <>
      <Hero />
      {lead && <PinnedReveal project={lead} />}
      <ProjectList projects={projects} />
      <HowIWork />
      <section className="border-t border-rule" aria-labelledby="about-heading" data-section="about">
        <div className="shell grid gap-6 py-16 md:grid-cols-12 md:py-24">
          <h2 id="about-heading" className="font-display text-section font-bold md:col-span-6">
            <ScrambleText trigger="view">{aboutTeaser.heading}</ScrambleText>
          </h2>
          <div className="md:col-span-6">
            <p className="max-w-[56ch] text-intro">{aboutTeaser.body}</p>
            <p className="mt-4">
              <Link href="/about" className="link inline-block py-2">
                {aboutTeaser.link}
              </Link>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

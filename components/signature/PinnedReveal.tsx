import { getImageProps } from "next/image";
import Link from "next/link";
import { ScrambleText } from "@/components/site/ScrambleText";
import { signature } from "@/content/site";
import { projectHref, type Project } from "@/lib/projects";
import { SignatureMotion } from "./SignatureMotion";

/** A5. Static by itself. See docs/ANIMATION-HOOKS.md for the pinned layout. */
export function PinnedReveal({ project }: { project: Project }) {
  const { card } = project;
  if (!card) return null;
  const href = projectHref(project);

  return (
    <section
      className="signature shell py-16 md:py-24"
      aria-labelledby="signature-title"
      data-section="signature"
    >
      <div className="signature-pin" data-signature-pin="">
        <p className="signature-context mb-6 text-intro" data-signature-context="">
          {signature.context}
        </p>
        <figure className="signature-media" data-signature-media="">
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- optimized props, without the client code of <Image> */}
          <img
            {...getImageProps({
              src: card.src,
              alt: card.alt,
              width: card.width,
              height: card.height,
              sizes: "100vw",
              loading: "eager",
            }).props}
          />
        </figure>
        <div className="signature-title mt-6" data-signature-title="">
          <h2 id="signature-title" className="font-display text-section font-bold">
            {project.title}
          </h2>
          {project.oneLiner && <p className="mt-3 max-w-[60ch]">{project.oneLiner}</p>}
          {href && (
            <p className="mt-3">
              <Link href={href} className="link inline-block py-2">
                <ScrambleText trigger="hover">
                  {project.hasCaseStudy ? signature.caseStudyLink : signature.repoLink}
                </ScrambleText>
              </Link>
            </p>
          )}
        </div>
      </div>
      <SignatureMotion />
    </section>
  );
}

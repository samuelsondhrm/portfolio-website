import type { Metadata } from "next";
import { about } from "@/content/site";

export const metadata: Metadata = {
  title: about.title,
  description: about.metaDescription,
};

function Block({ id, heading, children }: { id: string; heading: string; children: React.ReactNode }) {
  return (
    <section
      aria-labelledby={id}
      className="grid gap-6 border-t border-rule py-10 md:grid-cols-12 md:py-14"
    >
      <h2 id={id} className="font-display text-xl leading-tight font-bold md:col-span-4">
        {heading}
      </h2>
      <div className="min-w-0 md:col-span-8">{children}</div>
    </section>
  );
}

export default function AboutPage() {
  return (
    <div className="shell pt-12 pb-16 md:pt-24 md:pb-24">
      <div className="grid gap-8 pb-12 md:grid-cols-12 md:gap-6 md:pb-20">
        <h1 className="font-display text-section font-bold md:col-span-4">{about.heading}</h1>
        <div className="max-w-[62ch] space-y-4 md:col-span-8">
          {about.story.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>

      <Block id="roles" heading={about.rolesHeading}>
        <div className="space-y-10">
          {about.roles.map((role) => (
            <article key={role.org}>
              <h3 className="text-lg leading-snug font-medium">{role.org}</h3>
              <p className="text-sm text-ink-mute">
                {role.role}, {role.period}
              </p>
              <ul className="mt-3 max-w-[62ch] space-y-2">
                {role.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Block>

      <Block id="award" heading={about.awardHeading}>
        <div className="max-w-[62ch] space-y-4">
          <p>{about.award}</p>
        </div>
      </Block>

      <Block id="also" heading={about.alsoHeading}>
        <ul className="max-w-[62ch] space-y-4">
          {about.also.map((item) => (
            <li key={item.name}>
              <strong>{item.name}.</strong> {item.body}
            </li>
          ))}
        </ul>
      </Block>

      <Block id="skills" heading={about.skillsHeading}>
        <dl className="max-w-[62ch] space-y-4">
          {about.skills.map((skill) => (
            <div key={skill.group}>
              <dt className="font-medium text-ink">{skill.group}</dt>
              <dd>{skill.items}</dd>
            </div>
          ))}
        </dl>
      </Block>
    </div>
  );
}

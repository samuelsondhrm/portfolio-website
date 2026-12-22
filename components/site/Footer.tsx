import { FooterReveal } from "@/components/monogram/FooterReveal";
import { Monogram } from "@/components/monogram/Monogram";
import { contact, contactSection } from "@/content/site";
import { ScrambleText } from "./ScrambleText";

const links = [
  { name: "Email", label: contact.email, href: `mailto:${contact.email}` },
  { name: "GitHub", label: contact.github.label, href: contact.github.href },
  { name: "LinkedIn", label: contact.linkedin.label, href: contact.linkedin.href },
];

export function Footer() {
  return (
    <footer id="contact" className="border-t border-ink" data-section="contact">
      <div className="shell grid gap-12 py-16 md:grid-cols-12 md:gap-6 md:py-24">
        <div className="md:col-span-8">
          <h2 className="font-display text-section font-bold">
            <ScrambleText trigger="view">{contactSection.heading}</ScrambleText>
          </h2>
          <p className="mt-4 max-w-[52ch]">{contactSection.body}</p>
          <dl className="mt-8 grid gap-x-6 gap-y-1 sm:grid-cols-[6rem_1fr]">
            {links.map((link) => (
              <div key={link.name} className="contents">
                <dt className="text-sm text-ink-mute max-sm:mt-3 sm:py-2">{link.name}</dt>
                <dd>
                  <a href={link.href} className="link inline-block py-2 break-all">
                    {link.label}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="md:col-span-4 md:justify-self-end">
          <Monogram
            idPrefix="footer-mono"
            data-monogram-reveal="footer"
            className="size-32 text-ink md:size-48"
          />
          <FooterReveal />
        </div>
      </div>
    </footer>
  );
}

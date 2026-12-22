import Link from "next/link";
import { Monogram } from "@/components/monogram/Monogram";
import { site } from "@/content/site";
import { ScrambleText } from "./ScrambleText";

export function Header() {
  return (
    <header className="border-b border-rule">
      <div className="shell flex h-[calc(var(--header-h)-1px)] items-center justify-between gap-4">
        <Link href="/" className="flex h-11 items-center gap-3 text-ink">
          <Monogram idPrefix="header-mono" decorative className="size-8" />
          <span className="max-sm:sr-only">{site.shortName}</span>
          <span className="sr-only">, home page</span>
        </Link>
        <nav aria-label="Main">
          <ul className="flex gap-4 text-sm sm:gap-8">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex h-11 items-center text-ink underline-offset-4 hover:underline"
                >
                  <ScrambleText trigger="hover">{item.label}</ScrambleText>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}

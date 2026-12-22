import { hero } from "@/content/site";

/** One line per word, so the wide display font fits a 360px screen. */
export function HeroName() {
  return (
    <h1 id="hero-name" className="font-display text-name font-bold uppercase" data-hero-name="">
      {hero.name.map((word, i) => (
        <span key={word}>
          {i > 0 && " "}
          <span className="block" data-hero-name-line="">
            {word}
          </span>
        </span>
      ))}
    </h1>
  );
}

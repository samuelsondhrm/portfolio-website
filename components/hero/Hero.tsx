import Link from "next/link";
import { Monogram } from "@/components/monogram/Monogram";
import { ScrambleText } from "@/components/site/ScrambleText";
import { hero } from "@/content/site";
import { HeroMotion } from "./HeroMotion";
import { HeroName } from "./HeroName";
import { HeroShader } from "./HeroShader";

export function Hero() {
  return (
    <section className="hero flex flex-col" aria-labelledby="hero-name" data-section="hero">
      <div className="hero-canvas" data-hero-canvas="" aria-hidden="true" />
      <HeroMotion />
      <HeroShader />
      <div className="shell flex flex-1 flex-col justify-between gap-10 py-8 md:grid md:grid-cols-12 md:content-end md:items-end md:gap-6 md:py-16">
        <div className="md:order-2 md:col-span-4 md:justify-self-end" data-monogram-slot="">
          <Monogram
            data-monogram-reveal="hero"
            className="size-36 text-ink md:size-[clamp(14rem,26vw,22rem)]"
          />
        </div>
        <div className="md:order-1 md:col-span-8">
          <HeroName />
          <div data-hero-intro="">
            <p className="mt-8 max-w-[46ch] text-intro text-ink">{hero.intro}</p>
            <p className="mt-3 max-w-[46ch]">{hero.availability}</p>
            <p className="mt-6">
              <Link href="/#work" className="link inline-block py-2">
                <ScrambleText trigger="hover">{hero.workLink}</ScrambleText>
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

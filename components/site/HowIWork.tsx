import { how } from "@/content/site";
import { ScrambleText } from "./ScrambleText";

export function HowIWork() {
  return (
    <section className="border-t border-rule py-16 md:py-24" aria-labelledby="how-heading" data-section="how">
      <div className="shell flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 id="how-heading" className="font-display text-section font-bold">
          <ScrambleText trigger="view">{how.heading}</ScrambleText>
        </h2>
        <p className="text-sm text-ink-mute">{how.hint}</p>
      </div>
      <div
        className="strip mt-8 pb-4"
        role="group"
        aria-labelledby="how-heading"
        tabIndex={0}
        data-strip=""
        data-lenis-prevent-horizontal=""
      >
        {how.items.map((item) => (
          <article key={item.title} className="flex flex-col border-t border-ink pt-4">
            <h3 className="text-lg leading-snug font-medium">{item.title}</h3>
            <p className="mt-3">{item.body}</p>
            <p className="mt-auto pt-6 text-sm text-ink-mute">{item.source}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

import Image from "next/image";
import type { ProjectImage } from "@/lib/projects";

const DRAWN = new Set(["diagram", "illustration"]);

export function Figure({
  image,
  preload = false,
  className,
}: {
  image: ProjectImage;
  preload?: boolean;
  className?: string;
}) {
  // A drawing always says so, even if its caption forgets to.
  const kind = image.kind && DRAWN.has(image.kind) ? image.kind : null;
  const caption =
    kind && !image.caption?.toLowerCase().includes(kind)
      ? `${kind[0].toUpperCase()}${kind.slice(1)}. ${image.caption ?? ""}`.trim()
      : image.caption;

  return (
    <figure className={className}>
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        sizes="(min-width: 80rem) 77rem, 100vw"
        preload={preload}
        className="h-auto w-full border border-rule"
      />
      {caption && <figcaption className="mt-3 text-sm text-ink-mute">{caption}</figcaption>}
    </figure>
  );
}

import type { ComponentProps } from "react";
import { MDXRemote, compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { resolveImage, type ProjectImage } from "@/lib/projects";
import { remarkFigures } from "@/lib/remark-plugins";
import { Figure } from "./Figure";

type Options = NonNullable<ComponentProps<typeof MDXRemote>["options"]>;

/** Images in the body borrow the kind and caption from the project JSON. */
function mdxComponents(images: ProjectImage[]) {
  return {
    img: ({ src, alt, title }: ComponentProps<"img">) => {
      const known = images.find((image) => image.src === src);
      const image =
        known ?? resolveImage(typeof src === "string" ? src : null, { alt, caption: title });
      return image ? <Figure image={image} /> : null;
    },
  };
}

function options(format: "mdx" | "md"): Options {
  return { mdxOptions: { format, remarkPlugins: [remarkGfm, remarkFigures] } };
}

type Props = { source: string; slug: string; images?: ProjectImage[] };

export async function CaseBody({ source, slug, images = [] }: Props) {
  if (source.trim() === "") return null;
  const components = mdxComponents(images);
  let content;
  try {
    ({ content } = await compileMDX({ source, components, options: options("mdx") }));
  } catch (error) {
    // A stray "<" or "{" breaks MDX. Plain Markdown still renders the text.
    console.warn(`content/work/${slug}.mdx is not valid MDX, rendered as Markdown.`, error);
    ({ content } = await compileMDX({ source, components, options: options("md") }));
  }
  return <div className="prose">{content}</div>;
}

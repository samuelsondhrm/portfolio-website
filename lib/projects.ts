import fs from "node:fs";
import path from "node:path";
import { imageSize } from "image-size";

export const PROJECT_ORDER = [
  "mejirowise",
  "db-migration-platform",
  "warlog",
  "lari-balok-cv",
  "raft-kv",
] as const;

export type ProjectImage = {
  src: string;
  alt: string;
  kind: string | null;
  caption: string | null;
  width: number;
  height: number;
};

export type Project = {
  slug: string;
  title: string;
  oneLiner: string | null;
  role: string | null;
  team: string | null;
  period: string | null;
  award: string | null;
  stack: string[];
  links: { repo: string | null; live: string | null; demo: string | null };
  repoVisibility: string | null;
  /** True only when the JSON says so AND content/work/<slug>.mdx exists. */
  hasCaseStudy: boolean;
  card: ProjectImage | null;
  /** JPEG for link previews: not every app reads WebP. */
  socialImage: { url: string; width: number; height: number; alt: string } | null;
  images: ProjectImage[];
  demo: { src: string; poster: string | null; caption: string | null } | null;
  metrics: { label: string; value: string }[];
};

type Raw = Record<string, unknown>;

const DATA_DIR = path.join(process.cwd(), "data", "projects");
const WORK_DIR = path.join(process.cwd(), "content", "work");
const PUBLIC_DIR = path.join(process.cwd(), "public");

function record(value: unknown): Raw {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Raw)
    : {};
}

function text(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed === "" || trimmed === "null" ? null : trimmed;
}

function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

export function textList(value: unknown): string[] {
  return list(value)
    .map(text)
    .filter((item): item is string => item !== null);
}

function httpUrl(value: unknown): string | null {
  const url = text(value);
  return url && /^https?:\/\//.test(url) ? url : null;
}

function publicFile(src: string): string | null {
  if (!src.startsWith("/projects/")) return null;
  const file = path.normalize(path.join(PUBLIC_DIR, src));
  if (!file.startsWith(path.join(PUBLIC_DIR, "projects"))) return null;
  return fs.existsSync(/*turbopackIgnore: true*/ file) ? file : null;
}

/** Returns null when the file is missing or unreadable, so no page shows a broken image. */
export function resolveImage(
  src: string | null,
  meta: { alt?: string | null; kind?: string | null; caption?: string | null } = {},
): ProjectImage | null {
  const file = src && publicFile(src);
  if (!src || !file) return null;
  try {
    const { width, height } = imageSize(fs.readFileSync(/*turbopackIgnore: true*/ file));
    if (!width || !height) return null;
    return {
      src,
      alt: meta.alt ?? "",
      kind: meta.kind ?? null,
      caption: meta.caption ?? null,
      width,
      height,
    };
  } catch {
    return null;
  }
}

export function caseStudyPath(slug: string): string {
  return path.join(WORK_DIR, `${slug}.mdx`);
}

function parseProject(slug: string): Project | null {
  let raw: Raw;
  try {
    raw = record(JSON.parse(fs.readFileSync(path.join(DATA_DIR, `${slug}.json`), "utf8")));
  } catch {
    return null;
  }

  const title = text(raw.title);
  if (!title) return null;

  const links = record(raw.links);
  const demo = record(raw.demo);
  const images = list(raw.images)
    .map(record)
    .map((image) =>
      resolveImage(text(image.src), {
        alt: text(image.alt),
        kind: text(image.kind),
        caption: text(image.caption),
      }),
    )
    .filter((image): image is ProjectImage => image !== null);

  const cardSrc = text(raw.cardImage);
  const card =
    images.find((image) => image.src === cardSrc) ??
    resolveImage(cardSrc, { alt: `${title} preview` });

  const social = resolveImage(`/projects/${slug}/og.jpg`);

  const demoSrc = demo.type === "video" ? text(demo.src) : null;
  const poster = text(demo.poster);

  return {
    slug,
    title,
    oneLiner: text(raw.oneLiner),
    role: text(raw.role),
    team: text(raw.team),
    period: text(raw.period),
    award: text(raw.award),
    stack: textList(raw.stack),
    links: {
      repo: httpUrl(links.repo),
      live: httpUrl(links.live),
      demo: httpUrl(links.demo),
    },
    repoVisibility: text(raw.repoVisibility),
    hasCaseStudy: raw.caseStudy === true && fs.existsSync(caseStudyPath(slug)),
    card,
    socialImage: social && {
      url: social.src,
      width: social.width,
      height: social.height,
      alt: card?.alt ?? title,
    },
    images,
    demo:
      demoSrc && publicFile(demoSrc)
        ? {
            src: demoSrc,
            poster: poster && publicFile(poster) ? poster : null,
            caption: text(demo.caption),
          }
        : null,
    metrics: list(raw.metrics)
      .map(record)
      .map((metric) => ({ label: text(metric.label), value: text(metric.value) }))
      .filter((m): m is { label: string; value: string } => Boolean(m.label && m.value)),
  };
}

/** Missing or invalid files drop out. The order is PROJECT_ORDER. */
export function getProjects(): Project[] {
  return PROJECT_ORDER.map((slug) => parseProject(slug)).filter(
    (project): project is Project => project !== null,
  );
}

export function getProject(slug: string): Project | null {
  return (PROJECT_ORDER as readonly string[]).includes(slug) ? parseProject(slug) : null;
}

/** Public repo URL, or null for a private repo. */
export function publicRepo(project: Project): string | null {
  return project.repoVisibility === "private" ? null : project.links.repo;
}

/** Case study first, then the repo. Null means the row is not a link. */
export function projectHref(project: Project): string | null {
  return project.hasCaseStudy ? `/work/${project.slug}` : publicRepo(project);
}

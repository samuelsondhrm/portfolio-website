import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { caseStudyPath, getProject, textList, type Project } from "./projects";

export type CaseStudy = {
  slug: string;
  title: string;
  oneLiner: string | null;
  role: string | null;
  period: string | null;
  stack: string[];
  project: Project | null;
  /** Body up to the second h2 (the Summary). */
  summary: string;
  /** Everything after the Summary. */
  rest: string;
};

function str(value: unknown): string | null {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : null;
}

function read(slug: string): { data: Record<string, unknown>; content: string } | null {
  let source: string;
  try {
    source = fs.readFileSync(caseStudyPath(slug), "utf8");
  } catch {
    return null;
  }
  try {
    const { data, content } = matter(source);
    return { data, content };
  } catch {
    // Broken YAML: drop the frontmatter and use the project JSON instead.
    return { data: {}, content: source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "") };
  }
}

/** Slugs with an .mdx file, except projects whose JSON sets caseStudy to false. */
export function getCaseStudySlugs(): string[] {
  let files: string[];
  try {
    files = fs.readdirSync(path.join(process.cwd(), "content", "work"));
  } catch {
    return [];
  }
  return files
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => file.slice(0, -4))
    .filter((slug) => {
      const project = getProject(slug);
      return project === null || project.hasCaseStudy;
    });
}

export function getCaseStudy(slug: string): CaseStudy | null {
  if (!getCaseStudySlugs().includes(slug)) return null;
  const file = read(slug);
  if (!file) return null;

  const project = getProject(slug);
  const stack = textList(file.data.stack);
  // The layout prints the title, so an h1 in the body would repeat it.
  const body = file.content.replace(/^\s*# .*\n/, "").trim();
  const headings = [...body.matchAll(/^## .*$/gm)];
  const split = headings.length > 1 ? headings[1].index : body.length;

  return {
    slug,
    title: str(file.data.title) ?? project?.title ?? slug,
    oneLiner: str(file.data.oneLiner) ?? project?.oneLiner ?? null,
    role: str(file.data.role) ?? project?.role ?? null,
    period: str(file.data.period) ?? project?.period ?? null,
    stack: stack.length > 0 ? stack : (project?.stack ?? []),
    project,
    summary: body.slice(0, split),
    rest: body.slice(split),
  };
}

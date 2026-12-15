import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

export interface Project {
  slug: string;
  title: string;
  summary: string;
  stack: string[];
  cover: string;
  coverAlt: string;
  role: string;
  demo?: string;
  repo?: string;
  order?: number;
  problem: string;
  approach: string;
  result: string;
}

export interface Profile {
  name: string;
  tagline: string;
  /** A line in the owner's words about what the room says about them, on the monitor and the nameplate. */
  room: string;
  about: string;
  skills: string;
  email: string;
  linkedin: string;
  github: string;
  resume: string;
}

export const EGG_IDS = ["watch", "shoes", "helmet", "cat"] as const;
export type EggId = (typeof EGG_IDS)[number];
export interface EggText {
  title: string;
  line: string;
}

const SECTIONS = ["Problem", "Approach", "Result"] as const;
const RESUME = "/resume.pdf";

type Data = Record<string, unknown>;

function fail(file: string, message: string): never {
  throw new Error(`${file}: ${message}`);
}

function read(root: string, file: string): { data: Data; body: string } {
  const source = fs.readFileSync(path.join(root, file), "utf8");
  try {
    const { data, content } = matter(source);
    return { data, body: content.trim() };
  } catch (error) {
    fail(file, `could not read the front matter. ${(error as Error).message}`);
  }
}

function text(data: Data, key: string, file: string): string {
  const value = data[key];
  if (value === undefined || value === null || value === "") {
    fail(file, `missing "${key}"`);
  }
  if (typeof value !== "string" || !value.trim()) {
    fail(file, `"${key}" must be text`);
  }
  return value.trim();
}

function link(data: Data, key: string, file: string): string | undefined {
  const value = data[key];
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string" || !/^https?:\/\/\S+$/.test(value.trim())) {
    fail(file, `"${key}" must be a web address starting with http:// or https://`);
  }
  return value.trim();
}

// Windows ignores letter case in file names but the deployed server does not.
// This only runs while pages are built, so the files need not ship with the server.
function publicFileExists(root: string, url: string): boolean {
  let current = path.join(root, "public");
  for (const part of url.split("/").filter(Boolean)) {
    if (
      !fs.existsSync(/*turbopackIgnore: true*/ current) ||
      !fs.readdirSync(/*turbopackIgnore: true*/ current).includes(part)
    ) {
      return false;
    }
    current = path.join(current, part);
  }
  return true;
}

function sections(body: string, file: string) {
  const found: Partial<Record<(typeof SECTIONS)[number], string[]>> = {};
  let current: string[] | undefined;
  let fence: string | undefined;

  for (const line of body.split(/\r?\n/)) {
    const marker = /^\s*(```|~~~)/.exec(line)?.[1];
    if (marker) fence = fence === undefined ? marker : fence === marker ? undefined : fence;

    const heading = fence === undefined ? /^##\s+(.+?)\s*$/.exec(line)?.[1] : undefined;
    if (heading) {
      const name = SECTIONS.find((s) => s.toLowerCase() === heading.toLowerCase());
      if (!name) {
        fail(file, `unexpected section "## ${heading}". Use ## Problem, ## Approach and ## Result, with ### for subheadings`);
      }
      if (found[name]) fail(file, `section "## ${name}" appears twice`);
      current = found[name] = [];
    } else if (current) {
      current.push(line);
    } else if (line.trim()) {
      fail(file, "has text before the first section heading");
    }
  }

  const section = (name: (typeof SECTIONS)[number]) =>
    found[name]?.join("\n").trim() || fail(file, `missing section "## ${name}"`);

  return { problem: section("Problem"), approach: section("Approach"), result: section("Result") };
}

function project(root: string, name: string): Project {
  const file = `content/projects/${name}`;
  const slug = name.replace(/\.md$/i, "");
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    fail(file, "file name must use only lowercase letters, numbers and hyphens");
  }

  const { data, body } = read(root, file);
  const title = text(data, "title", file);
  const summary = text(data, "summary", file);

  const stack = data.stack;
  if (stack === undefined || stack === null) fail(file, 'missing "stack"');
  if (!Array.isArray(stack) || stack.length === 0 || !stack.every((s) => typeof s === "string" && s.trim())) {
    fail(file, '"stack" must be a list, for example [TypeScript, React]');
  }

  const cover = text(data, "cover", file);
  if (!/^\/.+\.(png|jpe?g)$/i.test(cover)) {
    fail(file, '"cover" must be a .png or .jpg path starting with /, for example /projects/my-project.png');
  }
  if (!publicFileExists(root, cover)) {
    fail(file, `missing cover image "public${cover}" (letter case must match)`);
  }

  const order = data.order ?? undefined;
  if (order !== undefined && typeof order !== "number") fail(file, '"order" must be a number');

  return {
    slug,
    title,
    summary,
    stack,
    cover,
    coverAlt: data.coverAlt ? text(data, "coverAlt", file) : `Cover image for ${title}`,
    role: text(data, "role", file),
    demo: link(data, "demo", file),
    repo: link(data, "repo", file),
    order,
    ...sections(body, file),
  };
}

export function getProjects(root = process.cwd()): Project[] {
  return fs
    .readdirSync(path.join(root, "content", "projects"))
    .filter((name) => /\.md$/i.test(name))
    .map((name) => project(root, name))
    .sort(
      (a, b) =>
        (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER) ||
        a.title.localeCompare(b.title),
    );
}

export function getProfile(root = process.cwd()): Profile {
  const about = read(root, "content/about.md");
  const skills = read(root, "content/skills.md");
  const contact = read(root, "content/contact.md").data;
  const contactFile = "content/contact.md";

  const email = text(contact, "email", contactFile);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(contactFile, '"email" is not an email address');

  if (!publicFileExists(root, RESUME)) fail(`public${RESUME}`, "missing resume PDF");

  return {
    name: text(about.data, "name", "content/about.md"),
    tagline: text(about.data, "tagline", "content/about.md"),
    room: text(about.data, "room", "content/about.md"),
    about: about.body || fail("content/about.md", "missing About text"),
    skills: skills.body || fail("content/skills.md", "missing skills and experience text"),
    email,
    linkedin: link(contact, "linkedin", contactFile) ?? fail(contactFile, 'missing "linkedin"'),
    github: link(contact, "github", contactFile) ?? fail(contactFile, 'missing "github"'),
    resume: RESUME,
  };
}

/** What the popup says for each item hidden in the room. */
export function getEggs(root = process.cwd()): Record<EggId, EggText> {
  const file = "content/easter-eggs.md";
  const { data } = read(root, file);
  const entries = EGG_IDS.map((id) => {
    const egg = data[id];
    if (typeof egg !== "object" || egg === null) fail(file, `missing "${id}" with a title and line`);
    const where = `${file} (${id})`;
    return [id, { title: text(egg as Data, "title", where), line: text(egg as Data, "line", where) }];
  });
  return Object.fromEntries(entries);
}

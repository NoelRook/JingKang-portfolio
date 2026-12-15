import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getProfile, getProjects } from "../../lib/content";

let root: string;

function write(file: string, content: string) {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content);
}

const fields = {
  title: "Alpha",
  summary: "A summary",
  stack: "[TypeScript, React]",
  cover: "/projects/alpha.png",
  role: "Developer",
};
const body = "## Problem\nP\n\n## Approach\nA\n\n## Result\nR\n";

function addProject(slug: string, overrides: Record<string, string | undefined> = {}, content = body) {
  const front = Object.entries({ ...fields, ...overrides })
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${key}: ${value}`)
    .join("\n");
  write(`content/projects/${slug}.md`, `---\n${front}\n---\n${content}`);
}

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "content-"));
  fs.mkdirSync(path.join(root, "content/projects"), { recursive: true });
  write("public/projects/alpha.png", "x");
});

afterEach(() => fs.rmSync(root, { recursive: true, force: true }));

describe("getProjects", () => {
  it("reads a valid file", () => {
    addProject("alpha", { demo: "https://example.com" });
    expect(getProjects(root)).toEqual([
      {
        slug: "alpha",
        title: "Alpha",
        summary: "A summary",
        stack: ["TypeScript", "React"],
        cover: "/projects/alpha.png",
        coverAlt: "Cover image for Alpha",
        role: "Developer",
        demo: "https://example.com",
        repo: undefined,
        order: undefined,
        problem: "P",
        approach: "A",
        result: "R",
      },
    ]);
  });

  it.each(["title", "summary", "stack", "cover", "role"])("names the file and the missing %s", (field) => {
    addProject("alpha", { [field]: undefined });
    expect(() => getProjects(root)).toThrow(`content/projects/alpha.md: missing "${field}"`);
  });

  it.each(["Problem", "Approach", "Result"])("names a missing %s section", (section) => {
    addProject("alpha", {}, body.replace(new RegExp(`## ${section}\\n.\\n`), ""));
    expect(() => getProjects(root)).toThrow(`alpha.md: missing section "## ${section}"`);
  });

  it("rejects a section it would otherwise drop", () => {
    addProject("alpha", {}, `${body}\n## Extra\ntext\n`);
    expect(() => getProjects(root)).toThrow('unexpected section "## Extra"');
  });

  it("keeps ## lines inside code blocks", () => {
    addProject("alpha", {}, body.replace("A\n", "```\n## not a heading\n```\n"));
    expect(getProjects(root)[0].approach).toContain("## not a heading");
  });

  it("requires the cover file with matching letter case", () => {
    addProject("alpha", { cover: "/projects/Alpha.png" });
    expect(() => getProjects(root)).toThrow("missing cover image");
  });

  it("allows a project with no links", () => {
    addProject("alpha", { demo: '""' });
    const [only] = getProjects(root);
    expect(only.demo).toBeUndefined();
    expect(only.repo).toBeUndefined();
  });

  it("orders by order number, then title", () => {
    addProject("c", { title: "Charlie" });
    addProject("b", { title: "Bravo" });
    addProject("z", { title: "Zulu", order: "1" });
    addProject("y", { title: "Yankee", order: "2" });
    expect(getProjects(root).map((p) => p.title)).toEqual(["Zulu", "Yankee", "Bravo", "Charlie"]);
  });
});

describe("getProfile", () => {
  beforeEach(() => {
    write("content/about.md", "---\nname: A Person\ntagline: Hello\nroom: A line about the room\n---\nAbout text\n");
    write("content/skills.md", "Skills text\n");
    write(
      "content/contact.md",
      "---\nemail: a@example.com\nlinkedin: https://linkedin.com/in/a\ngithub: https://github.com/a\n---\n",
    );
  });

  it("reads the other content files", () => {
    write("public/resume.pdf", "x");
    expect(getProfile(root)).toMatchObject({
      name: "A Person",
      room: "A line about the room",
      about: "About text",
      skills: "Skills text",
    });
  });

  it("requires the line about the room", () => {
    write("public/resume.pdf", "x");
    write("content/about.md", "---\nname: A Person\ntagline: Hello\n---\nAbout text\n");
    expect(() => getProfile(root)).toThrow('content/about.md: missing "room"');
  });

  it("requires the resume PDF", () => {
    expect(() => getProfile(root)).toThrow("public/resume.pdf: missing resume PDF");
  });
});

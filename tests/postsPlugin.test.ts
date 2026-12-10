import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { postsPlugin } from "../scripts/postsPlugin.ts";

// Calls the plugin's hooks the way Vite does, without running a build.
function moduleSource(files: Record<string, string>, id: string): string {
  const dir = mkdtempSync(join(tmpdir(), "posts-"));
  for (const [name, source] of Object.entries(files)) writeFileSync(join(dir, name), source);
  const plugin = postsPlugin(dir);
  // Vite types the hooks loosely (a function or an object with a handler); ours are plain functions.
  const resolveId = plugin.resolveId as unknown as (id: string) => string | undefined;
  const load = plugin.load as unknown as (this: { addWatchFile: () => void }, id: string) => string;
  const resolved = resolveId(id);
  if (!resolved) throw new Error(`Not resolved: ${id}`);
  return load.call({ addWatchFile: () => {} }, resolved);
}

const kotlin = "---\ntitle: Kotlin\ndate: 2026-12-10\nlang: en\nsummary: S\n---\n<b>Hi</b> **there**";

describe("postsPlugin", () => {
  it("lists the published posts without their bodies", () => {
    const source = moduleSource({ "kotlin.md": kotlin, "draft.md": kotlin.replace("lang: en", "lang: en\ndraft: true") }, "virtual:posts");
    expect(source).toContain('"slug":"kotlin"');
    expect(source).not.toContain('"slug":"draft"');
    expect(source).not.toContain("there");
    expect(source).toContain('import("virtual:posts/kotlin")');
  });

  it("serves one post as HTML, with raw HTML escaped", () => {
    expect(moduleSource({ "kotlin.md": kotlin }, "virtual:posts/kotlin")).toBe('export default "<p>&lt;b&gt;Hi&lt;/b&gt; <strong>there</strong></p>\\n";');
  });

  it("stops the build with every problem listed", () => {
    expect(() => moduleSource({ "Bad name.md": "text" }, "virtual:posts")).toThrow(/need fixing:\n- Bad name\.md: the file name.*\n- Bad name\.md: missing front matter/);
  });
});

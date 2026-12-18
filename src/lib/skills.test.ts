import { afterEach, describe, expect, it, vi } from "vitest";
import { getSkillsBundle, parseFrontmatter } from "./skills";

describe("parseFrontmatter", () => {
  it("parses valid frontmatter correctly", () => {
    const raw = `---
name: reactprinciples-store
description: Scaffold a Zustand store
when_to_use: When creating client-side state
allowed-tools: bash, edit
disable-model-invocation: true
---
# Content body
This is the markdown body.`;

    const result = parseFrontmatter(raw);
    expect(result).not.toBeNull();
    expect(result?.data.name).toBe("reactprinciples-store");
    expect(result?.data.description).toBe("Scaffold a Zustand store");
    expect(result?.data.when_to_use).toBe("When creating client-side state");
    expect(result?.data["allowed-tools"]).toBe("bash, edit");
    expect(result?.data["disable-model-invocation"]).toBe("true");
    expect(result?.body.trim()).toBe("# Content body\nThis is the markdown body.");
  });

  it("handles when-to-use with dash format", () => {
    const raw = `---
name: test-skill
when-to-use: Test trigger
---
Body`;

    const result = parseFrontmatter(raw);
    expect(result).not.toBeNull();
    expect(result?.data["when-to-use"]).toBe("Test trigger");
  });

  it("returns null on malformed frontmatter", () => {
    const raw = `No frontmatter here`;
    expect(parseFrontmatter(raw)).toBeNull();
  });
});

describe("getSkillsBundle", () => {
  const originalToken = process.env.GITHUB_TOKEN_RP;

  afterEach(() => {
    vi.restoreAllMocks();
    if (originalToken === undefined) {
      delete process.env.GITHUB_TOKEN_RP;
    } else {
      process.env.GITHUB_TOKEN_RP = originalToken;
    }
  });

  it("retries unauthenticated when GITHUB_TOKEN_RP returns 401", async () => {
    process.env.GITHUB_TOKEN_RP = "expired-token";
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = typeof input === "string" ? input : input.toString();
      const headers = (init?.headers ?? {}) as Record<string, string>;

      if (url.endsWith("/contents/skills")) {
        if (headers.Authorization) {
          return new Response("Unauthorized", { status: 401, statusText: "Unauthorized" });
        }
        return new Response(
          JSON.stringify([{ name: "reactprinciples", type: "dir" }]),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      if (url.endsWith("/releases/latest")) {
        return new Response(JSON.stringify({ tag_name: "v1.0.0" }), { status: 200 });
      }

      if (url.includes("raw.githubusercontent.com")) {
        return new Response(
          `---\nname: reactprinciples\ndescription: Master entry point\n---\n# Master Skill`,
          { status: 200 },
        );
      }

      return new Response("Not found", { status: 404 });
    });

    const bundle = await getSkillsBundle();
    expect(bundle.skills).toHaveLength(1);
    expect(bundle.skills[0]?.name).toBe("reactprinciples");
    expect(bundle.version).toBe("v1.0.0");
    expect(warnSpy).toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalled();
  });

  it("falls back to known skill list when GitHub API directory fetch fails", async () => {
    delete process.env.GITHUB_TOKEN_RP;
    vi.spyOn(console, "warn").mockImplementation(() => {});

    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input.toString();

      if (url.endsWith("/contents/skills") || url.endsWith("/releases/latest")) {
        return new Response("rate limit exceeded", { status: 403, statusText: "Forbidden" });
      }

      if (url.includes("raw.githubusercontent.com")) {
        const match = url.match(/skills\/([^/]+)\/SKILL\.md$/);
        const name = match?.[1] ?? "unknown";
        return new Response(`---\nname: ${name}\ndescription: Skill ${name}\n---\nBody`, {
          status: 200,
        });
      }

      return new Response("Not found", { status: 404 });
    });

    const bundle = await getSkillsBundle();
    expect(bundle.skills.length).toBeGreaterThanOrEqual(10);
    expect(bundle.version).toBeNull();
  });
});

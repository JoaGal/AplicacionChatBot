import { describe, expect, it } from "vitest";
import { parseRepo, repoPath } from "@/utils/github";

describe("parseRepo", () => {
  it.each([
    ["react/react", "owner/repo"],
    ["https://github.com/react/react", "URL del repo"],
    ["github.com/react/react/", "sin https y con barra final"],
    ["https://github.com/react/react.git", "con .git"],
    ["  react/react  ", "con espacios"],
  ])("acepta %s (%s)", (input) => {
    expect(parseRepo(input)).toEqual({ owner: "react", repo: "react" });
  });

  it("acepta puntos y guiones en el nombre del repo", () => {
    expect(parseRepo("vercel/next.js")).toEqual({ owner: "vercel", repo: "next.js" });
  });

  it.each([["react"], ["react/"], ["/react"], ["re act/react"], ["-react/react"], ["a/b/c"], [""]])("rechaza %j", (input) => {
    expect(parseRepo(input)).toBeNull();
  });

  it.each([
    ["https://github.com/react/react/issues"],
    ["github.com/react/react/pull/123"],
    ["https://github.com/react/react/tree/main"],
  ])("rechaza páginas internas: %s", (input) => {
    expect(parseRepo(input)).toBeNull();
  });
});

describe("repoPath", () => {
  it("arma la ruta del chat", () => {
    expect(repoPath({ owner: "react", repo: "react" })).toBe("/repos/react/react");
  });
});

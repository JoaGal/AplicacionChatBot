import { describe, expect, it } from "vitest";
import { parseRepo, repoPath } from "@/utils/github";

describe("parseRepo", () => {
  it.each([
    ["facebook/react", "owner/repo"],
    ["https://github.com/facebook/react", "URL completa"],
    ["github.com/facebook/react/", "sin https y con barra final"],
    ["https://github.com/facebook/react.git", "con .git"],
    ["  facebook/react  ", "con espacios"],
  ])("acepta %s (%s)", (input) => {
    expect(parseRepo(input)).toEqual({ owner: "facebook", repo: "react" });
  });

  it("acepta puntos y guiones en el nombre del repo", () => {
    expect(parseRepo("vercel/next.js")).toEqual({ owner: "vercel", repo: "next.js" });
  });

  it.each([["react"], ["facebook/"], ["/react"], ["face book/react"], ["-facebook/react"], ["a/b/c"], [""]])("rechaza %j", (input) => {
    expect(parseRepo(input)).toBeNull();
  });
});

describe("repoPath", () => {
  it("arma la ruta del chat", () => {
    expect(repoPath({ owner: "facebook", repo: "react" })).toBe("/repos/facebook/react");
  });
});

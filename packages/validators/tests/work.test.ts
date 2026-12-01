import { describe, expect, test } from "vitest";
import { jobSchema, projectSchema, repoSchema, toolSchema } from "../src";

const problems = (result: { error?: { issues: { path: PropertyKey[] }[] } }) =>
  result.error?.issues.map((issue) => String(issue.path[0])) ?? [];

describe("a project", () => {
  const typed = {
    no: "14",
    date: "2026-10-01",
    title: "OpsDesk",
    status: "live",
    outcomeValue: "40",
    outcomeSuffix: "",
    outcomeText: "less manual work",
    stack: "next.js, postgres",
    shot: "/img/shot.webp",
    siteUrl: "",
    codeUrl: "",
  };

  test("turns form text into what the table stores", () => {
    expect(projectSchema.parse(typed)).toEqual({
      ...typed,
      no: 14,
      outcomeValue: 40,
      stack: ["next.js", "postgres"],
      siteUrl: null,
      codeUrl: null,
    });
  });

  test("needs a stack and a status it knows", () => {
    const result = projectSchema.safeParse({
      ...typed,
      stack: "",
      status: "paused",
    });

    expect(problems(result).sort()).toEqual(["stack", "status"]);
  });
});

describe("a repo", () => {
  const typed = {
    name: "use-upi",
    description: "A hook",
    kind: "tool",
    topics: "",
    language: "TypeScript",
    stars: "",
    pushedOn: "2026-08-14",
    homepage: "",
    codeUrl: "",
  };

  test("reads an unticked box and a private repo", () => {
    expect(repoSchema.parse(typed)).toMatchObject({
      archived: false,
      stars: null,
      topics: [],
    });
  });

  test("keeps the name to what GitHub allows", () => {
    const result = repoSchema.safeParse({ ...typed, name: "use upi" });

    expect(problems(result)).toEqual(["name"]);
  });
});

describe("a job", () => {
  const typed = {
    role: "Engineer",
    org: "Somewhere",
    years: "2022",
    line: "Built things.",
    logoSrc: "/img/logo.webp",
    logoWidth: "99",
    logoHeight: "24",
    spanFrom: "2022",
    spanTo: "2023",
  };

  test("needs the bar to end after it starts", () => {
    expect(jobSchema.safeParse(typed).success).toBe(true);
    for (const spanTo of ["2022", "2021"]) {
      expect(problems(jobSchema.safeParse({ ...typed, spanTo }))).toEqual([
        "spanTo",
      ]);
    }
  });
});

describe("a tool", () => {
  const typed = {
    section: "build",
    name: "Next.js",
    brand: "#000000",
    brandDark: "#EDE8DE",
    viewBox: "0 0 24 24",
    paths: "M1.5 0C.5 0 0 .5 0 1.1v21z\nm2 2h4a2 2 0 011 1e-3Z",
  };

  test("takes one path per line", () => {
    expect(toolSchema.parse(typed).paths).toHaveLength(2);
  });

  test("refuses markup in place of path data", () => {
    for (const paths of ['<path d="M0 0"/>', "M0 0<script>", "0 0", ""]) {
      expect(problems(toolSchema.safeParse({ ...typed, paths }))).toContain(
        "paths",
      );
    }
    expect(
      problems(toolSchema.safeParse({ ...typed, viewBox: "0,0,24,24" })),
    ).toEqual(["viewBox"]);
  });
});

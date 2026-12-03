import { revalidatePath } from "next/cache";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

const post = (authorization?: string) =>
  POST(
    new Request("http://localhost/api/revalidate", {
      method: "POST",
      headers: authorization ? { authorization } : {},
    }),
  );

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("REVALIDATE_SECRET", "a-secret");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("POST /api/revalidate", () => {
  it("marks every page as out of date", () => {
    expect(post("Bearer a-secret").status).toBe(200);
    expect(revalidatePath).toHaveBeenCalledWith("/", "layout");
    expect(revalidatePath).toHaveBeenCalledWith("/sitemap.xml");
  });

  it("turns away a missing or wrong secret", () => {
    for (const given of [undefined, "a-secret", "Bearer a-secre", "Bearer "]) {
      expect(post(given).status).toBe(401);
    }
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("turns everything away when no secret is set", () => {
    vi.stubEnv("REVALIDATE_SECRET", "");
    expect(post("Bearer ").status).toBe(401);
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});

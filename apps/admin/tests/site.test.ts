import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { refreshSite } from "../src/lib/site";

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset().mockResolvedValue(new Response(null));
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("SITE_URL", "https://site.example");
  vi.stubEnv("REVALIDATE_SECRET", "a-secret");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("telling the public site", () => {
  test("posts the shared secret to the site", async () => {
    expect(await refreshSite()).toBe(true);

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(String(url)).toBe("https://site.example/api/revalidate");
    expect(init).toMatchObject({
      method: "POST",
      headers: { authorization: "Bearer a-secret" },
    });
  });

  test("reports a refusal or a failed request without throwing", async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 401 }));
    expect(await refreshSite()).toBe(false);

    fetchMock.mockRejectedValueOnce(new TypeError("fetch failed"));
    expect(await refreshSite()).toBe(false);
  });

  test("does nothing when no site is set up", async () => {
    vi.stubEnv("SITE_URL", "");
    vi.stubEnv("REVALIDATE_SECRET", "");

    expect(await refreshSite()).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("reports a setup that is only half done", async () => {
    vi.stubEnv("REVALIDATE_SECRET", "");

    expect(await refreshSite()).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

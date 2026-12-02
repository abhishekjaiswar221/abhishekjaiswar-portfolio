import { afterEach, describe, expect, it, vi } from "vitest";
import { emailEnquiry } from "./enquiry-email";

const values = { name: "Asha", email: "asha@example.com", project: "A tool" };

function configure(url: string, secret: string) {
  vi.stubEnv("CONTACT_EMAIL_URL", url);
  vi.stubEnv("CONTACT_EMAIL_SECRET", secret);
}

const quiet = () => vi.spyOn(console, "error").mockImplementation(() => {});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("emailEnquiry", () => {
  it("does nothing until it is set up", async () => {
    configure("", "");
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    await emailEnquiry(values);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("posts the enquiry with the secret", async () => {
    configure("https://script.example.com/exec", "s3cret");
    const fetch = vi.fn().mockResolvedValue(Response.json({ ok: true }));
    vi.stubGlobal("fetch", fetch);
    const log = quiet();
    await emailEnquiry(values);
    expect(JSON.parse(fetch.mock.calls[0]![1].body)).toEqual({
      secret: "s3cret",
      ...values,
    });
    expect(log).not.toHaveBeenCalled();
  });

  it.each([
    ["a refusal", async () => Response.json({ ok: false })],
    ["a page in place of an answer", async () => new Response("<p>")],
    ["no network", async () => Promise.reject(new Error("offline"))],
  ])("logs %s without throwing", async (_, answer) => {
    configure("https://script.example.com/exec", "s3cret");
    vi.stubGlobal("fetch", vi.fn(answer));
    const log = quiet();
    await expect(emailEnquiry(values)).resolves.toBeUndefined();
    expect(log).toHaveBeenCalledOnce();
  });
});

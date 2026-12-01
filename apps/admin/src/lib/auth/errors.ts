/* Turns the code Better Auth puts in the address into a sentence */
const messages: Record<string, string> = {
  not_the_admin: "That GitHub account is not allowed in here.",
  access_denied: "GitHub sign-in was cancelled.",
};

export function signInError(code: string | string[] | undefined) {
  if (!code) return null;
  const known = typeof code === "string" && Object.hasOwn(messages, code);
  return known ? messages[code] : "Sign-in failed. Try again.";
}

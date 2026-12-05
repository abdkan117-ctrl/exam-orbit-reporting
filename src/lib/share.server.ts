/** Course share links are `<courseId>.<sig>`; sig = HMAC(share_token, courseId), so a new main token voids them all. */
export async function courseSignature(shareToken: string, courseId: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(shareToken), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(courseId)));
  return [...sig.slice(0, 10)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

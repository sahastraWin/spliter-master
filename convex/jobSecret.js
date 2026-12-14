/**
 * Background jobs run on the Next.js server with no signed-in user, so they
 * prove who they are with a secret that both sides hold in JOBS_SECRET.
 * Refuses everyone when the secret has not been configured.
 */
export function requireJobSecret(secret) {
  const expected = process.env.JOBS_SECRET;
  if (!expected || secret !== expected) {
    throw new Error("Unauthorized");
  }
}

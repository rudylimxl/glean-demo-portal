/**
 * @gleanwork/api-client reads `process.env` in browser code (e.g. hooks/x-glean.ts).
 * Browsers have no `process`; define a minimal stub before any Glean import runs.
 */
const g = globalThis as typeof globalThis & {
  process?: { env: Record<string, string | undefined> }
}
if (g.process === undefined) {
  g.process = { env: {} }
}

export async function waitForEmbeddedSearch(
  maxMs = 20_000,
  intervalMs = 50,
): Promise<NonNullable<Window['EmbeddedSearch']>> {
  const start = Date.now()
  return new Promise((resolve, reject) => {
    const tick = () => {
      const api = window.EmbeddedSearch
      if (api) {
        resolve(api)
        return
      }
      if (Date.now() - start > maxMs) {
        reject(
          new Error(
            'Glean EmbeddedSearch did not load. Check the script URL and network.',
          ),
        )
        return
      }
      window.setTimeout(tick, intervalMs)
    }
    tick()
  })
}

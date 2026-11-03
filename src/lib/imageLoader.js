/**
 * Ajax image loader.
 *
 * Images are fetched as blobs (not by the <img> tag) and cached in memory as
 * object URLs. The image manifest is fetched once and includes a build version
 * so the browser can cache the WebP files aggressively.
 */

let manifestPromise = null
const objectUrls = new Map()
const pending = new Map()

export function loadImageManifest() {
  if (!manifestPromise) {
    manifestPromise = fetch("/images/products/manifest.json", { cache: "force-cache" })
      .then((response) => (response.ok ? response.json() : { images: {} }))
      .catch(() => ({ images: {} }))
  }
  return manifestPromise
}

export async function resolveImageSrc(src) {
  if (!src) return ""
  const manifest = await loadImageManifest()
  const resolved = manifest.images?.[src] || src
  if (!manifest.version || !resolved.startsWith("/") || resolved.includes("?")) return resolved
  return `${resolved}?v=${manifest.version}`
}

export async function fetchImage(src) {
  if (!src) return ""

  const requestUrl = await resolveImageSrc(src)
  if (objectUrls.has(requestUrl)) return objectUrls.get(requestUrl)
  if (pending.has(requestUrl)) return pending.get(requestUrl)

  const promise = fetch(requestUrl, { cache: "force-cache" })
    .then((response) => {
      if (!response.ok) throw new Error(`Image request failed: ${response.status}`)
      return response.blob()
    })
    .then((blob) => {
      const objectUrl = URL.createObjectURL(blob)
      objectUrls.set(requestUrl, objectUrl)
      pending.delete(requestUrl)
      return objectUrl
    })
    .catch((error) => {
      pending.delete(requestUrl)
      throw error
    })

  pending.set(requestUrl, promise)
  return promise
}

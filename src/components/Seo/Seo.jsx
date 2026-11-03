import { useEffect } from "react"
import { SITE_URL, STORE } from "../../data/store"

const DEFAULT_IMAGE = `${SITE_URL}/og-image.jpg`
const PAGE_JSONLD_ID = "sitara-page-jsonld"

function upsertMeta(attribute, key, content) {
  if (!content) return
  let tag = document.head.querySelector(`meta[${attribute}="${key}"]`)
  if (!tag) {
    tag = document.createElement("meta")
    tag.setAttribute(attribute, key)
    document.head.appendChild(tag)
  }
  tag.setAttribute("content", content)
}

function upsertLink(rel, href) {
  let tag = document.head.querySelector(`link[rel="${rel}"]`)
  if (!tag) {
    tag = document.createElement("link")
    tag.setAttribute("rel", rel)
    document.head.appendChild(tag)
  }
  tag.setAttribute("href", href)
}

function upsertPageJsonLd(data) {
  let script = document.getElementById(PAGE_JSONLD_ID)
  if (!data) {
    if (script) script.remove()
    return
  }
  if (!script) {
    script = document.createElement("script")
    script.type = "application/ld+json"
    script.id = PAGE_JSONLD_ID
    document.head.appendChild(script)
  }
  script.textContent = JSON.stringify(data)
}

/**
 * Updates the document head for the current SPA route.
 * Static defaults live in index.html for crawlers that don't execute JS.
 */
export default function Seo({
  title,
  description,
  path = "/",
  image = DEFAULT_IMAGE,
  noindex = false,
  jsonLd = null,
}) {
  const jsonLdString = jsonLd ? JSON.stringify(jsonLd) : ""

  useEffect(() => {
    const canonicalUrl = `${SITE_URL}${path === "/" ? "/" : path}`
    const robots = noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large"

    document.title = title
    upsertMeta("name", "description", description)
    upsertMeta("name", "robots", robots)
    upsertMeta("name", "author", STORE.name)
    upsertMeta("name", "theme-color", "#5A1717")

    upsertMeta("property", "og:type", "website")
    upsertMeta("property", "og:site_name", STORE.name)
    upsertMeta("property", "og:title", title)
    upsertMeta("property", "og:description", description)
    upsertMeta("property", "og:url", canonicalUrl)
    upsertMeta("property", "og:image", image)
    upsertMeta("property", "og:image:alt", `${STORE.name} — ${STORE.fullAddress}`)
    upsertMeta("property", "og:locale", "en_IN")

    upsertMeta("name", "twitter:card", "summary_large_image")
    upsertMeta("name", "twitter:title", title)
    upsertMeta("name", "twitter:description", description)
    upsertMeta("name", "twitter:image", image)

    upsertLink("canonical", canonicalUrl)

    try {
      upsertPageJsonLd(jsonLdString ? JSON.parse(jsonLdString) : null)
    } catch {
      upsertPageJsonLd(null)
    }
  }, [title, description, path, image, noindex, jsonLdString])

  return null
}

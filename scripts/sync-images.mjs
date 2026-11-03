#!/usr/bin/env node
/**
 * Sitara Wines — image pipeline
 *
 * 1. Finds every image reference that is actually reachable from the app
 *    (import graph from src/main.jsx + index.html).
 * 2. Downloads every product image listed in all_products.json (and any
 *    remote image used by the app) into scripts/.image-cache/raw.
 * 3. Compresses everything to WebP in scripts/.image-cache/compressed.
 * 4. Copies ONLY the images used by the frontend to public/images/products
 *    and removes stale files from that folder.
 * 5. Writes public/images/products/manifest.json and rewrites source
 *    references to the local optimised URL.
 *
 * Usage:
 *   node scripts/sync-images.mjs            # full sync
 *   node scripts/sync-images.mjs --report   # only print the audit report
 */

import fs from "node:fs"
import path from "node:path"
import { execFileSync } from "node:child_process"
import { fileURLToPath } from "node:url"

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const PUBLIC = path.join(ROOT, "public")
const CACHE = path.join(ROOT, "scripts", ".image-cache")
const RAW = path.join(CACHE, "raw")
const COMPRESSED = path.join(CACHE, "compressed")
const BACKUP = path.join(CACHE, "public-backup")
const OUT = path.join(PUBLIC, "images", "products")

const IMAGE_EXT = /\.(png|jpe?g|webp|gif|avif)$/i
const REMOTE_RE = /https?:\/\/[^\s"'`)<>\]]+/g
const LOCAL_RE = /["'`(](\/[^"'`()\s]+?\.(?:png|jpe?g|webp|gif|avif))["'`)]/gi
const IMPORT_RE = /(?:import|export)\s+(?:[^"'`]*?\s+from\s+)?["']([^"']+)["']|import\s*\(\s*["']([^"']+)["']\s*\)/g

const args = new Set(process.argv.slice(2))
const REPORT_ONLY = args.has("--report")

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true })
}

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "dist" || entry.name === ".git") continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full, out)
    else out.push(full)
  }
  return out
}

function stripQuery(url) {
  return url.split("#")[0].split("?")[0]
}

function isRemote(url) {
  return /^https?:\/\//i.test(url)
}

const IMAGE_HOSTS = new Set(["images.unsplash.com", "res.cloudinary.com", "images.pexels.com"])

function isImageRef(value) {
  if (typeof value !== "string" || !value.trim()) return false
  if (/^data:/i.test(value)) return false
  if (/\.(mp4|webm|mov|m4v|css)(\?|#|$)/i.test(value)) return false
  if (isRemote(value)) {
    try {
      const url = new URL(value)
      if (IMAGE_HOSTS.has(url.hostname)) return true
      return IMAGE_EXT.test(stripQuery(url.pathname))
    } catch {
      return false
    }
  }
  return IMAGE_EXT.test(stripQuery(value))
}

function safeStem(base) {
  let raw
  if (isRemote(base)) {
    const u = new URL(base)
    if (u.hostname === "res.cloudinary.com") {
      const m = u.pathname.match(/\/sitara_wines\/(.+)$/)
      raw = m ? m[1] : u.pathname
    } else if (u.hostname === "images.unsplash.com") {
      raw = `decor/${u.pathname.split("/").filter(Boolean).pop() || "unsplash"}`
    } else {
      raw = `${u.hostname}${u.pathname}`
    }
  } else {
    raw = base.replace(/^\//, "")
  }
  raw = raw.replace(IMAGE_EXT, "")
  return (
    raw
      .split("/")
      .filter(Boolean)
      .map((part) => part.replace(/[^a-zA-Z0-9_-]+/g, "_"))
      .join("__") || "image"
  )
}

function resolveImport(fromFile, spec) {
  if (!spec.startsWith(".")) return null
  const base = path.resolve(path.dirname(fromFile), spec)
  const candidates = [
    base,
    `${base}.js`,
    `${base}.jsx`,
    `${base}.json`,
    `${base}.css`,
    path.join(base, "index.js"),
    path.join(base, "index.jsx"),
  ]
  return candidates.find((c) => fs.existsSync(c) && fs.statSync(c).isFile()) || null
}

/** Build the module graph reachable from src/main.jsx. */
function reachableFiles() {
  const entry = path.join(ROOT, "src", "main.jsx")
  const seen = new Set()
  const queue = [entry]

  while (queue.length) {
    const file = queue.pop()
    if (!file || seen.has(file)) continue
    seen.add(file)
    if (!/\.(m?js|jsx|json|css|html)$/i.test(file)) continue

    const text = fs.readFileSync(file, "utf8")
    for (const match of text.matchAll(IMPORT_RE)) {
      const spec = match[1] || match[2]
      const resolved = resolveImport(file, spec)
      if (resolved) queue.push(resolved)
    }
  }

  // index.html is an app entry point too (favicon, preload images).
  const index = path.join(ROOT, "index.html")
  if (fs.existsSync(index)) seen.add(index)
  return [...seen]
}

/** Collect every image reference from a file. */
function collectRefs(file) {
  const ext = path.extname(file).toLowerCase()
  const text = fs.readFileSync(file, "utf8")
  const refs = new Set()

  if (ext === ".json") {
    try {
      const visit = (value) => {
        if (Array.isArray(value)) return value.forEach(visit)
        if (value && typeof value === "object") {
          for (const [key, child] of Object.entries(value)) {
            if ((key === "image" || key === "images" || key === "poster") && typeof child === "string") {
              if (isImageRef(child)) refs.add(child)
            } else {
              visit(child)
            }
          }
        }
      }
      visit(JSON.parse(text))
    } catch {
      // fall through to regex scan for malformed / partial JSON
    }
  }

  for (const m of text.matchAll(REMOTE_RE)) {
    const ref = m[0].replace(/[,.;]+$/, "")
    if (isImageRef(ref)) refs.add(ref)
  }
  for (const m of text.matchAll(LOCAL_RE)) {
    const ref = m[1]
    if (isImageRef(ref)) refs.add(ref)
  }
  for (const m of text.matchAll(/url\((["']?)(\/[^)"']+?\.(?:png|jpe?g|webp|gif|avif))\1\)/gi)) {
    if (isImageRef(m[2])) refs.add(m[2])
  }

  return [...refs]
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, file), "utf8"))
}

/** Every image listed in the product catalogs. */
function allCatalogImages() {
  const refs = new Set()
  for (const file of ["all_products.json", "selected-products.json"]) {
    if (!fs.existsSync(path.join(ROOT, file))) continue
    for (const product of readJson(file)) {
      if (isImageRef(product.image)) refs.add(product.image)
    }
  }
  return [...refs]
}

/** Group URL variants that point at the same source image. */
function groupSources(refs) {
  const groups = new Map()
  for (const ref of refs) {
    if (!isImageRef(ref)) continue
    const base = isRemote(ref) ? stripQuery(ref) : stripQuery(ref)
    if (!groups.has(base)) groups.set(base, new Set())
    groups.get(base).add(ref)
  }
  return groups
}

function bestVariant(variants, base) {
  let best = base
  let bestWidth = 0
  for (const variant of variants) {
    if (!isRemote(variant)) return variant
    const width = Number(new URL(variant).searchParams.get("w") || 0)
    if (width >= bestWidth) {
      best = variant
      bestWidth = width
    }
  }
  return best
}

function sourceFilePath(ref) {
  if (isRemote(ref)) return null
  const rel = ref.replace(/^\//, "")
  for (const root of [PUBLIC, BACKUP]) {
    const local = path.join(root, rel)
    if (fs.existsSync(local)) return local
  }
  return null
}

function imageSize(file) {
  try {
    const out = execFileSync("sips", ["-g", "pixelWidth", "-g", "pixelHeight", file], { encoding: "utf8" })
    const w = Number((out.match(/pixelWidth:\s*(\d+)/) || [])[1] || 0)
    const h = Number((out.match(/pixelHeight:\s*(\d+)/) || [])[1] || 0)
    return { w, h }
  } catch {
    return { w: 0, h: 0 }
  }
}

function extFor(ref, contentType) {
  const fromPath = path.extname(stripQuery(ref)).replace(/^\./, "").toLowerCase()
  if (fromPath && /^(png|jpe?g|webp|gif|avif)$/.test(fromPath)) return fromPath
  if (/png/i.test(contentType || "")) return "png"
  if (/webp/i.test(contentType || "")) return "webp"
  if (/gif/i.test(contentType || "")) return "gif"
  return "jpg"
}

async function downloadTo(ref, destBase) {
  const existing = [".png", ".jpg", ".jpeg", ".webp", ".gif", ".avif"]
    .map((ext) => destBase + ext)
    .find((file) => fs.existsSync(file))
  if (existing) return existing

  const res = await fetch(ref, {
    headers: { "user-agent": "Mozilla/5.0 (compatible; SitaraImagePipeline/1.0)" },
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const buffer = Buffer.from(await res.arrayBuffer())
  const ext = extFor(ref, res.headers.get("content-type"))
  const dest = `${destBase}.${ext}`
  fs.writeFileSync(dest, buffer)
  return dest
}

function compressTo(input, output) {
  if (fs.existsSync(output) && fs.statSync(output).mtimeMs >= fs.statSync(input).mtimeMs) {
    return { skipped: true }
  }
  const { w } = imageSize(input)
  const argv = ["-quiet", "-q", "82", "-m", "6", "-alpha_q", "100", "-metadata", "none"]
  // Product cut-outs keep their native size. Big editorial photos are capped.
  if (w > 1800) argv.push("-resize", "1800", "0")
  argv.push(input, "-o", output)
  execFileSync("cwebp", argv, { stdio: "pipe" })
  return { skipped: false }
}

async function runPool(items, limit, worker) {
  const queue = [...items]
  const results = []
  let active = 0
  let index = 0
  await new Promise((resolve, reject) => {
    const next = () => {
      if (index >= queue.length && active === 0) return resolve()
      while (active < limit && index < queue.length) {
        const item = queue[index++]
        active++
        worker(item, index)
          .then((result) => results.push(result))
          .catch((error) => results.push({ ...(item && typeof item === "object" ? item : {}), item, error }))
          .finally(() => {
            active--
            next()
          })
      }
    }
    next()
  })
  return results
}

function human(bytes) {
  if (bytes > 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  return `${Math.round(bytes / 1024)} KB`
}

function backupUnusedPublicImages(usedLocalPaths) {
  const keep = new Set([...usedLocalPaths, "/logo.png"])
  const roots = ["bottles", "Scotch", "images"]
  let moved = 0

  // Unused image files sitting directly in public/ (e.g. logo.jpeg).
  for (const entry of fs.readdirSync(PUBLIC, { withFileTypes: true })) {
    if (!entry.isFile() || !IMAGE_EXT.test(entry.name)) continue
    const rel = `/${entry.name}`
    if (keep.has(rel)) continue
    const dest = path.join(BACKUP, entry.name)
    ensureDir(path.dirname(dest))
    if (!fs.existsSync(dest)) {
      fs.renameSync(path.join(PUBLIC, entry.name), dest)
      moved++
    } else {
      fs.rmSync(path.join(PUBLIC, entry.name))
    }
  }

  for (const root of roots) {
    const dir = path.join(PUBLIC, root)
    if (!fs.existsSync(dir)) continue
    for (const file of walk(dir)) {
      const rel = "/" + path.relative(PUBLIC, file).split(path.sep).join("/")
      if (keep.has(rel)) continue
      if (rel.startsWith("/images/products/")) continue // final folder is pruned separately
      const dest = path.join(BACKUP, rel.replace(/^\//, ""))
      ensureDir(path.dirname(dest))
      if (!fs.existsSync(dest)) {
        fs.renameSync(file, dest)
        moved++
      } else {
        fs.rmSync(file)
      }
    }
    // Remove now-empty directories (leave/remove images handled below).
    if (root !== "images") {
      try {
        if (fs.existsSync(dir) && fs.readdirSync(dir).length === 0) fs.rmdirSync(dir)
      } catch {
        /* ignore */
      }
    }
  }
  return moved
}

async function main() {
  ensureDir(RAW)
  ensureDir(COMPRESSED)
  ensureDir(OUT)
  ensureDir(BACKUP)

  const files = reachableFiles()
  const usedRefs = new Set()
  for (const file of files) {
    for (const ref of collectRefs(file)) usedRefs.add(ref)
  }
  // Logo is referenced by index.html and Header; keep the original public file.
  usedRefs.add("/logo.png")

  const catalogRefs = allCatalogImages()
  const allRefs = new Set([...catalogRefs, ...usedRefs])

  const usage = new Map()
  for (const ref of usedRefs) {
    const base = stripQuery(ref)
    if (!usage.has(base)) usage.set(base, new Set())
    usage.get(base).add(ref)
  }

  const groups = groupSources(allRefs)
  console.log(`Reachable files: ${files.length}`)
  console.log(`Image sources in catalogs: ${catalogRefs.length}`)
  console.log(`Images used by frontend: ${usage.size}`)
  console.log(`Unique source images: ${groups.size}`)

  // --- Report only -------------------------------------------------------
  if (REPORT_ONLY) {
    const unused = [...groups.keys()].filter((base) => !usage.has(base))
    console.log(`\nUsed images (${usage.size}):`)
    for (const [base, refs] of [...usage.entries()].sort()) {
      console.log(`  ✓ ${base}${refs.size > 1 ? `  (${refs.size} variants)` : ""}`)
    }
    console.log(`\nUnused catalog images (${unused.length}):`)
    for (const base of unused.sort()) console.log(`  · ${base}`)
    return
  }

  // --- Download ----------------------------------------------------------
  const names = new Map()
  const usedNames = new Set()
  for (const base of groups.keys()) {
    if (base === "/logo.png") continue
    const alreadyFinal = base.startsWith("/images/products/") ? path.basename(base) : null
    const stem = safeStem(base)
    let name = alreadyFinal || `${stem}.webp`
    let n = 2
    while (!alreadyFinal && usedNames.has(name)) {
      name = `${stem}-${n++}.webp`
    }
    usedNames.add(name)
    names.set(base, name)
  }

  // Keep the logo out of the generated folder.
  names.delete("/logo.png")
  usedNames.delete("logo.webp")

  const downloadItems = []
  for (const [base, variants] of groups) {
    if (base === "/logo.png") continue
    const variant = bestVariant(variants, base)
    const local = sourceFilePath(variant)
    if (local) {
      downloadItems.push({ base, variant, local })
    } else if (isRemote(variant)) {
      downloadItems.push({ base, variant, local: null })
    } else {
      downloadItems.push({ base, variant, local: null, missing: true })
    }
  }

  console.log(`\nDownloading ${downloadItems.filter((i) => !i.local && !i.missing).length} remote images...`)
  // Images already living in the final folder are not downloaded/compressed again.
  const previousRun = new Set(downloadItems.filter((i) => i.base.startsWith("/images/products/")).map((i) => i.base))
  const downloads = await runPool(downloadItems, 6, async (item) => {
    if (item.missing) return { ...item, error: new Error("local file not found") }
    if (item.local) return { ...item, raw: item.local }
    const destBase = path.join(RAW, names.get(item.base).replace(/\.webp$/, ""))
    const raw = await downloadTo(item.variant, destBase)
    return { ...item, raw }
  })

  const rawByBase = new Map()
  for (const result of downloads) {
    if (result.raw) rawByBase.set(result.base, result.raw)
    else console.warn(`  ! ${result.base}: ${result.error?.message || "failed"}`)
  }

  // --- Compress ----------------------------------------------------------
  const compressList = [...rawByBase.entries()].filter(([base]) => !previousRun.has(base))
  console.log(`\nCompressing ${compressList.length} images to WebP...`)
  const compressedByBase = new Map()
  for (const base of previousRun) compressedByBase.set(base, rawByBase.get(base))
  const compressResults = await runPool(compressList, 4, async ([base, raw]) => {
    const output = path.join(COMPRESSED, names.get(base))
    compressTo(raw, output)
    return { base, output }
  })
  for (const result of compressResults) {
    if (result.base) compressedByBase.set(result.base, result.output)
    else console.warn(`  ! compression failed: ${result.error?.message || "unknown"}`)
  }

  // --- Copy only used images --------------------------------------------
  const manifestRefs = {}
  const usedFinals = new Set()
  let copied = 0
  let bytes = 0

  for (const [base, refs] of usage) {
    if (base === "/logo.png") continue
    const name = names.get(base)
    const compressed = compressedByBase.get(base)
    if (!name || !compressed) {
      console.warn(`  ! used image could not be prepared: ${base}`)
      continue
    }
    const finalPath = path.join(OUT, name)
    if (!fs.existsSync(finalPath)) {
      fs.copyFileSync(compressed, finalPath)
      copied++
    }
    bytes += fs.statSync(finalPath).size
    usedFinals.add(name)
    const publicUrl = `/images/products/${name}`
    for (const ref of refs) manifestRefs[ref] = publicUrl
    manifestRefs[base] = publicUrl
  }

  // Prune stale files from the generated folder.
  let pruned = 0
  for (const file of fs.readdirSync(OUT)) {
    if (file === "manifest.json") continue
    if (!usedFinals.has(file)) {
      fs.rmSync(path.join(OUT, file))
      pruned++
    }
  }

  const manifest = {
    version: new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 12),
    generatedAt: new Date().toISOString(),
    count: usedFinals.size,
    images: manifestRefs,
  }
  fs.writeFileSync(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n")

  // --- Rewrite source references ----------------------------------------
  let rewritten = 0
  const sortedRefs = Object.keys(manifestRefs).sort((a, b) => b.length - a.length)
  for (const file of files) {
    const ext = path.extname(file).toLowerCase()
    if (![".js", ".jsx", ".json", ".css", ".html"].includes(ext)) continue
    let text = fs.readFileSync(file, "utf8")
    let changed = false
    for (const ref of sortedRefs) {
      if (!text.includes(ref)) continue
      const replacement = manifestRefs[ref]
      if (ref === replacement) continue
      text = text.split(ref).join(replacement)
      changed = true
    }
    if (changed) {
      fs.writeFileSync(file, text)
      rewritten++
    }
  }

  // --- Move original public images out of the build ---------------------
  // Every used image now lives in /images/products, so the old unoptimised
  // folders are kept only in scripts/.image-cache/public-backup.
  const usedLocalPaths = new Set([...usedFinals].map((name) => `/images/products/${name}`))
  const moved = backupUnusedPublicImages(usedLocalPaths)

  // --- Report ------------------------------------------------------------
  const uniqueNames = (keys) => new Set(keys.map((key) => names.get(key)).filter(Boolean)).size
  const unused = [...groups.keys()].filter((base) => {
    const name = names.get(base)
    return base !== "/logo.png" && (!name || !usedFinals.has(name))
  })

  const report = {
    generatedAt: manifest.generatedAt,
    reachableFiles: files.length,
    catalogImages: new Set(catalogRefs.map(stripQuery)).size,
    usedImages: usage.size,
    downloaded: uniqueNames([...rawByBase.keys()]),
    compressed: uniqueNames([...compressedByBase.keys()]),
    copied,
    pruned,
    movedToBackup: moved,
    finalCount: usedFinals.size,
    usedFinalBytes: bytes,
    used: Object.fromEntries([...usage.entries()].map(([base, refs]) => [base, manifestRefs[[...refs][0]] || null])),
    unused: [...new Set(unused)],
  }
  fs.writeFileSync(path.join(ROOT, "scripts", "image-report.json"), JSON.stringify(report, null, 2) + "\n")

  console.log("\n────────────────────────────────────────────")
  console.log(`  used images      : ${report.finalCount}`)
  console.log(`  final size       : ${human(report.usedFinalBytes)}`)
  console.log(`  copied / pruned  : ${copied} / ${pruned}`)
  console.log(`  originals moved  : ${moved} → scripts/.image-cache/public-backup`)
  console.log(`  unused sources   : ${report.unused.length} (kept in cache only)`)
  console.log(`  manifest         : public/images/products/manifest.json`)
  console.log("────────────────────────────────────────────")
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})

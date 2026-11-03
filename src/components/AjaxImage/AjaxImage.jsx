import { useEffect, useRef, useState } from "react"
import { fetchImage } from "../../lib/imageLoader"

function transparentPlaceholder(width, height) {
  const w = Number(width) || 1
  const h = Number(height) || 1
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

/**
 * Lazy, AJAX-loaded image.
 *
 * - Does not request anything until the image is near the viewport.
 * - Fetches the image as a blob and renders it through an object URL.
 * - Keeps the source path in `data-src` for easier debugging.
 */
export default function AjaxImage({
  src,
  alt = "",
  eager = false,
  width,
  height,
  className = "",
  style = {},
  onError,
  ...props
}) {
  const nodeRef = useRef(null)
  const [visible, setVisible] = useState(eager)
  const [loadedSrc, setLoadedSrc] = useState("")
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setLoadedSrc("")
    setFailed(false)
    setVisible(eager)
  }, [src, eager])

  useEffect(() => {
    if (!src || visible) return
    const node = nodeRef.current
    if (!node || typeof IntersectionObserver === "undefined") {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: "320px 0px" }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [src, visible])

  useEffect(() => {
    if (!src || !visible) return
    let cancelled = false
    fetchImage(src)
      .then((objectUrl) => {
        if (!cancelled) setLoadedSrc(objectUrl)
      })
      .catch(() => {
        if (cancelled) return
        setFailed(true)
        if (typeof onError === "function") onError()
      })
    return () => {
      cancelled = true
    }
  }, [src, visible])

  if (!src) return null

  return (
    <img
      {...props}
      ref={nodeRef}
      src={loadedSrc || transparentPlaceholder(width, height)}
      alt={alt}
      width={width}
      height={height}
      data-src={src}
      data-loaded={loadedSrc ? "true" : "false"}
      className={className}
      style={{
        opacity: loadedSrc ? 1 : 0,
        transition: "opacity 220ms ease",
        ...(failed ? { visibility: "hidden" } : null),
        ...style,
      }}
    />
  )
}

# SITARA Beer & Wines

React + Vite storefront.

## Images

Product and editorial images are stored locally in `public/images/products/` as
compressed WebP files. Nothing is loaded from Cloudinary or Unsplash at runtime.

```bash
npm run images:report   # show which images are used / unused
npm run images:sync     # download, compress, audit and rewrite image paths
```

`images:sync`:

1. Follows the import graph from `src/main.jsx` + `index.html` to find images
   that are actually used by the frontend.
2. Downloads every product image from `all_products.json` into
   `scripts/.image-cache/raw/` (the cache is git-ignored).
3. Compresses everything to WebP in `scripts/.image-cache/compressed/`.
4. Copies only the used images to `public/images/products/` and writes
   `public/images/products/manifest.json`.
5. Rewrites image paths in the source files to the local WebP files.

At runtime, `<AjaxImage>` fetches the manifest and each image as a blob
(AJAX/fetch) only when it is near the viewport. The results are cached as object
URLs, so each image is requested once per session.

Original unoptimised images are kept in
`scripts/.image-cache/public-backup/` after the first sync.

## SEO

- Canonical site: `https://sitarabeerandwines.com`
- Store name, address, phone and email: `src/data/store.js`
- Per-route title, description, canonical and JSON-LD: `src/components/Seo/Seo.jsx`
- Local business structured data: `index.html` (`LiquorStore`, `WebSite`, `WebPage`)
- Crawl files: `public/robots.txt`, `public/sitemap.xml`, `public/og-image.jpg`
- SPA route fallback: `public/_redirects` (Netlify) and `public/.htaccess` (Apache)

After deploying, submit `https://sitarabeerandwines.com/sitemap.xml` in Google
Search Console and Bing Webmaster Tools.

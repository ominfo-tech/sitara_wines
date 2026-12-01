// Store details used by the contact page, footer and SEO metadata.
export const SITE_URL = "https://sitarabeerandwines.com"

const FULL_ADDRESS =
  "Gat No. 700, Mil No. 338, At Post Shere, Tal. Mulshi, Dist. Pune, Pune, Maharashtra - 412108"

export const STORE = {
  name: "Sitara Beer & Wines",
  url: SITE_URL,
  addressLine1: "Gat No. 700, Mil No. 338",
  addressLine2: "At Post Shere, Tal. Mulshi, Dist. Pune",
  addressLine3: "Pune, Maharashtra – 412108",
  fullAddress: FULL_ADDRESS,
  phone: "+91 91687 52626",
  phoneHref: "tel:+919168752626",
  whatsapp: "919168752626",
  email: "sitarabeerandwines@gmail.com",
  emailHref: "mailto:sitarabeerandwines@gmail.com",
  hours: "10:00 AM – 10:30 PM",
  days: "Open all 7 days",
  directions: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    "Sitara Beer & Wines, Gat No. 700, Shere, Mulshi, Pune, Maharashtra 412108"
  )}`,
  mapEmbedUrl: `https://www.google.com/maps?q=${encodeURIComponent(
    "Sitara Beer & Wines, Gat No. 700, Shere, Mulshi, Pune, Maharashtra 412108"
  )}&z=15&output=embed`,
}

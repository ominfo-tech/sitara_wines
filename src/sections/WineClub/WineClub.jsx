import AjaxImage from "../../components/AjaxImage/AjaxImage"

export default function WineClub() {
  return (
    <section aria-label="Wine Cellar Banner" style={{ position: "relative", width: "100%", height: "clamp(340px, 45vh, 520px)", overflow: "hidden" }}>
      <AjaxImage
        src="/images/products/decor__photo-1537640538966-79f369143f8f.webp"
        alt="Sitara Wine Cellar & Stainless Steel Tanks"
        width={1800}
        height={1200}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center",
          display: "block",
        }}
      />
    </section>
  )
}

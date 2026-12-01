import { useState } from "react"
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Send,
} from "lucide-react"
import { useLanguage } from "../context/LanguageContext"
import { SITE_URL, STORE } from "../data/store"
import Seo from "../components/Seo/Seo"

const COPY = {
  EN: {
    eyebrow: "Visit Our Store",
    titleA: "COME SAY",
    titleB: "HELLO.",
    desc: "Questions about a bottle, bulk orders, or store pickup? Call us, message us, or simply walk in — our team is happy to help you pick the right pour.",
    openDaily: "Open all 7 days",
    quickCallTitle: "Call the store",
    quickWhatsAppTitle: "WhatsApp",
    quickWhatsAppText: "Send us your enquiry",
    quickEmailTitle: "Email us",
    quickEmailText: STORE.email,
    quickVisitTitle: "Visit us",
    quickVisitText: "See the store location",
    findUs: "Find Us",
    locationTitle: "OUR STORE",
    locationDesc: "Drop by for a quick pickup, a tasting, or a chat about what to pour next.",
    addressLabel: "Address",
    hoursLabel: "Store hours",
    phoneLabel: "Phone",
    emailLabel: "Email",
    directions: "Get Directions",
    callNow: "Call Now",
    mapEyebrow: "Store Location",
    mapTitle: "FIND US ON GOOGLE MAPS",
    mapDesc: "Tap Get Directions to open our exact store pin in Google Maps.",
    formEyebrow: "Quick Enquiry",
    formTitle: "SEND A MESSAGE",
    formDesc: "Fill in your details and send the enquiry on WhatsApp. Our team will reply during store hours.",
    name: "Your name",
    namePlaceholder: "e.g. Rahul",
    phone: "Phone number",
    phonePlaceholder: "+91 91687 52626",
    topic: "What is this about?",
    message: "Message",
    messagePlaceholder: "Tell us what you are looking for...",
    send: "Send on WhatsApp",
    formNote: "No online payment needed. Pay at the store or on delivery.",
    sent: "WhatsApp opened with your message. Press send there and we will reply shortly.",
    topics: ["General enquiry", "Bulk / party order", "Store pickup", "Home delivery"],
  },
  MR: {
    eyebrow: "आमच्या स्टोअरला भेट द्या",
    titleA: "प्रेमाने",
    titleB: "भेटा.",
    desc: "बाटलीबद्दल प्रश्न, मोठ्या ऑर्डर किंवा स्टोअर पिकअपसाठी आम्हाला कॉल करा, मेसेज करा किंवा थेट स्टोअरला भेट द्या — योग्य निवड करण्यासाठी आमची टीम मदत करेल.",
    openDaily: "सातही दिवस सुरू",
    quickCallTitle: "स्टोअरला कॉल करा",
    quickWhatsAppTitle: "व्हॉट्सअॅप",
    quickWhatsAppText: "तुमची चौकशी पाठवा",
    quickEmailTitle: "ईमेल करा",
    quickEmailText: STORE.email,
    quickVisitTitle: "आम्हाला भेटा",
    quickVisitText: "स्टोअरचे लोकेशन पहा",
    findUs: "आम्हाला शोधा",
    locationTitle: "आमचे स्टोअर",
    locationDesc: "पिकअप, टेस्टिंग किंवा पुढील निवडीबद्दल बोलण्यासाठी स्टोअरला भेट द्या.",
    addressLabel: "पत्ता",
    hoursLabel: "स्टोअरची वेळ",
    phoneLabel: "फोन",
    emailLabel: "ईमेल",
    directions: "दिशा पहा",
    callNow: "आता कॉल करा",
    mapEyebrow: "स्टोअर लोकेशन",
    mapTitle: "गुगल मॅप्सवर आमचे स्टोअर",
    mapDesc: "गुगल मॅप्समध्ये आमचे अचूक लोकेशन उघडण्यासाठी दिशा पहा वर क्लिक करा.",
    formEyebrow: "झटपट चौकशी",
    formTitle: "मेसेज पाठवा",
    formDesc: "तुमची माहिती भरा आणि व्हॉट्सअॅपवर चौकशी पाठवा. स्टोअरच्या वेळेत आमची टीम उत्तर देईल.",
    name: "तुमचे नाव",
    namePlaceholder: "उदा. राहुल",
    phone: "फोन नंबर",
    phonePlaceholder: "+९१ ९१६८७ ५२६२६",
    topic: "कशाबद्दल चौकशी आहे?",
    message: "मेसेज",
    messagePlaceholder: "तुम्हाला काय हवे आहे ते सांगा...",
    send: "व्हॉट्सअॅपवर पाठवा",
    formNote: "ऑनलाइन पेमेंटची गरज नाही. स्टोअरमध्ये किंवा डिलिव्हरीवेळी पेमेंट करा.",
    sent: "तुमच्या मेसेजसह व्हॉट्सअॅप उघडले आहे. तिथे पाठवा, आम्ही लवकरच उत्तर देऊ.",
    topics: ["सामान्य चौकशी", "मोठी / पार्टी ऑर्डर", "स्टोअर पिकअप", "होम डिलिव्हरी"],
  },
}

function QuickCard({ icon: Icon, title, text, href, external = false }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "20px 22px",
        background: "var(--color-cream)",
        border: "1px solid var(--color-beige)",
        borderRadius: 18,
        boxShadow: "0 14px 30px rgba(90,23,23,0.08)",
        textDecoration: "none",
        transition: "transform 250ms ease, box-shadow 250ms ease",
      }}
      onMouseEnter={(event) => {
        event.currentTarget.style.transform = "translateY(-4px)"
        event.currentTarget.style.boxShadow = "0 18px 36px rgba(90,23,23,0.14)"
      }}
      onMouseLeave={(event) => {
        event.currentTarget.style.transform = "translateY(0)"
        event.currentTarget.style.boxShadow = "0 14px 30px rgba(90,23,23,0.08)"
      }}
    >
      <span
        style={{
          width: 48,
          height: 48,
          flexShrink: 0,
          borderRadius: 14,
          display: "grid",
          placeItems: "center",
          background: "rgba(148,56,35,0.1)",
          color: "#943823",
        }}
      >
        <Icon size={22} />
      </span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <strong style={{ display: "block", fontSize: 14, color: "var(--color-charcoal)" }}>{title}</strong>
        <span style={{ display: "block", fontSize: 12, color: "var(--color-muted)", marginTop: 2, overflowWrap: "anywhere" }}>
          {text}
        </span>
      </span>
      <ArrowRight size={18} color="#943823" style={{ flexShrink: 0 }} />
    </a>
  )
}

export default function ContactPage() {
  const { lang } = useLanguage()
  const copy = COPY[lang] || COPY.EN

  const [form, setForm] = useState({
    name: "",
    phone: "",
    topic: copy.topics[0],
    message: "",
  })
  const [sent, setSent] = useState(false)

  const updateField = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const message = [
      `Hi ${STORE.name},`,
      `Name: ${form.name.trim()}`,
      `Phone: ${form.phone.trim()}`,
      `Topic: ${form.topic}`,
      form.message.trim() ? `Message: ${form.message.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n")

    window.open(
      `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    )
    setSent(true)
  }

  const inputStyle = {
    width: "100%",
    height: 50,
    borderRadius: 10,
    border: "1.5px solid var(--color-beige)",
    background: "#FFFFFF",
    padding: "0 14px",
    fontSize: 14,
    fontWeight: 600,
    fontFamily: "var(--font-body)",
    color: "var(--color-charcoal)",
    outline: "none",
  }

  const labelStyle = {
    display: "block",
    fontSize: 10,
    fontWeight: 800,
    letterSpacing: "0.1em",
    textTransform: "uppercase",
    color: "var(--color-muted)",
    marginBottom: 7,
  }

  return (
    <main style={{ background: "var(--color-ivory)", minHeight: "100vh" }}>
      <Seo
        title="Contact Sitara Beer & Wines | Shere, Mulshi, Pune"
        description={`Visit Sitara Beer & Wines at Gat No. 700, Shere, Mulshi, Pune 412108. Open daily ${STORE.hours}. Call ${STORE.phone} or email ${STORE.email}.`}
        path="/contact"
        jsonLd={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "ContactPage",
              name: "Contact Sitara Beer & Wines",
              url: `${SITE_URL}/contact`,
              description: "Contact details and store location for Sitara Beer & Wines in Shere, Mulshi, Pune.",
              mainEntity: { "@id": `${SITE_URL}/#store` },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
                { "@type": "ListItem", position: 2, name: "Contact", item: `${SITE_URL}/contact` },
              ],
            },
          ],
        }}
      />

      {/* Banner */}
      <section
        style={{
          position: "relative",
          overflow: "hidden",
          background: "linear-gradient(135deg, #7A1F1F 0%, #943823 55%, #5A1717 100%)",
          color: "#FFF9F3",
          padding: "64px 0 108px",
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            width: 420,
            height: 420,
            borderRadius: "50%",
            right: "-90px",
            top: "-160px",
            background: "radial-gradient(circle, rgba(210,170,98,0.28), transparent 68%)",
          }}
        />
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            width: 280,
            height: 280,
            borderRadius: "50%",
            left: "-100px",
            bottom: "-120px",
            background: "radial-gradient(circle, rgba(250,208,44,0.16), transparent 68%)",
          }}
        />
        <div className="container" style={{ position: "relative", zIndex: 2 }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "var(--color-soft-gold)",
            }}
          >
            <span style={{ width: 28, height: 1.5, background: "var(--color-soft-gold)" }} />
            {copy.eyebrow}
          </span>
          <h1
            className="display"
            style={{
              fontSize: "clamp(52px, 9vw, 118px)",
              lineHeight: 0.88,
              margin: "14px 0 20px",
              letterSpacing: "0.01em",
              color: "#FFF9F3",
            }}
          >
            {copy.titleA} <span style={{ color: "var(--color-soft-gold)" }}>{copy.titleB}</span>
          </h1>
          <p style={{ maxWidth: 620, fontSize: 16, lineHeight: 1.7, color: "rgba(245,233,221,0.88)", margin: 0 }}>
            {copy.desc}
          </p>
        </div>
      </section>

      {/* Quick contact cards */}
      <section style={{ position: "relative", zIndex: 3, marginTop: -58 }}>
        <div
          className="container"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: 16,
          }}
        >
          <QuickCard
            icon={Phone}
            title={copy.quickCallTitle}
            text={STORE.phone}
            href={STORE.phoneHref}
          />
          <QuickCard
            icon={MessageCircle}
            title={copy.quickWhatsAppTitle}
            text={copy.quickWhatsAppText}
            href={`https://wa.me/${STORE.whatsapp}`}
            external
          />
          <QuickCard
            icon={Mail}
            title={copy.quickEmailTitle}
            text={copy.quickEmailText}
            href={STORE.emailHref}
          />
          <QuickCard
            icon={MapPin}
            title={copy.quickVisitTitle}
            text={copy.quickVisitText}
            href="#contact-details"
          />
        </div>
      </section>

      {/* Store details + enquiry form */}
      <section id="contact-details" style={{ padding: "84px 0 100px" }}>
        <div className="container">
          <div
            className="contact-location-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "0.85fr 1.15fr",
              gap: 32,
              alignItems: "start",
            }}
          >
            <div
              style={{
                background: "var(--color-cream)",
                border: "1px solid var(--color-beige)",
                borderRadius: 24,
                padding: "34px 32px",
                boxShadow: "0 10px 30px rgba(36,32,32,0.04)",
              }}
            >
              <span style={eyebrowStyle}>{copy.findUs}</span>
              <h2
                className="display"
                style={{
                  fontSize: "clamp(40px, 5vw, 58px)",
                  lineHeight: 0.95,
                  color: "var(--color-burgundy)",
                  margin: "10px 0 12px",
                }}
              >
                {copy.locationTitle}
              </h2>
              <p style={{ fontSize: 14, lineHeight: 1.7, color: "var(--color-muted)", marginBottom: 26 }}>
                {copy.locationDesc}
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <DetailRow icon={MapPin} label={copy.addressLabel}>
                  {STORE.name}
                  <br />
                  {STORE.addressLine1}
                  <br />
                  {STORE.addressLine2}
                  <br />
                  {STORE.addressLine3}
                </DetailRow>
                <DetailRow icon={Clock} label={copy.hoursLabel}>
                  {copy.openDaily}
                  <br />
                  {STORE.hours}
                </DetailRow>
                <DetailRow icon={Phone} label={copy.phoneLabel}>
                  <a href={STORE.phoneHref} style={{ color: "#943823", fontWeight: 700 }}>
                    {STORE.phone}
                  </a>
                </DetailRow>
                <DetailRow icon={Mail} label={copy.emailLabel}>
                  <a
                    href={STORE.emailHref}
                    style={{ color: "#943823", fontWeight: 700, overflowWrap: "anywhere" }}
                  >
                    {STORE.email}
                  </a>
                </DetailRow>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 28 }}>
                <a href={STORE.directions} target="_blank" rel="noreferrer" style={primaryButtonStyle}>
                  <Navigation size={16} /> {copy.directions}
                </a>
                <a href={STORE.phoneHref} style={secondaryButtonStyle}>
                  <Phone size={16} /> {copy.callNow}
                </a>
              </div>
            </div>

            <div
              style={{
                background: "var(--color-cream)",
                border: "1px solid var(--color-beige)",
                borderRadius: 24,
                padding: "30px 30px 26px",
                boxShadow: "0 12px 34px rgba(36,32,32,0.06)",
              }}
            >
              <span style={eyebrowStyle}>{copy.formEyebrow}</span>
              <h2
                className="display"
                style={{
                  fontSize: "clamp(36px, 4vw, 48px)",
                  lineHeight: 0.95,
                  color: "var(--color-burgundy)",
                  margin: "10px 0 10px",
                }}
              >
                {copy.formTitle}
              </h2>
              <p style={{ fontSize: 13, lineHeight: 1.65, color: "var(--color-muted)", marginBottom: 20 }}>
                {copy.formDesc}
              </p>

              <form onSubmit={handleSubmit}>
                <div className="contact-name-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  <div>
                    <label htmlFor="contact-name" style={labelStyle}>
                      {copy.name}
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      value={form.name}
                      onChange={updateField}
                      placeholder={copy.namePlaceholder}
                      required
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-phone" style={labelStyle}>
                      {copy.phone}
                    </label>
                    <input
                      id="contact-phone"
                      name="phone"
                      type="tel"
                      value={form.phone}
                      onChange={updateField}
                      placeholder={copy.phonePlaceholder}
                      required
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div style={{ marginTop: 16 }}>
                  <label htmlFor="contact-topic" style={labelStyle}>
                    {copy.topic}
                  </label>
                  <select id="contact-topic" name="topic" value={form.topic} onChange={updateField} style={inputStyle}>
                    {copy.topics.map((topic) => (
                      <option key={topic} value={topic}>
                        {topic}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ marginTop: 16 }}>
                  <label htmlFor="contact-message" style={labelStyle}>
                    {copy.message}
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    value={form.message}
                    onChange={updateField}
                    placeholder={copy.messagePlaceholder}
                    rows={4}
                    style={{
                      ...inputStyle,
                      height: "auto",
                      minHeight: 110,
                      padding: "13px 14px",
                      resize: "vertical",
                      lineHeight: 1.6,
                    }}
                  />
                </div>

                <button
                  type="submit"
                  style={{
                    marginTop: 18,
                    width: "100%",
                    height: 52,
                    border: "none",
                    borderRadius: "var(--radius-sm)",
                    background: "var(--color-burgundy)",
                    color: "var(--color-cream)",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 9,
                    fontSize: 12,
                    fontWeight: 800,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    cursor: "pointer",
                    boxShadow: "0 8px 20px rgba(90,23,23,0.24)",
                  }}
                >
                  <Send size={16} /> {copy.send}
                </button>

                {sent && (
                  <div
                    role="status"
                    style={{
                      marginTop: 14,
                      display: "flex",
                      gap: 8,
                      alignItems: "flex-start",
                      fontSize: 12,
                      lineHeight: 1.6,
                      color: "#2F6B3B",
                    }}
                  >
                    <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                    <span>{copy.sent}</span>
                  </div>
                )}

                <p style={{ marginTop: 14, fontSize: 11, lineHeight: 1.6, color: "var(--color-muted)" }}>
                  {copy.formNote}
                </p>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Google Map */}
      <section id="store-map" style={{ padding: "0 0 96px" }}>
        <div className="container">
          <div
            style={{
              background: "var(--color-cream)",
              border: "1px solid var(--color-beige)",
              borderRadius: 24,
              padding: "28px 28px 24px",
              boxShadow: "0 12px 34px rgba(36,32,32,0.06)",
            }}
          >
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "flex-end",
                justifyContent: "space-between",
                gap: 16,
                marginBottom: 20,
              }}
            >
              <div>
                <span style={eyebrowStyle}>{copy.mapEyebrow}</span>
                <h2
                  className="display"
                  style={{
                    fontSize: "clamp(32px, 4vw, 44px)",
                    lineHeight: 0.95,
                    color: "var(--color-burgundy)",
                    margin: "8px 0 8px",
                  }}
                >
                  {copy.mapTitle}
                </h2>
                <p style={{ fontSize: 13, lineHeight: 1.6, color: "var(--color-muted)", margin: 0 }}>
                  {copy.mapDesc}
                </p>
              </div>
              <a href={STORE.directions} target="_blank" rel="noreferrer" style={primaryButtonStyle}>
                <Navigation size={16} /> {copy.directions}
              </a>
            </div>

            <div
              style={{
                borderRadius: 16,
                overflow: "hidden",
                border: "1px solid var(--color-beige)",
                background: "#EFE7DC",
              }}
            >
              <iframe
                title={`${STORE.name} Google Map`}
                src={STORE.mapEmbedUrl}
                width="100%"
                height="420"
                style={{ border: 0, display: "block" }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

function DetailRow({ icon: Icon, label, children }) {
  return (
    <div style={{ display: "flex", gap: 13, alignItems: "flex-start" }}>
      <span
        style={{
          width: 38,
          height: 38,
          borderRadius: 11,
          flexShrink: 0,
          display: "grid",
          placeItems: "center",
          background: "rgba(148,56,35,0.08)",
          color: "#943823",
        }}
      >
        <Icon size={18} />
      </span>
      <div style={{ fontSize: 13, lineHeight: 1.65, color: "var(--color-charcoal)" }}>
        <span style={{ ...eyebrowStyle, display: "block", marginBottom: 2 }}>{label}</span>
        {children}
      </div>
    </div>
  )
}

const eyebrowStyle = {
  fontSize: 10,
  fontWeight: 800,
  letterSpacing: "0.16em",
  textTransform: "uppercase",
  color: "#943823",
}

const primaryButtonStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
  padding: "12px 20px",
  borderRadius: "var(--radius-sm)",
  background: "var(--color-burgundy)",
  color: "var(--color-cream)",
  fontSize: 11,
  fontWeight: 800,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  textDecoration: "none",
  boxShadow: "0 6px 16px rgba(90,23,23,0.2)",
}

const secondaryButtonStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
  padding: "12px 20px",
  borderRadius: "var(--radius-sm)",
  background: "transparent",
  border: "1.5px solid var(--color-burgundy)",
  color: "var(--color-burgundy)",
  fontSize: 11,
  fontWeight: 800,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  textDecoration: "none",
}

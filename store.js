/* FIDENTIAL store settings, shared by every page (home, shop, UNRESTRICTED, New Year Sale, reviews).
   Edit these to update the shop: prices, stock, size charts, the sale dates and offer, the gallery, the WhatsApp number and the
   reviews shown on the site. After a price or stock change, check the search-engine data in shop.html and unrestricted.html too (see README). */
window.FDN_STORE = {
  whatsapp: "94779313890",          // FIDENTIAL WhatsApp, country code + number, no "+" or spaces

  // The size chart (inches): one chart for every pair, the UNRESTRICTED drop and the classic range alike.
  // It feeds the fit finder, the charts on the shop and UNRESTRICTED pages, and the size buttons.
  sizes: { S: { waist: "28–30", length: "15" }, M: { waist: "32–34", length: "15.5" }, L: { waist: "36–38", length: "16" } },

  // The two lines. Every product names its line. (A line could have its own chart: give it "sizes" like the one above.)
  lines: {
    unrestricted: { name: "UNRESTRICTED", product: "Active Short" },
    classic: { name: "Classic", product: "Gym Short" }
  },

  products: {
    // UNRESTRICTED, the Active Short. The drop went live on 15 December 2026, 6 PM.
    // price in LKR. (price: null would mean "no price on the site yet": the pair is then ordered on WhatsApp, colour and size written in.)
    // stock: null means every size is available; give counts (like { S: 10, M: 12, L: 8 }) to show "Low stock" and "Sold out".
    "unmarked-stone": {
      line: "unrestricted", name: "Unmarked Stone", code: "UR/STN", idx: "04", colour: "Stone", swatch: "#cbc7bf", price: 3900, badge: "New",
      desc: "The UNRESTRICTED Active Short in a light stone. Premium Scuba fabric, a stretch elastic waistband and a quality drawstring cord.",
      short: "A light stone, quiet and clean.",
      images: ["img/unrestricted/stone/unmarked-stone-front.webp", "img/unrestricted/stone/unmarked-stone-stretch.webp", "img/unrestricted/stone/unmarked-stone-waist.webp", "img/unrestricted/stone/unmarked-stone-logo.webp", "img/unrestricted/stone/unmarked-stone-back.webp"],
      cut: "img/unrestricted/stone/DSC01826-cut",   // cut-out (…-800.webp / …-1600.webp) for the hero
      stock: null
    },
    "field-olive": {
      line: "unrestricted", name: "Field Olive", code: "UR/OLV", idx: "05", colour: "Olive", swatch: "#5f5b33", price: 3900, badge: "New",
      desc: "The UNRESTRICTED Active Short in a deep field olive. Premium Scuba fabric, a stretch elastic waistband and a quality drawstring cord.",
      short: "A deep olive with a field-ready look.",
      images: ["img/unrestricted/olive/field-olive-front.webp", "img/unrestricted/olive/field-olive-step.webp", "img/unrestricted/olive/field-olive-waist.webp", "img/unrestricted/olive/field-olive-logo.webp", "img/unrestricted/olive/field-olive-back.webp", "img/unrestricted/olive/field-olive-shirtless.webp"],
      cut: "img/unrestricted/olive/DSC01745-cut",
      stock: null
    },
    "cipher-slate": {
      line: "unrestricted", name: "Cipher Slate", code: "UR/SLT", idx: "06", colour: "Slate", swatch: "#5d7b87", price: 3900, badge: "New",
      desc: "The UNRESTRICTED Active Short in a cool slate blue. Premium Scuba fabric, a stretch elastic waistband and a quality drawstring cord.",
      short: "A cool slate blue, sharp in any light.",
      images: ["img/unrestricted/slate/cipher-slate-front.webp", "img/unrestricted/slate/cipher-slate-turn.webp", "img/unrestricted/slate/cipher-slate-waist.webp", "img/unrestricted/slate/cipher-slate-side.webp", "img/unrestricted/slate/cipher-slate-logo.webp", "img/unrestricted/slate/cipher-slate-tee.webp"],
      cut: "img/unrestricted/slate/DSC01773-cut",
      stock: null
    },

    // The classic range
    "black-panther": {
      line: "classic", name: "Black Panther", idx: "01", colour: "Black", swatch: "#161616", price: 2900,
      desc: "Classic black with a minimal, sporty look. Premium Scuba fabric, an elastic waistband and an adjustable drawstring.",
      short: "Classic black with a minimal, sporty look.",
      // studio photos: the card shows the first (the second on hover), the product window shows them all
      images: ["img/bp_studio_1.webp", "img/bp_studio_2.webp", "img/bp_studio_3.webp", "img/bp_studio_4.webp"],
      stock: { S: 26, M: 0, L: 0 }      // 22 Nov 2026: M and L sold out (S count from 27 Oct), update as it changes
    },
    "blue-sky": {
      line: "classic", name: "Blue Sky", idx: "02", colour: "Blue", swatch: "#24368e", price: 2900,
      desc: "A distinctive blue with a modern activewear look. Premium Scuba fabric, an elastic waistband and an adjustable drawstring.",
      short: "A distinctive blue with a modern activewear look.",
      images: ["img/bs_studio_1.webp", "img/bs_studio_2.webp", "img/bs_studio_3.webp"],
      stock: { S: 7, M: 0, L: 0 }       // 22 Nov 2026: M and L sold out (S count from 27 Oct)
    },
    "shadow-beige": {
      // "trim" is the second colour of a two-tone pair (beige waistband and side panels)
      line: "classic", name: "Shadow Beige", idx: "03", colour: "Black/Beige", swatch: "#161616", trim: "#d2b8a2", price: 2900,
      desc: "Black with a beige waistband and side panels, a contemporary two-colour design for the gym and every day. Premium Scuba fabric, an elastic waistband and an adjustable drawstring.",
      short: "Black with beige panels, a contemporary two-colour design.",
      images: ["img/sb_studio_1.webp", "img/sb_studio_2.webp"],
      stock: { S: 0, M: 19, L: 12 }    // 22 Nov 2026: S sold out, M and L available (counts from 27 Oct)
    }
  },

  // The sale (now the New Year Sale), Sri Lanka time. Before "starts" the site shows a teaser with a countdown; from "starts" to
  // "ends" the offer is live; after "ends" the offer comes off by itself and the New Year page points to the shop.
  // The offer: for every "buy" pairs of the "of" line in the bag, "get" pairs of the "free" line come free (the lowest-priced first).
  // Buy 2 UNRESTRICTED, get 1 classic free; 4 UNRESTRICTED bring 2 free classics, and so on.
  sale: {
    name: "New Year", starts: "2026-12-31T00:00:00+05:30", ends: "2027-01-08T00:00:00+05:30", dates: "31 Dec – 7 Jan",
    offer: { buy: 2, of: "unrestricted", get: 1, free: "classic" }
  },

  // The UNRESTRICTED drop: its name and the moment it went live. The products are above (line: "unrestricted").
  drop: { name: "UNRESTRICTED", product: "Active Short", at: "2026-12-15T18:00:00+05:30" },

  // The gallery ("Made for the work" on the home page): the photos go round in this order. To add one, crop it to 4:5
  // (800×1000 WebP is plenty), put it in img/, and add a line here: the src, the pair it shows, and a short description.
  gallery: [
    { src: "img/unrestricted/duo/unrestricted-duo-lean.webp", id: "unmarked-stone", alt: "Two athletes in UNRESTRICTED Active Shorts" },
    { src: "img/bs_gym_1.webp", id: "blue-sky", alt: "Blue Sky gym shorts on the gym floor" },
    { src: "img/unrestricted/stone/unmarked-stone-arms-up.webp", id: "unmarked-stone", alt: "Unmarked Stone Active Short, arms up" },
    { src: "img/bp_gym_1.webp", id: "black-panther", alt: "Black Panther gym shorts in training" },
    { src: "img/unrestricted/slate/cipher-slate-watch.webp", id: "cipher-slate", alt: "Cipher Slate Active Short, checking the time" },
    { src: "img/bs_gym_2.webp", id: "blue-sky", alt: "Blue Sky gym shorts between sets" },
    { src: "img/unrestricted/olive/field-olive-side.webp", id: "field-olive", alt: "Field Olive Active Short from the side" },
    { src: "img/sb_gym_1.webp", id: "shadow-beige", alt: "Shadow Beige gym shorts on the gym floor" },
    { src: "img/unrestricted/duo/unrestricted-duo.webp", id: "unmarked-stone", alt: "Two athletes in the FIDENTIAL UNRESTRICTED Active Short" },
    { src: "img/bs_gym_3.webp", id: "blue-sky", alt: "Blue Sky gym shorts at the rack" },
    { src: "img/unrestricted/slate/cipher-slate-arms-crossed.webp", id: "cipher-slate", alt: "Cipher Slate Active Short, arms crossed" },
    { src: "img/bp_gym_2.webp", id: "black-panther", alt: "Black Panther gym shorts at the gym" },
    { src: "img/unrestricted/stone/unmarked-stone-tank.webp", id: "unmarked-stone", alt: "Unmarked Stone Active Short with a black tank" },
    { src: "img/bs_gym_4.webp", id: "blue-sky", alt: "Blue Sky gym shorts mid-workout" },
    { src: "img/unrestricted/stone/unmarked-stone-logo-close.webp", id: "unmarked-stone", alt: "The FIDENTIAL mark on the Unmarked Stone leg" },
    { src: "img/bs_gym_5.webp", id: "blue-sky", alt: "Blue Sky gym shorts after training" }
  ],

  reviews: {
    // Your Formspree form ID (like "xqakzwvb") or its full endpoint. Left empty, reviews are sent on WhatsApp instead.
    formspree: "meaalldw",
    // Approved reviews shown on the site. Each public review email from Formspree has a ready-made "website_entry" line: paste it here.
    published: [
      // { "product": "black-panther", "rating": 5, "title": "My go-to gym shorts", "text": "…", "name": "Kavindu P.", "size": "M", "fit": "True to size", "date": "2026-10-30", "verified": true },
    ]
  }
};
// every line uses the one size chart above, unless it has its own
for (const k in window.FDN_STORE.lines) window.FDN_STORE.lines[k].sizes = window.FDN_STORE.lines[k].sizes || window.FDN_STORE.sizes;

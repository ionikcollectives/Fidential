/* FIDENTIAL: the shop script for every page except reviews (home, shop, UNRESTRICTED, New Year Sale).
   It reads the settings in store.js and runs whatever the page has: the bag and checkout, the product window, the sale and
   its kit builder, the cards and the range, the gallery, the fit finder, the home hero and the UNRESTRICTED page. Each part
   checks that its elements are on the page first, so a page only needs the markup for the parts it shows. */
(() => {
  const STORE = window.FDN_STORE;
  const PAGE = document.body.dataset.page || "home";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const nf = new Intl.NumberFormat("en-US");
  const money = n => "LKR " + nf.format(n);
  const rs = n => "Rs. " + nf.format(n);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const hasGsap = typeof window.gsap !== "undefined";
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const P = STORE.products;
  const IDS = Object.keys(P);
  const LINES = STORE.lines;
  const lineOf = id => LINES[P[id].line] || LINES.classic;
  const sizesOf = id => lineOf(id).sizes;
  // a pair with no price yet (UNRESTRICTED until Fidential sets one) is ordered straight on WhatsApp instead of through the bag
  const priced = id => typeof P[id].price === "number" && P[id].price > 0;
  const stockOf = (id, s) => P[id].stock ? Math.max(0, P[id].stock[s] ?? 0) : Infinity;
  // colour dot: two-tone pairs get a split dot
  const plural = n => `${n} item${n === 1 ? "" : "s"}`;
  const shake = el => { el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake"); };
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  // product photos come in two sizes (name.webp 1000 px, name-sm.webp 600 px): the UNRESTRICTED ones and the classic studio shots
  const hasSmall = src => (/^img\/unrestricted\/(stone|olive|slate)\/[a-z-]+\.webp$/.test(src) || /^img\/(bp|bs|sb)_studio_\d\.webp$/.test(src)) && !/-sm\.webp$/.test(src);
  const srcsetOf = src => hasSmall(src) ? `${src.replace(/\.webp$/, "-sm.webp")} 600w, ${src} 1000w` : "";
  const imgAttrs = (src, sizes) => { const ss = srcsetOf(src); return `src="${src}"${ss ? ` srcset="${ss}" sizes="${sizes}"` : ""}`; };
  const small = src => srcsetOf(src) ? src.replace(/\.webp$/, "-sm.webp") : src;
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.3 14.67 9.22 22.08 9.62 16.33 14.31 18.23 21.48 12 17.45 5.77 21.48 7.67 14.31 1.92 9.62 9.33 9.22Z"/></svg>';
  const WA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48a.92.92 0 0 0-.66.31c-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.29Z"/></svg>';
  const starsHTML = () => `<span class="st-base">${STAR.repeat(5)}</span><span class="st-fill">${STAR.repeat(5)}</span>`;
  const PUBLISHED = ((STORE.reviews || {}).published || [])
    .filter(r => r && P[r.product] && r.rating >= 1 && r.rating <= 5 && r.text && r.name)
    .map(r => ({ ...r, rating: Math.round(r.rating) }))
    .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
  const ratingOf = id => { const rs = PUBLISHED.filter(r => !id || r.product === id); return { n: rs.length, avg: rs.length ? rs.reduce((a, r) => a + r.rating, 0) / rs.length : 0 }; };
  const rateLink = id => {
    const r = ratingOf(id), n = `${r.n} review${r.n === 1 ? "" : "s"}`;
    return r.n ? `<a class="card-rate" href="${url("reviews", `?pair=${id}`)}" aria-label="${P[id].name}: rated ${r.avg.toFixed(1)} out of 5 from ${n}"><span class="stars" style="--v:${r.avg.toFixed(2)}">${starsHTML()}</span>${r.avg.toFixed(1)} · ${n}</a>` : "";
  };
  const DROP = STORE.drop || { name: "UNRESTRICTED", product: "Active Short" };
  // links between pages are written as "shop.html" so they work in any local preview (Live Server); on the live site (clean URLs)
  // they are rewritten to "/shop", which saves a redirect on every click
  const CLEAN = /(^|\.)fidential\.shop$|\.vercel\.app$/.test(location.hostname);
  const url = (page, rest = "") => page + (CLEAN ? "" : ".html") + rest;
  const cleanLinks = root => { if (CLEAN) $$("a[href]", root).forEach(a => { const h = a.getAttribute("href"), m = h.match(/^(?:\.\/)?(index|shop|new-year|unrestricted|reviews)\.html(.*)$/); if (m) a.setAttribute("href", (m[1] === "index" ? "/" : m[1]) + m[2]); }); };
  cleanLinks(document);
  const fullName = id => P[id].line === "unrestricted" ? `${DROP.name} ${DROP.product} in ${P[id].name}` : `${P[id].name} gym shorts`;

  /* ===== the sale: teaser → live → off, by the clock. Off the live domain, ?sale=teaser|live|off previews a state ===== */
  const SALE = STORE.sale || null;
  const SALE_START = SALE ? Date.parse(SALE.starts) : 0, SALE_END = SALE ? Date.parse(SALE.ends) : 0;
  const offLive = !/(^|\.)fidential\.shop$/.test(location.hostname);
  const forcedSale = offLive && new URLSearchParams(location.search).get("sale");
  const phaseNow = () => !SALE ? "off" : ["teaser", "live", "off"].includes(forcedSale) ? forcedSale : Date.now() < SALE_START ? "teaser" : Date.now() < SALE_END ? "live" : "off";
  let salePhase = phaseNow();
  const saleLive = () => salePhase === "live";
  // the sale's own page, and its name where a heading or chip says it ("New Year" → "New Year Sale")
  const SALE_PAGE = "new-year";
  const SALE_TITLE = SALE ? (/sale$/i.test(SALE.name) ? SALE.name : SALE.name + " Sale") : "";
  // the offer (store.js → sale.offer): every OFFER.buy pairs of the "of" line bring OFFER.get pairs of the "free" line free
  const OFFER = SALE && SALE.offer && LINES[SALE.offer.of] && LINES[SALE.offer.free]
    ? { buy: Math.max(1, Math.round(SALE.offer.buy) || 2), get: Math.max(1, Math.round(SALE.offer.get) || 1), of: SALE.offer.of, free: SALE.offer.free } : null;
  const isBuy = id => !!OFFER && priced(id) && P[id].line === OFFER.of;
  const isFree = id => !!OFFER && priced(id) && P[id].line === OFFER.free;
  const covered = id => isBuy(id) || isFree(id);
  const BUY_NAME = OFFER ? LINES[OFFER.of].name : "", FREE_NAME = OFFER ? LINES[OFFER.free].name.toLowerCase() : "";
  const lowest = test => { const ps = IDS.filter(test).map(id => P[id].price); return ps.length ? Math.min(...ps) : 0; };
  const BUY_PRICE = lowest(isBuy), FREE_PRICE = lowest(isFree);
  // "Buy 2 UNRESTRICTED, get 1 classic free"
  const DEAL = OFFER ? `Buy ${OFFER.buy} ${BUY_NAME}, get ${OFFER.get} ${FREE_NAME} free` : "";
  // what a set of bag lines costs. While the sale is live, every OFFER.buy pairs of the "of" line make OFFER.get pairs of the
  // "free" line free: the lowest-priced first, then the earliest in the bag. free[i] says how many of line i are free;
  // open is how many free pairs are earned but not in the bag yet
  function priceOf(list) {
    const regular = list.reduce((a, l) => a + P[l.id].price * l.qty, 0);
    const free = list.map(() => 0);
    const nBuy = list.reduce((a, l) => a + (isBuy(l.id) ? l.qty : 0), 0);
    const units = [];
    list.forEach((l, i) => { if (isFree(l.id)) for (let q = 0; q < l.qty; q++) units.push({ i, p: P[l.id].price }); });
    const out = { regular, total: regular, off: 0, free, earned: 0, open: 0, nBuy, nFree: units.length };
    if (!OFFER || !saleLive()) return out;
    const earned = Math.floor(nBuy / OFFER.buy) * OFFER.get;
    const got = units.sort((a, b) => a.p - b.p || a.i - b.i).slice(0, earned);
    got.forEach(u => { free[u.i]++; });
    out.off = got.reduce((a, u) => a + u.p, 0);
    return Object.assign(out, { total: regular - out.off, earned, open: earned - got.length });
  }
  // previewing locally (?sale=…): links to the other pages keep the preview
  const preview = offLive ? ["sale"].map(k => [k, new URLSearchParams(location.search).get(k)]).filter(([, v]) => v).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&") : "";
  if (preview) $$("a[href]").forEach(a => {
    const h = a.getAttribute("href");
    if (/^(https?:|mailto:|tel:|#)/.test(h) || a.target === "_blank") return;
    const [path, hash] = h.split("#"), [p, q] = path.split("?");
    a.setAttribute("href", `${p || "./"}?${q ? q + "&" : ""}${preview}${hash ? "#" + hash : ""}`);
  });
  const priceHTML = id => priced(id) ? money(P[id].price) : `<span class="tbc">New drop</span>`;
  // dates in Sri Lanka time: "31 December", "31 Dec", or with any other parts
  const fmt = (t, o) => new Date(t).toLocaleDateString("en-GB", { timeZone: "Asia/Colombo", ...o });
  const day = t => fmt(t, { day: "numeric", month: "long" }), dayShort = t => fmt(t, { day: "numeric", month: "short" });

  const hdr = $("#hdr"), menu = $("#menu"), menuBtn = $("#menuBtn"), pill = $("#pill");
  const cartEl = $("#cart"), scrim = $("#scrim"), pmEl = $("#pm");
  const live = $("#live");
  const announce = msg => { if (!live) return; live.textContent = ""; setTimeout(() => { live.textContent = msg; }, 60); };
  const on = (sel, ev, fn) => { const el = typeof sel === "string" ? $(sel) : sel; if (el) el.addEventListener(ev, fn); return el; };

  /* ===== state ===== */
  let cart = load("fdn_cart", []).filter(l => P[l.id] && priced(l.id) && sizesOf(l.id)[l.size] && l.qty > 0);
  // sizes that sold out since the bag was saved come out of it (or down to what's left), and the visitor is told once the page is up
  const changed = [];
  cart.forEach(l => { const s = stockOf(l.id, l.size); if (l.qty > s) { changed.push({ id: l.id, txt: `${P[l.id].name} ${l.size}${s ? `: only ${s} left` : " sold out"}` }); l.qty = s; } });
  cart = cart.filter(l => l.qty > 0);
  if (changed.length) {
    save("fdn_cart", cart);
    addEventListener("fdn:intro", () => setTimeout(() => {
      flashPill("Bag updated", changed.length === 1 ? changed[0].txt : `${changed.length} sizes sold out or ran low`, P[changed[0].id].images[0]);
      announce(`Your bag was updated: ${changed.map(c => c.txt).join(", ")}.`);
    }, 1200), { once: true });
  }
  let orderNo = load("fdn_order", null);
  let pastHero = false, pmOpen = false, view = "bag", lastFocus = null;
  const details = load("fdn_details", {});

  // where the visitor came from: an ad link's utm_source / utm_campaign (or a Facebook or Instagram link), kept for 7 days and
  // written at the end of the WhatsApp order, so orders from ads can be counted in the chat
  const REF = (() => {
    const clean = v => String(v || "").replace(/[^A-Za-z0-9_ .-]/g, "").trim().slice(0, 40);
    const q = new URLSearchParams(location.search);
    const v = [clean(q.get("utm_source")), clean(q.get("utm_campaign"))].filter(Boolean).join(" · ") || (q.has("fbclid") ? "facebook · instagram" : "");
    if (v) { save("fdn_ref", { v, at: Date.now() }); return v; }
    const r = load("fdn_ref", null);
    return r && typeof r.v === "string" && Date.now() - r.at < 7 * 864e5 ? r.v.split(" · ").map(clean).filter(Boolean).join(" · ") : "";
  })();
  const signOff = () => REF ? `Sent from the FIDENTIAL website (ref: ${REF})` : "Sent from the FIDENTIAL website";
  const newOrderNo = () => {
    const d = new Date(), p = n => String(n).padStart(2, "0");
    return `FDN-${String(d.getFullYear()).slice(2)}${p(d.getMonth() + 1)}${p(d.getDate())}-${Math.floor(1000 + Math.random() * 9000)}`;
  };
  if (!orderNo) { orderNo = newOrderNo(); save("fdn_order", orderNo); }

  const count = () => cart.reduce((a, l) => a + l.qty, 0);
  const total = () => priceOf(cart).total;
  const inCart = (id, size) => cart.filter(l => l.id === id && l.size === size).reduce((a, l) => a + l.qty, 0);
  const left = (id, size) => stockOf(id, size) - inCart(id, size);
  const stockLabel = (id, size) => {
    if (!P[id].stock) return "";
    const s = stockOf(id, size);
    if (s <= 0) return "Sold out";
    if (s === 1) return "Last one";
    if (s <= 5) return "Low stock";
    return "";
  };
  const stockText = (id, s) => !s ? "Choose a size" : left(id, s) <= 0 && priced(id) ? `All size ${s} stock is in your bag` : stockLabel(id, s) ? `Size ${s}: ${stockLabel(id, s).toLowerCase()}` : `Size ${s}: in stock`;
  // the WhatsApp message for a pair that is ordered directly (no price on the site yet)
  const directText = (id, size, qty = 1) => [
    `Hi FIDENTIAL, I'd like to order the ${fullName(id)} (${P[id].code || P[id].colour}), size ${size}${qty > 1 ? ` × ${qty}` : ""}.`,
    "Please confirm the price and delivery.", "", signOff()].join("\n");
  const directHref = (id, size, qty) => `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(directText(id, size, qty))}`;

  /* ===== size pills ===== */
  function renderSizes(el, id, selected, onPick, quick) {
    el.innerHTML = "";
    const chart = sizesOf(id);
    Object.keys(chart).forEach(sz => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "size";
      const lab = stockLabel(id, sz);
      const out = stockOf(id, sz) <= 0;
      const full = priced(id) && !out && left(id, sz) <= 0;
      b.disabled = out || full;
      if (out) b.classList.add("sold");
      const state = out ? "sold out" : full ? "all in your bag" : lab.toLowerCase();
      if (quick) {
        // the name comes from the content, so it includes the visible size and note ("M Low"); the .sr words fill in the rest
        const note = full ? "In bag" : lab && !out ? (lab === "Last one" ? "Last 1" : "Low") : "";
        const verb = priced(id) ? "Add" : "Choose";
        b.innerHTML = `<span class="sr">${verb} ${P[id].name}, size </span>${sz}${note ? `<small> ${note}</small>` : ""}<span class="sr">${out ? ", sold out" : full ? "" : `${note === "Low" ? " stock" : note ? " left" : ""}${priced(id) ? ", to bag" : ""}`}</span>`;
      } else {
        b.setAttribute("role", "radio");
        b.setAttribute("aria-checked", String(selected === sz));
        b.setAttribute("aria-label", `Size ${sz}, waist ${chart[sz].waist} inches${state ? ", " + state : ""}`);
        b.innerHTML = `${sz}<small>${full ? "In bag" : chart[sz].waist + '"'}</small>`;
      }
      b.addEventListener("click", () => onPick(sz, b));
      el.appendChild(b);
    });
  }
  // arrow keys move between the size radios, as in a native radio group
  document.addEventListener("keydown", e => {
    const b = e.target.closest && e.target.closest('.sizes [role="radio"], [data-radios] [role="radio"]');
    if (!b || !/^Arrow(Left|Right|Up|Down)$/.test(e.key)) return;
    const all = $$('[role="radio"]:not(:disabled)', b.parentNode), i = all.indexOf(b);
    if (i < 0) return;
    e.preventDefault();
    const n = all[(i + (/Right|Down/.test(e.key) ? 1 : -1) + all.length) % all.length];
    n.focus(); n.click();
  });

  /* ===== product cards: [data-cards="all|unrestricted|classic|sale"] ===== */
  const SPECS = {
    unrestricted: [["Fabric", "Premium Scuba"], ["Waist", "Stretch elastic"], ["Fit", "Drawstring cord"], ["Sizes", "S · M · L"]],
    classic: [["Fabric", "Premium Scuba"], ["Waist", "Elastic waistband"], ["Fit", "Adjustable drawstring"], ["Sizes", "S · M · L"]]
  };
  const pick = kind => IDS.filter(id => kind === "all" || P[id].line === kind);
  // on phones two cards share a row, and with an odd number the first one spans it (site.css), so its photo is twice as wide
  function renderCards(host) {
    const ids = pick(host.dataset.cards);
    ids.forEach((id, n) => {
      const sizes = n === 0 && ids.length % 2 ? "(min-width: 1024px) 30vw, (min-width: 641px) 46vw, 92vw" : "(min-width: 1024px) 30vw, 46vw";
      const p = P[id], pr = priced(id);
      const art = document.createElement("article");
      art.className = "card" + (pr ? "" : " is-direct");
      if (host.dataset.anchors !== "off") art.id = id;
      art.dataset.id = id;
      art.dataset.line = p.line;
      art.setAttribute("data-reveal", "");
      art.innerHTML = `
        <button class="card-media" type="button" aria-label="View ${esc(p.name)} details" data-cursor="View">
          <img class="cm-a" ${imgAttrs(p.images[0], sizes)} alt="FIDENTIAL ${esc(fullName(id))}" width="1000" height="1250" loading="lazy" decoding="async">
          <img class="cm-b" ${imgAttrs(p.images[1] || p.images[0], sizes)} alt="" width="1000" height="1250" loading="lazy" decoding="async">
        </button>
        <span class="card-tag">${p.code ? `<span class="card-code">${p.code}</span>` : `${p.idx} · ${p.colour}`}${p.badge ? `<b>${esc(p.badge)}</b>` : ""}</span>
        ${covered(id) ? `<span class="card-sale" data-when="teaser live"><i class="sale-dot"></i><span data-deal="${isBuy(id) ? "card-buy" : "card-free"}"></span></span>` : ""}
        <div class="card-body">
          <p class="card-line">${p.line === "unrestricted" ? `${DROP.name}<span class="cl-x"> · ${DROP.product}</span>` : "Classic<span class=\"cl-x\"> range</span>"}</p>
          <div class="card-top"><h3 class="card-name">${p.name}</h3><p class="card-price" data-price="${id}">${priceHTML(id)}</p></div>
          ${rateLink(id)}
          <p class="card-desc">${p.short}</p>
          <div class="card-quick"><span class="ql">${pr ? "Quick add" : "Pick a size"}</span><div class="sizes sizes-quick"></div><button class="link-btn" type="button" data-open="${id}">Details</button></div>
        </div>`;
      host.appendChild(art);
      const media = $(".card-media", art), quick = $(".sizes-quick", art);
      art._renderQuick = () => renderSizes(quick, id, null, sz => pr ? addToCart(id, sz, 1, media) : openProduct(id, 0, sz), true);
      art._renderQuick();
      media.addEventListener("click", () => openProduct(id, 0));
    });
  }
  $$("[data-cards]").forEach(renderCards);
  const refreshQuick = () => $$(".card").forEach(c => c._renderQuick && c._renderQuick());

  /* ===== the range on the home page: one compact tile per pair, each opens the product window ===== */
  $$("[data-rail]").forEach(host => {
    host.innerHTML = IDS.map(id => {
      const p = P[id];
      return `<li><a class="tile" href="${url("shop", "#" + id)}" data-open="${id}" data-cursor="View">
        <span class="tile-media"><img src="${small(p.images[0])}" alt="FIDENTIAL ${esc(fullName(id))}" width="600" height="750" loading="lazy" decoding="async">${p.badge ? `<b class="tile-badge">${esc(p.badge)}</b>` : ""}${covered(id) ? `<b class="tile-badge sale" data-when="live"><i class="sale-dot"></i>${isBuy(id) ? `Buy ${OFFER.buy} · Get ${OFFER.get}` : `Free with ${OFFER.buy} UR`}</b>` : ""}</span>
        <span class="tile-body"><span class="tile-line">${p.line === "unrestricted" ? DROP.name : "Classic"}</span><span class="tile-name">${p.name}</span><span class="tile-price" data-price="${id}">${priceHTML(id)}</span></span>
      </a></li>`;
    }).join("");
  });

  /* ===== cart drawer: bag → details → sent ===== */
  const linesEl = $("#lines"), waBtn = $("#waBtn");
  const fields = { name: $("#fName"), phone: $("#fPhone"), addr: $("#fAddr"), city: $("#fCity"), note: $("#fNote") };
  function checkPhone() {
    const v = fields.phone.value.replace(/\D/g, "");
    const bad = v.length > 0 && v.length < 9;
    fields.phone.setAttribute("aria-invalid", String(bad));
    $("#phoneHint").hidden = !bad;
  }
  if (cartEl) {
    Object.entries(fields).forEach(([k, el]) => {
      if (details[k]) el.value = details[k];
      el.addEventListener("input", () => {
        details[k] = el.value; save("fdn_details", details);
        if (k === "phone" && el.getAttribute("aria-invalid") === "true") checkPhone();
        updateWa();
      });
    });
    fields.phone.addEventListener("blur", checkPhone);
  }

  function buildMessage(sample) {
    const list = sample || cart;
    const pr = priceOf(list);
    const items = list.reduce((a, l) => a + l.qty, 0);
    // each line says what it costs; a pair the sale makes free says FREE (or "+ 1 free" when only some of the line is)
    const lines = list.map((l, i) => {
      const p = P[l.id], fr = pr.free[i], paid = p.price * (l.qty - fr);
      return `${i + 1}. ${p.line === "unrestricted" ? DROP.name + " " : ""}${p.name} (${p.code || p.colour}) — Size ${l.size} × ${l.qty} — ${fr === l.qty ? "FREE" : fr ? `${money(paid)} + ${fr} FREE` : money(paid)}`;
    });
    const out = [
      "*NEW ORDER — FIDENTIAL*",
      `Order no: ${sample ? "FDN-261028-4821" : orderNo}`,
      "",
      ...lines,
      "",
      `Items: ${items}`,
      ...(pr.off ? [`Subtotal: ${money(pr.regular)}`, `${SALE_TITLE} (${DEAL}): −${money(pr.off)}`] : []),
      ...(pr.open ? [`Free ${FREE_NAME} pair${pr.open === 1 ? "" : "s"} still to choose: ${pr.open} (please help me pick)`] : []),
      `*Total: ${money(pr.total)}*`,
      "(Delivery charges to be confirmed)"
    ];
    if (!sample) {
      const d = details, det = [];
      if (d.name && d.name.trim()) det.push(`Name: ${d.name.trim()}`);
      if (d.phone && d.phone.trim()) det.push(`Phone: ${d.phone.trim()}`);
      if (d.addr && d.addr.trim()) det.push(`Address: ${d.addr.trim().replace(/\s*\n\s*/g, ", ")}`);
      if (d.city && d.city.trim()) det.push(`City: ${d.city.trim()}`);
      if (d.note && d.note.trim()) det.push(`Note: ${d.note.trim()}`);
      out.push("", ...(det.length ? det : ["I'll share my delivery details here."]));
    } else {
      out.push("", "Name: Kavindu Perera", "City: Maharagama");
    }
    out.push("", sample ? "Sent from the FIDENTIAL website" : signOff());
    return out.join("\n");
  }
  function updateWa() {
    if (!waBtn) return;
    const href = `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(buildMessage())}`;
    waBtn.setAttribute("aria-disabled", String(!cart.length));
    waBtn.href = href;
    $("#sentWa").href = href;
  }

  const VIEWS = ["bag", "details", "sent"];
  const TITLES = { bag: "Your bag", details: "Details", sent: "Order ready" };
  function setView(v, focus) {
    if (!cartEl) return;
    if (v !== "bag" && !cart.length) v = "bag";
    view = v;
    const i = VIEWS.indexOf(v);
    $$(".dr-view", cartEl).forEach((el, k) => {
      el.classList.toggle("is-on", k === i);
      el.classList.toggle("is-past", k < i);
      el.inert = k !== i;
      el.setAttribute("aria-hidden", String(k !== i));
    });
    $$(".dr-steps li", cartEl).forEach((li, k) => {
      li.classList.toggle("done", k < i);
      li.classList.toggle("on", k === i);
      if (k === i) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
    });
    $("#drBack").hidden = i === 0;
    $("#drTitle").textContent = TITLES[v];
    $("#drCount").hidden = i !== 0;
    if (v === "sent") $("#sentNo").textContent = orderNo;
    const body = $(`.dr-view[data-view="${v}"] .dr-body`, cartEl);
    if (body) body.scrollTop = 0;
    if (focus) setTimeout(() => { const f = $(`.dr-view[data-view="${v}"] [data-focus]`, cartEl) || $("#cartClose"); f.focus({ preventScroll: true }); }, 120);
  }

  function renderCart() {
    const n = count(), pr = priceOf(cart), sum = pr.total;
    $("#cartCount").textContent = n;
    $("#cartItems").textContent = n === 1 ? " item" : " items";
    if (!cartEl) return;
    const fk = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.k : null;
    $("#drCount").textContent = n ? plural(n) : "";
    $("#orderNo").textContent = orderNo;
    $$("[data-total]").forEach(el => { el.innerHTML = sum < pr.regular ? `<s class="was">${money(pr.regular)}</s> ${money(sum)}` : money(sum); });
    const got = pr.earned - pr.open;
    $$("[data-disc]").forEach(el => { el.hidden = !pr.off; $("span", el).textContent = `${SALE_TITLE} · ${got} ${FREE_NAME} free`; $("b", el).textContent = "−" + money(pr.off); });
    paintOffer(n, pr);
    $("#cartEmpty").hidden = n > 0;
    $("#bagFoot").hidden = n === 0;
    linesEl.innerHTML = "";
    cart.forEach((l, i) => {
      const p = P[l.id], fr = pr.free[i], paid = p.price * (l.qty - fr);
      const k = `${l.id}|${l.size}`;
      const li = document.createElement("li");
      li.className = "line" + (fr ? " is-free" : "");
      li.innerHTML = `
        <img src="${small(p.images[0])}" alt="" width="72" height="90">
        <div>
          <div class="line-top"><h3>${p.name}</h3><p class="lp">${fr ? `<s class="was">${money(p.price * l.qty)}</s> ${fr === l.qty ? "<b class=\"free\">Free</b>" : money(paid)}` : money(paid)}</p></div>
          <p class="meta">${p.colour} · Size ${l.size}${l.qty > 1 ? ` · ${money(p.price)} each` : ""}</p>
          ${fr ? `<p class="line-deal"><i class="sale-dot ok"></i>${fr === l.qty ? (l.qty > 1 ? "All free" : "Free") : `${fr} of ${l.qty} free`} · ${SALE_TITLE}</p>` : ""}
          <div class="line-ctl">
            <div class="qty"><button type="button" data-k="${k}|-" aria-label="Decrease ${p.name} size ${l.size}">−</button><output>${l.qty}</output><button type="button" data-k="${k}|+" aria-label="Increase ${p.name} size ${l.size}">+</button></div>
            <button class="rm" type="button" data-k="${k}|x" aria-label="Remove ${p.name} size ${l.size}">Remove</button>
          </div>
        </div>`;
      const [minus, plus] = $$(".qty button", li);
      plus.disabled = left(l.id, l.size) <= 0;
      minus.addEventListener("click", () => { if (l.qty > 1) { l.qty--; commit(); } else removeLine(l, li); });
      plus.addEventListener("click", () => { if (left(l.id, l.size) > 0) { l.qty++; commit(); } });
      $(".rm", li).addEventListener("click", () => removeLine(l, li));
      linesEl.appendChild(li);
    });
    $("#sumLines").innerHTML = cart.map((l, i) => { const fr = pr.free[i], paid = P[l.id].price * (l.qty - fr); return `<li><span>${P[l.id].name} · ${l.size} × ${l.qty}</span><span>${fr === l.qty ? "Free" : fr ? `${money(paid)} + ${fr} free` : money(paid)}</span></li>`; }).join("");
    if (fk) { const el = linesEl.querySelector(`[data-k="${fk}"]`); if (el && !el.disabled) el.focus({ preventScroll: true }); }
    pillSummary();
    pillState();
    updateWa();
    if (!n && view !== "bag") setView("bag");
  }
  // the offer in the bag. Before the sale a line says it's coming; while it's live the free pairs say "Free" and the sale row
  // shows what comes off, and under the lines a slot offers the next step: the free pair to pick when one is earned, or the
  // pairs still to add to earn one
  const slotEl = $("#bagSlot");
  const dealLower = DEAL ? DEAL[0].toLowerCase() + DEAL.slice(1) : "";
  function paintOffer(n, pr) {
    const el = $("#bagDeal"), s = k => k === 1 ? "" : "s", got = pr.earned - pr.open;
    if (el) {
      const soon = salePhase === "teaser" && cart.some(l => covered(l.id));
      el.hidden = !soon;
      if (soon) el.innerHTML = `<i class="sale-dot"></i><span>${SALE_TITLE} from ${dayShort(SALE_START)}: ${dealLower}. It comes off by itself.</span>`;
    }
    if (!slotEl) return;
    const pending = pr.nFree - got;
    const mode = !saleLive() || !OFFER || !n ? "" : pr.open > 0 ? "free" : pr.nBuy % OFFER.buy || pending > 0 ? "buy" : "";
    slotEl.hidden = !mode;
    slotEl.dataset.mode = mode;
    if (!mode) { slotEl.innerHTML = ""; return; }
    const need = OFFER.buy - pr.nBuy % OFFER.buy;
    const rows = IDS.filter(mode === "free" ? isFree : isBuy).map(id => {
      const p = P[id], szs = Object.keys(sizesOf(id)).filter(sz => left(id, sz) > 0);
      if (!szs.length) return "";
      return `<li class="slot-row"><img src="${small(p.images[0])}" alt="" width="44" height="55" loading="lazy" decoding="async">
        <span class="slot-name"><b>${p.name}</b><small>${mode === "free" ? `<s>${money(p.price)}</s> Free` : money(p.price)}</small></span>
        <span class="slot-sizes">${szs.map(sz => `<button type="button" class="slot-sz" data-slot="${id}|${sz}" aria-label="Add ${esc(p.name)}, size ${sz}${mode === "free" ? ", free" : ""}">${sz}</button>`).join("")}</span></li>`;
    }).join("");
    const head = mode === "free"
      ? `<b>Pick your free ${FREE_NAME} pair${s(pr.open)}</b><span>${pr.open > 1 ? `${pr.open} pairs earned` : "Earned"} with your ${BUY_NAME} pairs. Tap a size and it goes in free.</span>`
      : `<b>Add ${need}${pr.nBuy % OFFER.buy ? " more" : ""} ${BUY_NAME} and ${pending > 0 ? `${pending === 1 ? "the" : "a"} ${FREE_NAME} pair in your bag comes free` : `a ${FREE_NAME} pair comes free`}</b><span>${DEAL}, until ${day(SALE_END - 1)}.</span>`;
    slotEl.innerHTML = `<p class="slot-head"><i class="sale-dot${mode === "free" ? " ok" : ""}"></i><span>${head}</span></p>${rows ? `<ul class="slot-rows">${rows}</ul>` : `<p class="slot-none">Sold out in every size right now. Send the order and we'll sort your free pair on WhatsApp.</p>`}`;
  }
  on(slotEl, "click", e => {
    const b = e.target.closest("[data-slot]");
    if (!b) return;
    const [id, sz] = b.dataset.slot.split("|"), free = priceOf(cart).open > 0 && isFree(id);
    if (!addToCart(id, sz, 1, null)) return;
    if (free) announce(`Free ${FREE_NAME} pair added: ${P[id].name}, size ${sz}.`);
    const f = $(`[data-k="${id}|${sz}|x"]`, linesEl);
    if (f) f.focus({ preventScroll: true });
  });
  // once an order has gone to WhatsApp, changing the bag starts a new order number, so two orders never share one
  function freshOrderNo() { const last = load("fdn_last_order", null); if (last && last.no === orderNo) { orderNo = newOrderNo(); save("fdn_order", orderNo); } }
  function commit() { freshOrderNo(); save("fdn_cart", cart); renderCart(); refreshQuick(); if (pm.id) renderPmSizes(); dispatchEvent(new Event("fdn:cart")); }
  function removeLine(l, li) {
    const done = () => { const i = cart.indexOf(l); if (i > -1) cart.splice(i, 1); commit(); if (!cart.length) $("#emptyShop").focus({ preventScroll: true }); };
    if (reduce || !li.animate) return done();
    li.style.overflow = "hidden";
    li.animate([{ height: li.offsetHeight + "px", opacity: 1 }, { height: "0px", opacity: 0, paddingTop: "0px", paddingBottom: "0px" }], { duration: 320, easing: "cubic-bezier(.65,0,.35,1)", fill: "forwards" }).onfinish = done;
  }
  // to the shop: the cards on this page if it has them, else the shop page
  function goShop(kind) {
    const host = $(`[data-cards="${kind}"]`) || $("[data-cards]");
    if (host) goTo("#" + (host.closest("section[id]") || host).id);
    else location.href = url("shop");
  }

  // Meta Pixel: one guarded call per event. Tracking must never stop the shop from working, so if the
  // pixel is blocked or not loaded this does nothing. Values are in LKR at the price the customer sees.
  function px(ev, data) {
    try { if (window.fbq) window.fbq("track", ev, Object.assign({ currency: "LKR", content_type: "product" }, data)); } catch (e) {}
  }
  function pxLead(ev, name) { try { if (window.fbq) window.fbq("track", ev, name ? { content_name: name } : {}); } catch (e) {} }
  on("#waChat", "click", () => pxLead("Contact", "WhatsApp chat"));
  // an order sent straight to WhatsApp (a pair with no price on the site yet)
  function directOrder(id, size, qty) {
    pxLead("Contact", `${DROP.name} order: ${P[id].name} ${size}`);
    save("fdn_last_direct", { id, size, at: Date.now() });
    return directHref(id, size, qty);
  }

  function addToCart(id, size, qty, srcEl) {
    if (!priced(id)) { openProduct(id, 0, size); return false; }
    const avail = left(id, size);
    if (avail <= 0) { flashPill("Not available", `No more ${P[id].name} in size ${size} right now`, P[id].images[0]); return false; }
    const n = Math.min(qty, avail);
    const ex = cart.find(l => l.id === id && l.size === size);
    if (ex) ex.qty += n; else cart.push({ id, size, qty: n });
    commit();
    px("AddToCart", { content_ids: [id], content_name: P[id].name, contents: [{ id, quantity: n }], value: P[id].price * n });
    fly(srcEl, small(P[id].images[0]));
    flashPill("Added to bag", `${P[id].name} · Size ${size}${n > 1 ? ` × ${n}` : ""}${n < qty ? ` (only ${n} left)` : ""}`, small(P[id].images[0]));
    announce(`Added ${P[id].name}, size ${size}, to your bag.`);
    return true;
  }

  /* champagne sparkles: a short burst when a pair lands in the bag (while the sale is on, never with reduced motion) */
  function sparkle(el, n, spread) {
    if (reduce || !el || !document.documentElement.classList.contains("sale-on")) return;
    const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    for (let i = 0; i < n; i++) {
      const s = document.createElement("i"), a = Math.random() * 6.283, d = spread * (.45 + Math.random() * .7), z = 5 + Math.random() * 7;
      s.className = "spark" + (i % 4 === 3 ? " dim" : "");
      s.style.cssText = `left:${x - z / 2}px;top:${y - z / 2}px;width:${z}px;height:${z}px`;
      document.body.appendChild(s);
      const dx = Math.cos(a) * d, dy = Math.sin(a) * d, rot = (Math.random() - .5) * 220;
      s.animate([{ transform: "translate(0,0) scale(.2)", opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(1) rotate(${rot}deg)`, opacity: 1, offset: .55 }, { transform: `translate(${dx * 1.12}px,${dy * 1.12 + 22}px) scale(.5) rotate(${rot * 1.4}deg)`, opacity: 0 }],
        { duration: 750 + Math.random() * 400, easing: "cubic-bezier(.2,.75,.1,1)" }).onfinish = () => s.remove();
    }
  }

  function fly(srcEl, img) {
    const btn = $("#cartBtn");
    const bump = () => { btn.classList.remove("bump"); void btn.offsetWidth; btn.classList.add("bump"); sparkle(btn, 12, 54); };
    if (!srcEl || reduce) return bump();
    const hidden = hdr.classList.contains("hide");
    hdr.classList.remove("hide");
    const a = srcEl.getBoundingClientRect(), b = btn.getBoundingClientRect();
    const d = document.createElement("div");
    d.className = "fly";
    d.style.backgroundImage = `url(${img})`;
    document.body.appendChild(d);
    const sx = a.left + a.width / 2 - 26, sy = a.top + a.height / 2 - 26, ex = b.left + b.width / 2 - 26, ey = b.top + (hidden ? hdr.offsetHeight : 0) + b.height / 2 - 26;
    const anim = d.animate([
      { transform: `translate(${sx}px,${sy}px) scale(.4)`, opacity: 0 },
      { transform: `translate(${sx}px,${sy - 40}px) scale(1.1)`, opacity: 1, offset: .2 },
      { transform: `translate(${(sx + ex) / 2}px,${Math.min(sy, ey) - 100}px) scale(.85)`, opacity: 1, offset: .6 },
      { transform: `translate(${ex}px,${ey}px) scale(.25)`, opacity: .4 }
    ], { duration: 850, easing: "cubic-bezier(.5,0,.3,1)" });
    anim.onfinish = () => { d.remove(); bump(); };
  }

  /* ===== floating pill: the bag total once the first screen is behind you; it also confirms each add ===== */
  const pillMain = $("#pillMain"), pillSub = $("#pillSub"), pillImg = $("#pillImg"), pillGo = pill && $(".pill-go span", pill);
  let pillFlashing = false, pillT = 0, pillSwap = 0;
  function pillSummary() {
    if (pillFlashing || !pill) return;
    pillMain.textContent = plural(count());
    pillSub.textContent = money(total());
    const last = cart[cart.length - 1];
    if (last) pillImg.src = small(P[last.id].images[0]);
  }
  // on the first screen the pill drops in under the bag button, so it never covers the hero's buttons
  function pillState() {
    if (!pill) return;
    const blocked = (cartEl && cartEl.classList.contains("open")) || pmOpen || !menu.hidden;
    const top = !pastHero;
    if (pill.classList.contains("top") !== top) {
      if (pill.classList.contains("show")) { pill.classList.remove("show"); clearTimeout(pillSwap); pillSwap = setTimeout(pillState, 620); return; }   // swap ends once the pill is hidden, so the jump doesn't count as a layout shift
      pill.style.transition = "none"; pill.classList.toggle("top", top); void pill.offsetWidth; pill.style.transition = "";
    }
    pill.classList.toggle("show", !blocked && (pillFlashing || (count() > 0 && pastHero)));
    // a message can show with nothing in the bag (a size sold out): then the pill leads to the shop, not an empty bag
    const go = count() ? "Checkout" : "Shop";
    if (pillGo.textContent !== go) pillGo.textContent = go;
  }
  function flashPill(main, sub, img) {
    if (!pill) return;
    pillFlashing = true;
    pillMain.textContent = main; pillSub.textContent = sub;
    if (img) pillImg.src = img;
    pill.classList.toggle("flash", main === "Added to bag");
    pillState();
    clearTimeout(pillT);
    pillT = setTimeout(endFlash, 2600);
  }
  function endFlash() { if (!pill) return; clearTimeout(pillT); pillFlashing = false; pill.classList.remove("flash"); pillSummary(); pillState(); }

  /* ===== overlays: lock, focus ===== */
  function syncLock() {
    const locked = (cartEl && cartEl.classList.contains("open")) || pmOpen || !menu.hidden;
    if (window.__lenis) locked ? window.__lenis.stop() : window.__lenis.start();
    document.documentElement.classList.toggle("locked", locked);
    const c = $("#cursor"); if (c) c.classList.remove("on");
  }
  function trap(e, root) {
    const f = $$('a[href],button:not([disabled]),input,textarea,[tabindex]:not([tabindex="-1"])', root).filter(el => !el.closest("[inert]") && el.getClientRects().length);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || !root.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (document.activeElement === last || !root.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
  }

  function openCart(v = "bag") {
    if (!cartEl) return;
    if (!pmOpen && !cartEl.classList.contains("open")) lastFocus = document.activeElement;
    closeProduct(true);
    endFlash();
    setView(v);
    scrim.hidden = false; requestAnimationFrame(() => scrim.classList.add("show"));
    cartEl.inert = false; cartEl.classList.add("open");
    syncLock(); pillState();
    setTimeout(() => (v === "bag" ? $("#cartClose") : $(`.dr-view[data-view="${view}"] [data-focus]`, cartEl) || $("#cartClose")).focus({ preventScroll: true }), 80);
  }
  function closeCart(silent) {
    if (!cartEl || !cartEl.classList.contains("open")) return;
    cartEl.classList.remove("open"); cartEl.inert = true;
    scrim.classList.remove("show"); setTimeout(() => { if (!scrim.classList.contains("show")) scrim.hidden = true; }, 400);
    if (!silent) { syncLock(); pillState(); if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); }
  }
  if (cartEl) {
    $("#cartBtn").addEventListener("click", e => { e.preventDefault(); openCart(); });
    pill.addEventListener("click", () => { if (count()) openCart(); else { endFlash(); goShop("all"); } });
    $("#cartClose").addEventListener("click", () => closeCart());
    scrim.addEventListener("click", () => closeCart());
    $("#emptyShop").addEventListener("click", () => { closeCart(); goShop("all"); });
    $("#toDetails").addEventListener("click", () => setView("details", true));
    $("#drBack").addEventListener("click", () => setView(VIEWS[Math.max(0, VIEWS.indexOf(view) - 1)], true));
    $("#editOrder").addEventListener("click", () => setView("bag", true));
    waBtn.addEventListener("click", e => {
      if (!cart.length) { e.preventDefault(); return; }
      updateWa();
      px("InitiateCheckout", { content_ids: cart.map(l => l.id), contents: cart.map(l => ({ id: l.id, quantity: l.qty })), num_items: cart.reduce((a, l) => a + l.qty, 0), value: priceOf(cart).total });
      save("fdn_last_order", { no: orderNo, at: Date.now(), items: cart.map(l => ({ id: l.id, size: l.size })) });
      setTimeout(() => setView("sent", true), 350);
    });
    $("#copyOrder").addEventListener("click", async e => {
      const btn = e.currentTarget;
      try { await navigator.clipboard.writeText(buildMessage()); btn.textContent = "Copied"; }
      catch (err) { btn.textContent = "Copy failed. Use the WhatsApp button"; }
      setTimeout(() => { btn.textContent = "Copy order text"; }, 2200);
    });
    $("#newOrder").addEventListener("click", () => {
      cart = []; orderNo = newOrderNo(); save("fdn_order", orderNo);
      commit(); setView("bag");
      announce("Started a new order. Your bag is empty.");
      $("#emptyShop").focus({ preventScroll: true });
    });
  }

  /* ===== product window ===== */
  const pmTrack = $("#pmTrack"), pmThumbs = $("#pmThumbs");
  const pm = { id: null, size: null, qty: 1 };
  function renderPmSizes() {
    if (!pm.id) return;
    renderSizes($("#pmSizes"), pm.id, pm.size, sz => { pm.size = sz; pm.qty = 1; renderPmSizes(); }, false);
    const s = pm.size, pr = priced(pm.id);
    $("#pmStock").textContent = s ? stockText(pm.id, s) : "";
    $("#pmQty").textContent = pm.qty;
    const max = s ? (pr ? left(pm.id, s) : 9) : 1;
    $("#pmPlus").disabled = !s || pm.qty >= max;
    $("#pmMinus").disabled = pm.qty <= 1;
    const wa = $("#pmWa");
    wa.href = s ? directHref(pm.id, s, pm.qty) : `https://wa.me/${STORE.whatsapp}`;
    wa.setAttribute("aria-disabled", String(!s));
  }
  const markThumb = i => $$("button", pmThumbs).forEach((b, k) => { b.classList.toggle("on", k === i); b.setAttribute("aria-current", String(k === i)); });
  const pmGo = (i, smooth) => { pmTrack.scrollTo({ left: i * pmTrack.clientWidth, behavior: smooth && !reduce ? "smooth" : "auto" }); markThumb(i); };
  on(pmTrack, "scroll", () => markThumb(Math.round(pmTrack.scrollLeft / Math.max(1, pmTrack.clientWidth))));
  function guideHTML(id) {
    const z = sizesOf(id);
    return `<table class="chart"><caption class="sr">${lineOf(id).name} size chart</caption><thead><tr><th scope="col">Size</th><th scope="col">Waist (in)</th><th scope="col">Length (in)</th></tr></thead><tbody>${Object.entries(z).map(([s, v]) => `<tr><td>${s}</td><td>${v.waist}</td><td>${v.length}</td></tr>`).join("")}</tbody></table>`;
  }
  // the product window's sale line, for this pair's side of the offer (buy one, or the free one)
  function pmDeal(id) {
    const el = $("#pm [data-deal='pm-line']");
    if (!el) return;
    el.classList.toggle("off", !covered(id));
    if (covered(id)) el.innerHTML = `<i class="sale-dot"></i><span>${SALE_TITLE}${salePhase === "teaser" ? ` from ${dayShort(SALE_START)}` : ""} · <b>${isBuy(id) ? DEAL : `Free with ${OFFER.buy} ${BUY_NAME}`}</b></span>`;
  }
  function openProduct(id, imgIdx = 0, size = null) {
    if (!P[id] || !pmEl) return;
    if (cartEl && cartEl.classList.contains("open")) closeCart(true); else if (!pmOpen) lastFocus = document.activeElement;
    const p = P[id], pr = priced(id);
    px("ViewContent", Object.assign({ content_ids: [id], content_name: p.name }, pr ? { value: P[id].price } : {}));
    Object.assign(pm, { id, size: size && stockOf(id, size) > 0 ? size : null, qty: 1 });
    pmEl.classList.toggle("is-direct", !pr);
    $("#pmIdx").textContent = p.line === "unrestricted" ? `${DROP.name} · ${p.code}` : `${p.idx} · ${p.colour}`;
    $("#pmName").textContent = p.name;
    $("#pmPrice").innerHTML = pr ? priceHTML(id) : `<span class="tbc">New drop · ${DROP.product}</span>`;
    $("#pmDirect").hidden = pr;
    pmDeal(id);
    const rate = $("#pmRate"); rate.innerHTML = rateLink(id); rate.hidden = !rate.innerHTML;
    $("#pmDesc").textContent = p.desc;
    pmTrack.innerHTML = p.images.map((src, i) => `<img ${imgAttrs(src, "(min-width: 900px) 50vw, 100vw")} alt="${esc(fullName(id))}, photo ${i + 1}" width="1000" height="1250" draggable="false" decoding="async"${i ? ' loading="lazy"' : ""}>`).join("");
    pmThumbs.innerHTML = p.images.map((src, i) => `<button type="button" aria-label="Show photo ${i + 1}"><img src="${small(src)}" alt="" width="60" height="75" loading="lazy"></button>`).join("");
    $$("button", pmThumbs).forEach((b, i) => b.addEventListener("click", () => pmGo(i, true)));
    $("#pmGuide").innerHTML = guideHTML(id);
    $("#pmGuide").hidden = true; $("#pmGuideBtn").setAttribute("aria-expanded", "false");
    $(".tagspecs", pmEl).innerHTML = SPECS[p.line === "unrestricted" ? "unrestricted" : "classic"].map(([k, v]) => `<li><span>${k}</span><b>${v}</b></li>`).join("");
    $("#pmAdd").textContent = "Add to bag";
    renderPmSizes();
    pmEl.hidden = false; pmOpen = true;
    $(".pm-panel", pmEl).scrollTop = 0;
    pmGo(imgIdx, false);
    requestAnimationFrame(() => pmEl.classList.add("show"));
    syncLock(); pillState();
    setTimeout(() => $(".pm-x").focus({ preventScroll: true }), 60);
  }
  function closeProduct(silent) {
    if (!pmOpen) return;
    pmOpen = false; pm.id = null;
    pmEl.classList.remove("show");
    setTimeout(() => { if (!pmOpen) pmEl.hidden = true; }, silent ? 0 : 420);
    if (!silent) { syncLock(); pillState(); if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); }
  }
  function pmNeedSize(btn) {
    if (pm.size) return false;
    $("#pmStock").textContent = "Pick a size first";
    shake(btn);
    return true;
  }
  if (pmEl) {
    $$("[data-close]", pmEl).forEach(b => b.addEventListener("click", () => closeProduct()));
    $("#pmPlus").addEventListener("click", () => { const max = priced(pm.id) ? left(pm.id, pm.size) : 9; if (pm.size && pm.qty < max) { pm.qty++; renderPmSizes(); } });
    $("#pmMinus").addEventListener("click", () => { if (pm.qty > 1) { pm.qty--; renderPmSizes(); } });
    let addT = 0;
    $("#pmAdd").addEventListener("click", e => {
      const btn = e.currentTarget;
      if (pmNeedSize(btn)) return;
      if (addToCart(pm.id, pm.size, pm.qty, pmTrack)) {
        btn.textContent = "Added ✓";
        clearTimeout(addT); addT = setTimeout(() => { btn.textContent = "Add to bag"; }, 1600);
      }
      pm.qty = 1; if (pm.id) renderPmSizes();
    });
    $("#pmBuy").addEventListener("click", e => {
      if (pmNeedSize(e.currentTarget)) return;
      const ok = addToCart(pm.id, pm.size, pm.qty, null);
      if (ok || cart.length) openCart("details");
    });
    $("#pmWa").addEventListener("click", e => {
      if (pmNeedSize(e.currentTarget)) { e.preventDefault(); return; }
      e.currentTarget.href = directOrder(pm.id, pm.size, pm.qty);
    });
    $("#pmGuideBtn").addEventListener("click", e => { const g = $("#pmGuide"); g.hidden = !g.hidden; e.currentTarget.setAttribute("aria-expanded", String(!g.hidden)); });
  }
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-open]");
    if (t && pmEl && P[t.dataset.open]) { e.preventDefault(); openProduct(t.dataset.open); }
  });

  document.addEventListener("keydown", e => {
    if (e.key === "Tab") {
      if (pmOpen) trap(e, pmEl); else if (cartEl && cartEl.classList.contains("open")) trap(e, cartEl);
      return;
    }
    if (e.key !== "Escape") return;
    if (pmOpen) closeProduct(); else if (cartEl && cartEl.classList.contains("open")) closeCart(); else if (!menu.hidden) toggleMenu(false);
  });

  /* ===== menu ===== */
  function toggleMenu(open) {
    menu.hidden = !open; menuBtn.setAttribute("aria-expanded", String(open)); menuBtn.textContent = open ? "Close" : "Menu";
    document.body.classList.toggle("menu-open", open);
    syncLock(); pillState();
  }
  menuBtn.addEventListener("click", () => toggleMenu(menu.hidden));
  $$("a", menu).forEach(a => a.addEventListener("click", () => { if (!menu.hidden && !a.getAttribute("href").startsWith("#")) toggleMenu(false); }));

  /* ===== smooth scroll + anchors ===== */
  function goTo(hash, settle) {
    const el = $(hash); if (!el) return;
    // settle: if something above changed height during the scroll (a late image or font), finish exactly on the section
    const fix = () => { if (Math.abs(el.getBoundingClientRect().top) > 4) window.__lenis.scrollTo(el, { offset: 0, duration: .5 }); };
    if (window.__lenis) window.__lenis.scrollTo(el, { offset: 0, duration: 1.3, onComplete: settle ? fix : undefined });
    else el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
    const h = a.getAttribute("href");
    if (h.length < 2 || a.hasAttribute("data-open") || !$(h)) return;
    e.preventDefault();
    if (!menu.hidden) toggleMenu(false);
    goTo(h);
    if (a.classList.contains("skip")) $(h).focus({ preventScroll: true });
  }));

  /* ===== the gallery: a ring of photos that spins (STORE.gallery) ===== */
  (function ring() {
    const stage = $("#ringStage");
    if (!stage) return;
    const el = $("#ring"), nameEl = $("#ringName"), countEl = $("#ringCount"), ticks = $("#ringTicks"), liveEl = $(".ring-now");
    const order = (STORE.gallery || []).filter(g => g && g.src && P[g.id]);
    if (!order.length) { stage.closest("section").hidden = true; return; }
    // repeat the photos so the ring stays round with only a few of them
    const M = order.length, N = M * Math.max(1, Math.ceil(12 / M)), STEP = 360 / N, DEG = 180 / Math.PI;
    const pad = n => String(n).padStart(2, "0");
    const cards = Array.from({ length: N }, (_, k) => {
      const it = order[k % M], b = document.createElement("button");
      b.type = "button"; b.className = "ring-card"; b.tabIndex = -1; b.setAttribute("aria-hidden", "true");
      b.innerHTML = `<img src="${it.src}" alt="" width="800" height="1000" loading="lazy" decoding="async" draggable="false"><span>${P[it.id].name}</span>`;
      el.appendChild(b);
      return b;
    });
    ticks.innerHTML = order.map((it, j) => `<button type="button" aria-label="Show photo ${j + 1}: ${esc(it.alt || P[it.id].name)}"></button>`).join("");
    const tickBtns = [...ticks.children];

    let R = 600, theta = 0, target = 0, vel = 0, stiff = 48, tiltX = -7, tiltY = 0, hx = 0, hy = 0, push = 0, lift = 30;
    let dragging = false, moved = false, sx = 0, st = 0, lx = 0, lt = 0, pv = 0, hover = false, idleUntil = 0, wheelT = 0;
    let raf = 0, last = 0, active = -1, visible = false, started = false;
    const snap = a => Math.round(a / STEP) * STEP;
    const wrap = d => ((d % 360) + 540) % 360 - 180;
    const drifting = () => !reduce && started && !dragging && !hover && performance.now() > idleUntil && document.activeElement !== stage;
    const touch = (ms = 2600) => { idleUntil = performance.now() + ms; liveEl.setAttribute("aria-live", "polite"); kick(); };

    function layout() {
      const w = el.offsetWidth;
      R = (w / 2 + w * .05) / Math.tan(Math.PI / N);
      lift = w * .09;
      stage.style.perspective = `${Math.round(R * 2.6)}px`;
    }
    function setActive(k) {
      if (k === active) return;
      const was = active < 0 ? null : order[active % M];
      if (active >= 0) { cards[active].classList.remove("on"); cards[active].removeAttribute("data-cursor"); }
      active = k;
      cards[k].classList.add("on"); cards[k].dataset.cursor = "View";
      const it = order[k % M];
      countEl.textContent = `${pad(k % M + 1)} / ${pad(M)}`;
      tickBtns.forEach((t, j) => t.setAttribute("aria-current", String(j === k % M)));
      if (!was || was.id !== it.id) {
        nameEl.innerHTML = `<i>${P[it.id].name}</i>`;
        if (was && !reduce) nameEl.firstChild.animate([{ transform: "translateY(105%)" }, { transform: "none" }], { duration: 650, easing: "cubic-bezier(.16,1,.3,1)" });
      }
    }
    function go(k) { target += wrap(k * STEP - target); touch(); }
    function frame(t) {
      const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
      const e = k => 1 - Math.exp(-dt * k);
      const drift = drifting();
      if (drift) target += 5.5 * dt;
      if (!dragging) { vel += ((target - theta) * stiff - vel * Math.sqrt(stiff) * 1.9) * dt; theta += vel * dt; }
      if (stiff < 48 && Math.abs(target - theta) < 1) stiff = 48;
      // the ring tips as it passes through the viewport and leans toward the pointer
      const r = stage.getBoundingClientRect();
      const p = reduce ? .5 : Math.min(1, Math.max(0, (r.top + r.height / 2) / innerHeight));
      tiltX += (-7 + (p - .5) * 10 - hy * 3 - tiltX) * e(6);
      tiltY += (hx * 5 - tiltY) * e(6);
      push += (Math.min(Math.abs(vel) * .8, 160) - push) * e(8);
      el.style.transform = `translate3d(0,${(R * Math.sin(tiltX / DEG)).toFixed(1)}px,${(-R - push).toFixed(1)}px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;
      for (let k = 0; k < N; k++) {
        // each card turns on its own: rotating the shared parent edge-on breaks Chrome's hit testing
        const d = wrap(k * STEP - theta), ad = Math.abs(d), c = cards[k];
        if (ad > 96) { c.style.visibility = "hidden"; continue; }
        c.style.visibility = "";
        c.style.transform = `rotateY(${d.toFixed(2)}deg) translateZ(${(R + Math.max(0, 1 - ad / STEP) * lift).toFixed(1)}px)`;
        c.style.setProperty("--sh", Math.min(.8, ad / 115).toFixed(3));
      }
      setActive(((Math.round(theta / STEP) % N) + N) % N);
      const still = !drift && !dragging && Math.abs(target - theta) < .01 && Math.abs(vel) < .01 && push < .05;
      if (still) {
        theta = target = ((target % 360) + 360) % 360;
        if (Math.abs(tiltX - (-7 + (p - .5) * 10 - hy * 3)) < .01 && Math.abs(tiltY - hx * 5) < .01) { raf = 0; return; }
      }
      if (drift) liveEl.setAttribute("aria-live", "off");
      raf = visible ? requestAnimationFrame(frame) : 0;
    }
    function kick() { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    // when nobody is driving it, finish at the next card instead of stopping between two
    setInterval(() => { if (visible && !drifting() && !dragging && Math.abs(target - snap(target)) > .01) { target = snap(target + STEP * .5); kick(); } }, 250);

    stage.addEventListener("pointerdown", e => {
      if (e.button !== 0) return;
      if (e.pointerType === "mouse") { e.preventDefault(); stage.focus({ preventScroll: true }); }
      dragging = true; moved = false; sx = lx = e.clientX; st = theta; lt = performance.now(); pv = 0; vel = 0;
      touch(); stage.classList.add("dragging");
    });
    stage.addEventListener("pointermove", e => {
      if (fine) { const r = stage.getBoundingClientRect(); hx = (e.clientX - r.left) / r.width * 2 - 1; hy = (e.clientY - r.top) / r.height * 2 - 1; kick(); }
      if (!dragging) return;
      const dx = e.clientX - sx, now = performance.now();
      // capture only once it's a real drag, so a plain tap still clicks the card under it
      if (!moved && Math.abs(dx) > 6) { moved = true; try { stage.setPointerCapture(e.pointerId); } catch (_) {} }
      if (!moved) return;
      pv = pv * .6 + ((e.clientX - lx) / Math.max(1, now - lt)) * .4;
      lx = e.clientX; lt = now;
      theta = target = st - dx / R * DEG;
      kick();
    });
    const release = () => {
      if (!dragging) return;
      dragging = false; stage.classList.remove("dragging");
      if (performance.now() - lt > 90) pv = 0;
      vel = -pv * 1000 / R * DEG;
      const base = snap(theta);
      target = Math.min(base + STEP * 4, Math.max(base - STEP * 4, snap(theta + vel * .22)));
      touch();
    };
    stage.addEventListener("pointerup", release);
    stage.addEventListener("pointercancel", release);
    stage.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { hover = true; target = snap(theta + STEP * .35); kick(); } });
    stage.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") { hover = false; hx = hy = 0; touch(1200); } });
    stage.addEventListener("click", e => {
      if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; return; }
      const c = e.target.closest(".ring-card");
      if (!c) return;
      const k = cards.indexOf(c);
      if (k === active) openProduct(order[k % M].id); else go(k);
    }, true);
    stage.addEventListener("wheel", e => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault(); e.stopPropagation();
      target += e.deltaX / R * DEG * .9;
      clearTimeout(wheelT); wheelT = setTimeout(() => { target = snap(target); kick(); }, 140);
      touch();
    }, { passive: false });
    stage.addEventListener("keydown", e => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); target = snap(target) + (e.key === "ArrowRight" ? STEP : -STEP); touch(); }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openProduct(order[active % M].id); }
    });
    stage.addEventListener("focus", () => { target = snap(theta + STEP * .35); touch(); });
    stage.addEventListener("blur", () => touch(1200));
    on("#lookPrev", "click", () => { target = snap(target) - STEP; touch(); });
    on("#lookNext", "click", () => { target = snap(target) + STEP; touch(); });
    ticks.addEventListener("click", e => {
      const j = tickBtns.indexOf(e.target.closest("button"));
      if (j < 0) return;
      let best = j, bd = 999;
      for (let k = j; k < N; k += M) { const d = Math.abs(wrap(k * STEP - target)); if (d < bd) { bd = d; best = k; } }
      go(best);
    });
    addEventListener("scroll", kick, { passive: true });
    new ResizeObserver(() => { layout(); kick(); }).observe(el);
    layout();
    new IntersectionObserver(es => es.forEach(en => {
      visible = en.isIntersecting;
      if (visible && !started && en.intersectionRatio > .2) {
        started = true; stage.classList.add("in");
        if (!reduce) { theta = target - 80; stiff = 14; touch(1600); }
      }
      kick();
    }), { threshold: [0, .25] }).observe(stage);
    setActive(0);
  })();

  /* ===== fit finder: slide to your waist. One chart for every pair (store.js → sizes) ===== */
  (function fit() {
    const input = $("#waist");
    if (!input) return;
    const out = $("#waistOut"), big = $("#fitSize"), note = $("#fitNote"), chart = $("#chart"), z = STORE.sizes, keys = Object.keys(z);
    const ticks = $("#ticks");
    for (let v = 26; v <= 40; v += 1) { const i = document.createElement("i"); if (v % 2 === 0) { i.className = "maj"; i.innerHTML = `<b>${v}</b>`; } ticks.appendChild(i); }
    let lastSize = "M";
    const range = v => v.waist.split(/[–-]/).map(Number);
    function paintChart() {
      chart.innerHTML = `<caption class="sr">FIDENTIAL size chart, in inches</caption><thead><tr><th scope="col">Size</th><th scope="col">Waist (in)</th><th scope="col">Length (in)</th></tr></thead><tbody>${Object.entries(z).map(([s, v]) => `<tr data-s="${s}"><td>${s}</td><td>${v.waist}</td><td>${v.length}</td></tr>`).join("")}</tbody>`;
    }
    function upd() {
      const w = parseFloat(input.value);
      out.textContent = `${w % 1 ? w.toFixed(1) : w} in`;
      let s = keys[keys.length - 1], msg = "";
      const first = keys[0], lastK = keys[keys.length - 1], [lo] = range(z[first]), [, hi] = range(z[lastK]);
      if (w < lo) { s = first; msg = `<b>${first} is our smallest size.</b> It fits a ${z[first].waist} in waist, so it may feel roomy. The drawstring adjusts and secures it tight.`; }
      else if (w > hi) { s = lastK; msg = `<b>${lastK} is our largest size</b> (${z[lastK].waist} in waist). The elastic waistband gives a little extra room; message us on WhatsApp and we'll help with fit.`; }
      else for (let i = 0; i < keys.length; i++) {
        const [a, b] = range(z[keys[i]]);
        if (w >= a && w <= b) { s = keys[i]; msg = `<b>Size ${s} fits you.</b> Waist ${z[s].waist} in, length ${z[s].length} in.`; break; }
        const nx = keys[i + 1];
        if (nx && w > b && w < range(z[nx])[0]) { s = nx; msg = `<b>You're between ${keys[i]} and ${nx}.</b> Take ${nx} for a relaxed fit.`; break; }
      }
      // say which colours have the size, so a sold-out size isn't a surprise in the shop
      const ids = IDS.filter(priced);
      const have = ids.filter(id => stockOf(id, s) > 0).map(id => P[id].name);
      if (have.length < ids.length) msg += ` <span class="fit-stock">${have.length ? `In stock in ${s}: ${have.join(", ")}` : `${s} is sold out in every colour`}</span>`;
      note.innerHTML = msg;
      $$("tbody tr", chart).forEach(r => r.classList.toggle("on", r.dataset.s === s));
      if (s !== lastSize) {
        lastSize = s;
        big.textContent = s;
        if (hasGsap && !reduce) gsap.fromTo(big, { yPercent: 30, opacity: 0, rotate: -6 }, { yPercent: 0, opacity: 1, rotate: 0, duration: .6, ease: "expo.out" });
      }
    }
    input.addEventListener("input", upd);
    paintChart(); upd();
  })();
  // static size charts (shop and UNRESTRICTED pages): filled from store.js so they never drift from the fit finder.
  // data-chart="all" is the one chart every pair shares; a line name shows that line's chart
  $$("[data-chart]").forEach(t => {
    const k = t.dataset.chart, L = k === "all" ? { sizes: STORE.sizes } : LINES[k]; if (!L) return;
    t.innerHTML = `<caption>${k === "all" ? "Every pair · UNRESTRICTED and classic" : L.name === "Classic" ? "Classic range" : `${L.name} ${L.product}`}</caption><thead><tr><th scope="col">Size</th><th scope="col">Waist (in)</th><th scope="col">Length (in)</th></tr></thead><tbody>${Object.entries(L.sizes).map(([s, v]) => `<tr><td>${s}</td><td>${v.waist}</td><td>${v.length}</td></tr>`).join("")}</tbody>`;
  });

  /* ===== star ratings for search engines, from the published reviews ===== */
  const ldEl = $("#ld");
  if (PUBLISHED.length && ldEl) {
    try {
      const data = JSON.parse(ldEl.textContent);
      (data["@graph"] || []).forEach(node => {
        const id = node["@type"] === "Product" && String(node["@id"] || "").split("#")[1];
        const list = PUBLISHED.filter(r => r.product === id);
        if (!list.length) return;
        node.aggregateRating = { "@type": "AggregateRating", ratingValue: (list.reduce((a, r) => a + r.rating, 0) / list.length).toFixed(1), reviewCount: list.length, bestRating: 5, worstRating: 1 };
        node.review = list.slice(0, 10).map(r => ({ "@type": "Review", reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5, worstRating: 1 }, author: { "@type": "Person", name: r.name }, ...(r.date ? { datePublished: r.date } : {}), ...(r.title ? { name: r.title } : {}), reviewBody: r.text }));
      });
      ldEl.textContent = JSON.stringify(data);
    } catch (e) {}
  }

  /* ===== nav: on the home page, mark the section on screen ===== */
  (function spy() {
    const links = $$('.nav a[href^="#"]').filter(a => $(a.getAttribute("href")));
    if (!links.length) return;
    const byId = new Map(links.map(a => [a.getAttribute("href").slice(1), a]));
    const io = new IntersectionObserver(es => es.forEach(en => {
      const a = byId.get(en.target.id);
      if (en.isIntersecting) { links.forEach(l => l.removeAttribute("aria-current")); a.setAttribute("aria-current", "true"); }
      else a.removeAttribute("aria-current");
    }), { rootMargin: "-45% 0px -54% 0px" });
    byId.forEach((a, id) => io.observe(document.getElementById(id)));
  })();

  const yr = $("#yr"); if (yr) yr.textContent = new Date().getFullYear();

  /* ===== example WhatsApp bubble ===== */
  // the example order uses pairs that are in stock, so it never shows a sold-out size; while the sale is live it shows the offer
  const sampleSize = id => ["M", "S", "L"].find(s => stockOf(id, s) > 0) || "M";
  function paintBubble() {
    const b = $("#bubble"); if (!b) return;
    const ok = id => priced(id) && Object.keys(sizesOf(id)).some(s => stockOf(id, s) > 0);
    const ids = IDS.filter(ok), buys = ids.filter(isBuy), frees = ids.filter(isFree);
    const list = saleLive() && OFFER && buys.length && frees.length
      ? [...Array.from({ length: OFFER.buy }, (_, i) => buys[i % buys.length]), ...frees.slice(0, OFFER.get)]
      : [ids[0], ids[1] || ids[0]].filter(Boolean);
    if (!list.length) return;
    b.innerHTML = buildMessage(list.map(id => ({ id, size: sampleSize(id), qty: 1 })))
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\*(.+?)\*/g, "<b>$1</b>") + "<small>12:41 ✓✓</small>";
  }
  paintBubble();

  /* ===== copy number ===== */
  on("#copyNum", "click", async e => {
    const btn = e.currentTarget;
    try { await navigator.clipboard.writeText("+" + STORE.whatsapp); btn.textContent = "Copied"; }
    catch (err) { const r = document.createRange(); r.selectNodeContents($("#waNum")); const s = getSelection(); s.removeAllRanges(); s.addRange(r); btn.textContent = "Selected, press copy"; }
    setTimeout(() => { btn.textContent = "Copy number"; }, 2200);
  });

  /* ===== the sale: every chip, tag and figure on the page; on the New Year page also the year, the days and the countdown ===== */
  (function sale() {
    if (!SALE) { document.documentElement.dataset.sale = "off"; $$("[data-when]").forEach(el => { el.hidden = !el.dataset.when.split(" ").includes("off"); }); return; }
    const sec = $("#sale"), pad = n => String(n).padStart(2, "0");
    const days = Math.round((SALE_END - SALE_START) / 864e5), lastDay = SALE_END - 1;
    const oneMonth = fmt(SALE_START, { month: "long" }) === fmt(lastDay, { month: "long" });
    // the offer figures come from store.js (the offer, the prices), so the page stays right if either changes
    if (OFFER) {
      const worth = BUY_PRICE * OFFER.buy + FREE_PRICE * OFFER.get;
      const fig = { buy: OFFER.buy, get: OFFER.get, pairs: OFFER.buy + OFFER.get, deal: DEAL, "buy-name": BUY_NAME, "free-name": FREE_NAME,
        "buy-price": rs(BUY_PRICE), "free-price": rs(FREE_PRICE), worth: rs(worth), kit: rs(BUY_PRICE * OFFER.buy), save: rs(FREE_PRICE * OFFER.get), dates: SALE.dates };
      $$("[data-sp]").forEach(el => { if (fig[el.dataset.sp] !== undefined) el.textContent = fig[el.dataset.sp]; });
    }

    // the sale days as a row of dates: New Year's Eve and New Year's Day marked, the exact start and end under it
    const calEl = $("#saleDays");
    if (calEl) {
      calEl.style.setProperty("--cols", days <= 10 ? days : [7, 6, 5].find(c => days % c === 0) || 7);
      calEl.innerHTML = Array.from({ length: days }, (_, i) => {
        const t = SALE_START + i * 864e5, dm = fmt(t, { day: "numeric", month: "numeric" });
        const mark = dm === "31/12" ? ["nye", "NYE"] : dm === "1/1" ? ["ny", fmt(t, { year: "numeric" })] : null;
        return `<li style="--i:${i}"${mark ? ` class="${mark[0]}"` : ""}><small>${mark ? mark[1] : fmt(t, { weekday: "short" })}</small> <b>${fmt(t, { day: "numeric" })}</b></li>`;
      }).join("");
      calEl.setAttribute("aria-label", `Sale days, ${day(SALE_START)} to ${day(lastDay)}`);
    }
    const text = (k, v) => $$(`[data-deal="${k}"]`).forEach(el => { el.textContent = v; });
    text("range", `From ${fmt(SALE_START, oneMonth ? { weekday: "long", day: "numeric" } : { weekday: "long", day: "numeric", month: "long" })} to ${fmt(lastDay, { weekday: "long", day: "numeric", month: "long" })}`);
    text("from", `Starts ${fmt(SALE_START, { weekday: "short", day: "numeric", month: "short" })} · 12:00 AM`);
    text("to", `Ends ${fmt(lastDay, { weekday: "short", day: "numeric", month: "short" })} · 11:59 PM`);
    let dayKey = "";
    function paintDays() {
      if (!calEl) return;
      // today, counted from the start (a preview of the live sale before it opens marks the first day)
      const i = salePhase === "live" ? Math.min(days - 1, Math.max(0, Math.floor((Date.now() - SALE_START) / 864e5))) : -1, key = salePhase + i;
      if (key === dayKey) return;
      dayKey = key;
      calEl.classList.toggle("soon", salePhase === "teaser");
      $$("li", calEl).forEach((li, k) => { li.classList.toggle("past", k < i); if (k === i) li.setAttribute("aria-current", "date"); else li.removeAttribute("aria-current"); });
    }

    // before the sale: get the offer first on WhatsApp, or save the date
    const early = $("#saleEarly");
    if (early) {
      early.insertAdjacentHTML("afterbegin", WA_SVG);
      early.addEventListener("click", () => pxLead("Lead", `${SALE_TITLE} early access`));
      early.href = `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(`Hi FIDENTIAL, please message me when the ${SALE_TITLE} opens on ${day(SALE_START)} (${dealLower}).\n\n${signOff()}`)}`;
    }
    on("#saleCal", "click", () => {
      const z = t => new Date(t).toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
      const txt = s => s.replace(/[,;\\]/g, m => "\\" + m);
      const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//FIDENTIAL//Sale//EN", "BEGIN:VEVENT", `UID:fdn-sale-${SALE_START}@fidential.shop`, `DTSTAMP:${z(Date.now())}`,
        `DTSTART:${z(SALE_START)}`, `DTEND:${z(SALE_END)}`, `SUMMARY:FIDENTIAL ${SALE_TITLE}`, `DESCRIPTION:${txt(`${DEAL}. https://www.fidential.shop/${SALE_PAGE}`)}`,
        `URL:https://www.fidential.shop/${SALE_PAGE}`, "BEGIN:VALARM", "TRIGGER:PT0M", "ACTION:DISPLAY", `DESCRIPTION:FIDENTIAL ${SALE_TITLE} is live`, "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
      a.download = `fidential-${SALE_TITLE.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.ics`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    });

    // show the right state everywhere: sections, chips, tags, prices, the bag, the example message
    function paint() {
      const isOn = salePhase !== "off", teaser = salePhase === "teaser";
      // the page head marks the state before the first frame (site.css shows that state's parts); keep it in step when the clock moves it on
      document.documentElement.dataset.sale = salePhase;
      document.documentElement.classList.toggle("sale-on", isOn);
      $$("[data-when]").forEach(el => { el.hidden = !el.dataset.when.split(" ").includes(salePhase); });
      const set = (k, v) => $$(`[data-deal="${k}"]`).forEach(el => { el.innerHTML = v; });
      const soon = `${SALE_TITLE} · ${dayShort(SALE_START)}`;
      if (OFFER) {
        set("line", `<i class="sale-dot"></i><span>${SALE_TITLE}${teaser ? ` from ${dayShort(SALE_START)}` : ""} · <b>${DEAL}</b></span>`);
        set("card-buy", teaser ? soon : `Buy ${OFFER.buy} · Get ${OFFER.get} free`);
        set("card-free", teaser ? soon : `<span class="l">Free with ${OFFER.buy} ${BUY_NAME}</span><span class="s">Free with ${OFFER.buy} UR</span>`);
        set("chip-deal", DEAL);
      }
      set("chip", teaser ? `${SALE_TITLE} starts in` : `${SALE_TITLE} ends in`);
      set("door-go", teaser ? "See the offer" : "Build your kit");
      set("cd-label", teaser ? "Starts in" : "Ends in");
      set("when", teaser ? `${SALE.dates} · ${days === 1 ? "One day" : days + " days"} only` : isOn ? `Live now · Ends ${day(lastDay)}` : `Ended · ${SALE.dates}`);
      set("ends", teaser ? `Starts ${dayShort(SALE_START)}` : `Ends ${dayShort(lastDay)}`);
      set("cd-sr", teaser ? `Starts ${day(SALE_START)} at midnight, Sri Lanka time.` : `Ends at midnight on ${day(lastDay)}, Sri Lanka time.`);
      const ld = $("#ldTag"); if (ld && PAGE !== "home") ld.textContent = isOn ? SALE_TITLE : "Built to perform";
      paintDays();
      if (pm.id) pmDeal(pm.id);
      renderCart(); paintBubble(); refreshQuick();
      dispatchEvent(new Event("fdn:sale"));
    }

    // the countdowns; they also flip the page from teaser to live to off when the time comes
    const clocks = $$("[data-cd=full]").map(el => ({ el, u: Object.fromEntries($$("b[data-u]", el).map(b => [b.dataset.u, b])) }));
    const chips = $$("[data-cd=short]");
    let inView = !sec;
    if (sec) new IntersectionObserver(([e]) => { inView = e.isIntersecting; sec.classList.toggle("in", inView); }).observe(sec);
    // the year flip, the day cells and the kit play once, as each comes into view
    const playIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); playIO.unobserve(e.target); } }), { rootMargin: "0px 0px -10% 0px" });
    $$("[data-play]").forEach(el => playIO.observe(el));
    function tick() {
      const ph = phaseNow();
      if (ph !== salePhase) { salePhase = ph; paint(); }
      if (ph === "off") return;
      paintDays();
      const ms = Math.max(0, (ph === "teaser" ? SALE_START : SALE_END) - Date.now());
      const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
      clocks.forEach(({ u }) => Object.entries({ d, h, m, s }).forEach(([k, n]) => {
        const b = u[k], v = pad(n);
        if (!b || b.textContent === v) return;
        b.innerHTML = `<i>${v}</i>`;
        if (inView && !reduce) b.firstChild.animate([{ transform: "translateY(-100%)" }, { transform: "none" }], { duration: 450, easing: "cubic-bezier(.2,.75,.1,1)" });
      }));
      const short = `${d ? d + "d " : ""}${pad(h)}:${pad(m)}:${pad(s)}`;
      chips.forEach(c => { c.textContent = short; });
    }
    paint(); tick();
    setTimeout(() => { tick(); setInterval(tick, 1000); }, 1000 - Date.now() % 1000);
    $$(".glitter").forEach(glitter);
    $$(".fireworks").forEach(fireworks);
  })();

  /* ===== the kit builder ([data-kit], on the New Year page and the UNRESTRICTED page): the offer as one set to fill in.
     OFFER.buy slots for the "of" line, then OFFER.get free slots for the "free" line, each with a colour and a size. "Your size"
     fills every slot at once (a slot whose colour doesn't have that size moves to one that does). While the sale is live the
     kit goes into the bag in one tap and the bag makes the free pair free; before it opens, the kit is sent on WhatsApp ===== */
  function kitBuilder(root) {
    const buyIds = IDS.filter(isBuy), freeIds = IDS.filter(isFree);
    if (!OFFER || !buyIds.length || !freeIds.length) { root.hidden = true; return; }
    const has = (id, sz) => !!sz && !!sizesOf(id)[sz] && stockOf(id, sz) > 0;
    const anyStock = id => Object.keys(sizesOf(id)).some(sz => stockOf(id, sz) > 0);
    const freeStart = freeIds.filter(anyStock);
    const slots = [
      ...Array.from({ length: OFFER.buy }, (_, i) => ({ free: false, id: buyIds[i % buyIds.length], size: null })),
      ...Array.from({ length: OFFER.get }, (_, i) => ({ free: true, id: (freeStart.length ? freeStart : freeIds)[i % (freeStart.length || freeIds.length)], size: null }))
    ];
    const chart = sizesOf(buyIds[0]), allSizes = Object.keys(chart);
    const allEl = $(".kit-all-sizes", root), slotsEl = $(".kit-slots", root), msg = $(".kit-msg", root);
    const addBtn = $(".kit-add", root), waBtnK = $(".kit-wa", root);
    const label = (s, i) => s.free ? `free ${FREE_NAME} pair` : `pair ${i + 1}`;
    const swatch = p => p.trim ? `linear-gradient(135deg,${p.swatch} 50%,${p.trim} 50%)` : p.swatch;
    const say = (t, bad) => { msg.textContent = t; msg.classList.toggle("bad", !!bad); };
    function render(focusKey) {
      const common = slots.every(s => s.size && s.size === slots[0].size) ? slots[0].size : null;
      allEl.innerHTML = allSizes.map(sz => `<button type="button" class="size" role="radio" aria-checked="${common === sz}" data-all="${sz}" data-f="all-${sz}" aria-label="Size ${sz} for the whole kit, waist ${chart[sz].waist} inches">${sz}<small>${chart[sz].waist}"</small></button>`).join("");
      slotsEl.innerHTML = slots.map((s, i) => {
        const p = P[s.id], ids = s.free ? freeIds : buyIds;
        return `<li class="kit-slot${s.free ? " is-free" : ""}">
          <button type="button" class="ks-media" data-open="${s.id}" aria-label="View ${esc(p.name)} details"><img src="${small(p.images[0])}" alt="" width="600" height="750" loading="lazy" decoding="async"><span class="ks-n" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>${s.free ? `<b class="ks-free" aria-hidden="true"><i class="sale-dot"></i>Free</b>` : ""}</button>
          <div class="ks-body">
            <p class="ks-line">${s.free ? `${LINES[OFFER.free].name} · on us` : BUY_NAME}</p>
            <p class="ks-name"><b>${p.name}</b><span>${s.free ? `<s>${money(p.price)}</s> Free` : money(p.price)}</span></p>
            <div class="ks-cols" role="radiogroup" data-radios aria-label="Colour for the ${label(s, i)}">${ids.map(id => `<button type="button" role="radio" class="ks-col" aria-checked="${id === s.id}" data-col="${i}|${id}" data-f="c${i}-${id}" style="--sw:${swatch(P[id])}" aria-label="${esc(P[id].name)}${anyStock(id) ? "" : ", sold out"}"${anyStock(id) ? "" : " disabled"}></button>`).join("")}</div>
            <div class="ks-sizes" role="radiogroup" data-radios aria-label="Size for the ${label(s, i)}">${Object.keys(sizesOf(s.id)).map(sz => { const ok = has(s.id, sz); return `<button type="button" role="radio" class="size${ok ? "" : " sold"}" aria-checked="${s.size === sz}" data-sz="${i}|${sz}" data-f="s${i}-${sz}" aria-label="Size ${sz}${ok ? "" : ", sold out"}"${ok ? "" : " disabled"}>${sz}</button>`; }).join("")}</div>
          </div>
        </li>`;
      }).join("");
      const was = slots.reduce((a, s) => a + P[s.id].price, 0), now = slots.reduce((a, s) => a + (s.free ? 0 : P[s.id].price), 0);
      $(".kit-was", root).textContent = rs(was);
      $(".kit-now", root).textContent = rs(now);
      $(".kit-save", root).textContent = `You save ${rs(was - now)}`;
      if (waBtnK) waBtnK.href = `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(kitText(now, was))}`;
      if (focusKey) { const f = $(`[data-f="${focusKey}"]`, root); if (f && !f.disabled) f.focus({ preventScroll: true }); }
    }
    const kitLine = (s, i) => `${i + 1}. ${P[s.id].line === "unrestricted" ? DROP.name + " " : ""}${P[s.id].name} (${P[s.id].code || P[s.id].colour}) — Size ${s.size || "to confirm"} — ${s.free ? "FREE" : money(P[s.id].price)}`;
    const kitText = (now, was) => [`Hi FIDENTIAL, I'd like this ${SALE_TITLE} kit when the sale opens on ${day(SALE_START)}:`, "", ...slots.map(kitLine), "",
      `Kit total: ${money(now)} (worth ${money(was)})`, "(Delivery charges to be confirmed)", "", signOff()].join("\n");
    // every slot needs a size; then the bag must have room for them (two slots of the same pair and size count twice)
    function check() {
      const i = slots.findIndex(s => !s.size);
      if (i > -1) { say(`Pick a size for the ${label(slots[i], i)}.`, true); const f = $$(".ks-sizes", root)[i]; if (f) { shake(f); const b = $("button:not(:disabled)", f); if (b) b.focus({ preventScroll: true }); } return false; }
      const need = {};
      slots.forEach(s => { const k = s.id + "|" + s.size; need[k] = (need[k] || 0) + 1; });
      const short = Object.entries(need).find(([k, n]) => { const [id, sz] = k.split("|"); return left(id, sz) < n; });
      if (short) { const [id, sz] = short[0].split("|"), l = Math.max(0, left(id, sz)); say(l ? `Only ${l} more ${P[id].name} in size ${sz} available. Pick another colour or size.` : `No more ${P[id].name} in size ${sz} available. Pick another colour or size.`, true); return false; }
      return true;
    }
    root.addEventListener("click", e => {
      const b = e.target.closest("button, a");
      if (!b || !root.contains(b)) return;
      if (b.dataset.all) {
        const sz = b.dataset.all;
        const moved = [];
        slots.forEach((s, i) => {
          if (has(s.id, sz)) { s.size = sz; return; }
          const alt = (s.free ? freeIds : buyIds).find(id => has(id, sz));
          if (alt) { moved.push(`${label(s, i)} → ${P[alt].name}`); s.id = alt; s.size = sz; } else s.size = null;
        });
        const none = slots.filter(s => !s.size).length;
        say(none ? `Size ${sz} is sold out in every ${FREE_NAME} colour. Pick another size for the free pair.` : moved.length ? `Size ${sz} for every pair. Changed the colour of the ${moved.join(", ")}, the one with size ${sz} in stock.` : `Size ${sz} for every pair.`, none > 0);
        render(`all-${sz}`);
      } else if (b.dataset.col) {
        const [i, id] = b.dataset.col.split("|"), s = slots[+i];
        s.id = id;
        if (s.size && !has(id, s.size)) { say(`${P[id].name} is sold out in size ${s.size}. Pick another size.`, true); s.size = null; } else say("");
        render(`c${i}-${id}`);
      } else if (b.dataset.sz) {
        const [i, sz] = b.dataset.sz.split("|");
        slots[+i].size = sz; say("");
        render(`s${i}-${sz}`);
      } else if (b === addBtn) {
        if (!saleLive() || !check()) return;
        slots.forEach(s => { const ex = cart.find(l => l.id === s.id && l.size === s.size); if (ex) ex.qty++; else cart.push({ id: s.id, size: s.size, qty: 1 }); });
        commit();
        px("AddToCart", { content_ids: slots.map(s => s.id), content_name: `${SALE_TITLE} kit`, contents: slots.map(s => ({ id: s.id, quantity: 1 })), value: slots.reduce((a, s) => a + (s.free ? 0 : P[s.id].price), 0) });
        say(`Kit added: ${slots.length} pairs, the ${FREE_NAME} pair free.`);
        announce(`Kit added to your bag: ${slots.map(s => `${P[s.id].name} size ${s.size}`).join(", ")}. The ${FREE_NAME} pair is free.`);
        openCart();
      } else if (b === waBtnK) {
        if (!check()) { e.preventDefault(); return; }
        pxLead("Lead", `${SALE_TITLE} kit`);
      }
    });
    render();
  }
  $$("[data-kit]").forEach(kitBuilder);

  /* ===== the home hero: UNRESTRICTED, out now. A stretch test.
     · The word is elastic: each letter stretches toward the pointer and springs back (the line keeps its width), and a click
       or a tap sends a ripple through it. It opens squeezed tight, then snaps out to full width as the loader lifts.
     · The three colourways stand in depth. On laptops a frame locks onto the one under the pointer, with its code, colour and
       price, and a click opens that colour. A soft light follows the pointer, and a meter reads how far the word is stretched.
     · On phones one colourway at a time: they take turns, and a tap or a swipe switches; each switch sends a wave through the word.
     Transforms only, so nothing else on the page moves. For visitors who ask for reduced motion the word stays still ===== */
  (function homeHero() {
    const root = $("#hx");
    if (!root) return;
    const stage = $(".ur-stage", root), word = $(".ur-word", root);
    const figs = $$(".ur-fig", root), ticksEl = $(".ur-ticks", root), ticks = ticksEl ? $$("button", ticksEl) : [], now = $(".ur-now", root);
    const lockEl = $(".hx-lock", root), tagEl = $(".hx-tag", root), light = $(".hx-light", root), meter = $("#hxStretch");
    const corners = lockEl ? $$(":scope > i", lockEl) : [];
    let tagW = 0;
    const narrow = matchMedia("(max-width: 899px)");
    // the loader waits for the front colourway's photo
    const first = $(".ur-fig.on img", root);
    const ready = () => { window.__heroReady = true; dispatchEvent(new Event("fdn:heroready")); };
    if (first.complete && first.naturalWidth) ready(); else { first.addEventListener("load", ready, { once: true }); first.addEventListener("error", ready, { once: true }); }

    /* --- the elastic word: every letter is a spring. s is its width and sy its height (1 = at rest), t and ty where it's pulled --- */
    const L = $$(".lt", word).map(el => ({ el, cx: 0, cy: 0, w: 1, s: 1, v: 0, sy: 1, vy: 0, t: 1, ty: 1, hold: 0 }));
    // the letters grouped by the row they sit on: one row on laptops (UNRESTRICTED), two on phones (UNREST / RICTED)
    let lines = [], R = 80;
    function measure() {
      L.forEach(l => { l.el.style.transform = ""; });
      const sr = stage.getBoundingClientRect();
      L.forEach(l => { const r = l.el.getBoundingClientRect(); l.cx = r.left + r.width / 2 - sr.left; l.cy = r.top + r.height / 2 - sr.top; l.w = l.el.offsetWidth || r.width; });
      lines = [];
      L.forEach(l => { const row = lines.find(r => Math.abs(r[0].cy - l.cy) < 6); if (row) row.push(l); else lines.push([l]); });
      lines.forEach(r => r.sort((a, b) => a.cx - b.cx));
      R = L.reduce((a, l) => a + l.w, 0) / Math.max(1, L.length) * 1.3;
      paintWord();
    }
    // each line is laid out again from its letters' widths and stays centred, so a stretched letter pushes its neighbours aside
    function paintWord() {
      lines.forEach(line => {
        const W = line.reduce((a, l) => a + l.w, 0), W2 = line.reduce((a, l) => a + l.w * l.s, 0);
        let x = -(W2 - W) / 2, nat = 0;
        line.forEach(l => {
          const dx = x + l.w * l.s / 2 - nat - l.w / 2;
          l.el.style.transform = `translate3d(${dx.toFixed(2)}px,0,0) scale(${l.s.toFixed(4)},${l.sy.toFixed(4)})`;
          x += l.w * l.s; nat += l.w;
        });
      });
    }
    let ptX = -1e4, ptY = -1e4, inside = false, act = 0;
    const waves = [];
    const SPRING = .13, DAMP = .78, STEP = 1000 / 60;
    // a ripple: starts at x (stage px), travels at speed px/ms, and gives each letter a push as it passes
    function ripple(x, amp, speed) { if (reduce) return; waves.push({ x, t0: performance.now(), amp, speed, hit: L.map(() => 0) }); kick(); }
    function integrate(t) {
      for (const wv of waves) L.forEach((l, k) => { if (!wv.hit[k] && t >= wv.t0 + Math.abs(l.cx - wv.x) / wv.speed) { wv.hit[k] = 1; l.v += wv.amp; l.vy += wv.amp * .4; } });
      for (let k = waves.length - 1; k >= 0; k--) if (!waves[k].hit.includes(0)) waves.splice(k, 1);
      act += ((inside ? 1 : 0) - act) * .08;
      // the pull: letters near the pointer widen, the rest of the line gives up the same width, so the line keeps its length
      lines.forEach(line => {
        const g = line.map(l => { const dx = (ptX - l.cx) / R, dy = (ptY - l.cy) / (R * 3); return Math.exp(-dx * dx - dy * dy); });
        const W = line.reduce((a, l) => a + l.w, 0), G = line.reduce((a, l, k) => a + l.w * g[k], 0) / W;
        line.forEach((l, k) => { l.t = 1 + act * .6 * (g[k] - G); l.ty = 1 + act * .14 * g[k]; });
      });
      let moving = waves.length > 0 || Math.abs((inside ? 1 : 0) - act) > .002;
      L.forEach(l => {
        if (l.hold) { if (t < l.hold) { l.s = .16; l.v = 0; moving = true; return; } l.hold = 0; }
        l.v = (l.v + (l.t - l.s) * SPRING) * DAMP; l.s += l.v;
        l.vy = (l.vy + (l.ty - l.sy) * SPRING) * DAMP; l.sy += l.vy;
        if (Math.abs(l.v) + Math.abs(l.t - l.s) + Math.abs(l.vy) + Math.abs(l.ty - l.sy) > .001) moving = true;
      });
      return moving;
    }

    /* --- the lock: a frame finds the colourway under the pointer (laptops), with its code, colour and price --- */
    const canLock = () => fine && !narrow.matches;
    const front = [...figs].sort((a, b) => b.classList.contains("is-c") - a.classList.contains("is-c"));
    const GLY = "ABCDEFGHJKLMNPRSTUVWXYZ0123456789/";
    let locked = null, placed = false, bx = 0, by = 0, bw = 0, bh = 0;
    function hitFig(cx, cy) {
      for (const f of front) { const r = $("img", f).getBoundingClientRect(); if (cx > r.left + r.width * .12 && cx < r.right - r.width * .12 && cy > r.top && cy < r.top + r.height * .86) return f; }
      return null;
    }
    // the model from head to hem, in stage px
    function boxOf(f, sr) {
      const r = $("img", f).getBoundingClientRect(), fr = f.getBoundingClientRect(), sb = parseFloat(f.style.getPropertyValue("--sb")) || .8;
      const bottom = Math.min(r.bottom, fr.top + fr.height * (sb + .02), sr.bottom - 64);
      return { x: r.left - sr.left - 14, y: r.top - sr.top - 14, w: r.width + 28, h: Math.max(80, bottom - r.top + 14) };
    }
    // the code and colour type themselves in, the way a file decodes
    function decode(el) {
      if (reduce) return;
      const fin = el.textContent; let k = 0;
      clearInterval(el._d);
      el._d = setInterval(() => {
        k++;
        el.textContent = [...fin].map((c, i) => c === " " || i < k / 2 ? c : GLY[Math.random() * GLY.length | 0]).join("");
        if (k / 2 >= fin.length) { clearInterval(el._d); el.textContent = fin; }
      }, 26);
    }
    function setLock(f) {
      if (f === locked) return;
      locked = f;
      root.classList.toggle("has-lock", !!f);
      figs.forEach(x => x.classList.toggle("is-focus", x === f));
      if (!f) { stage.dataset.cursor = "Stretch"; return; }
      const id = f.dataset.c;
      stage.dataset.cursor = "View";
      tagEl.innerHTML = `<b>${P[id].code}</b><span class="ht-n">${P[id].name}</span>${priced(id) ? `<span class="ht-pr">${priceHTML(id)}</span>` : ""}<i aria-hidden="true">→</i>`;
      // the tag keeps the width of the final text while the letters decode, so its edge doesn't jitter
      tagEl.style.width = ""; tagW = tagEl.offsetWidth; tagEl.style.width = tagW + "px";
      decode($("b", tagEl)); decode($(".ht-n", tagEl));
      lockEl.classList.remove("acq"); void lockEl.offsetWidth; lockEl.classList.add("acq");
      root.classList.add("used");
      kick();
    }

    /* --- one loop for all of it; it runs only while something is moving --- */
    let px0 = 0, py0 = 0, px1 = 0, py1 = 0, sy = 0, lx = 0, ly = 0, visible = true, raf = 0, last = 0, acc = 0, lastM = 100;
    const lit = !!light && fine && !reduce;
    function frame(t) {
      raf = 0;
      const dt = Math.min(80, t - (last || t)); last = t; acc += dt;
      let moving = false, n = 0;
      if (!reduce) {
        while (acc >= STEP && n < 5) { moving = integrate(t) || moving; acc -= STEP; n++; }
        if (n) paintWord(); else moving = true;
        // depth: the word and the three lean with the pointer; scrolling away, the word rises slower than the models
        px1 += (px0 - px1) * .08; py1 += (py0 - py1) * .08;
        const h = root.offsetHeight || 1, k = Math.min(1, Math.max(0, sy / h));
        word.style.transform = `translate3d(${(-px1 * 14).toFixed(2)}px,${(-py1 * 8 + k * h * .22).toFixed(2)}px,0)`;
        // each model moves on its own: a transform on the cast would flatten it under the word, face and all
        const py = `${(k * h * .08).toFixed(2)}px`;
        figs.forEach(f => { const d = f.classList.contains("is-c") ? 1.6 : .7; f.style.setProperty("--px", `${(px1 * (10 + 12 * d)).toFixed(2)}px`); f.style.setProperty("--py", py); });
        stage.style.opacity = String(1 - k * .55);
        if (Math.abs(px0 - px1) + Math.abs(py0 - py1) > .002) moving = true;
      }
      if (lit && inside) {
        lx += (ptX - lx) * .1; ly += (ptY - ly) * .1;
        light.style.transform = `translate3d(${lx.toFixed(1)}px,${ly.toFixed(1)}px,0)`;
        if (Math.abs(ptX - lx) + Math.abs(ptY - ly) > .5) moving = true;
      }
      if (locked) {
        const b = boxOf(locked, stage.getBoundingClientRect()), e = reduce || !placed ? 1 : .2;
        placed = true;
        bx += (b.x - bx) * e; by += (b.y - by) * e; bw += (b.w - bw) * e; bh += (b.h - bh) * e;
        // the four corners and the tag move by transforms alone, so the frame never shifts the layout
        const K = 20, rt = bx + bw / 2 > stage.clientWidth * .6, at2 = (el, x, y) => { el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; };
        at2(corners[0], bx, by); at2(corners[1], bx + bw - K, by); at2(corners[2], bx, by + bh - K); at2(corners[3], bx + bw - K, by + bh - K);
        at2(tagEl, rt ? bx - 12 - tagW : bx + bw + 12, by + bh * .3);
        lockEl.classList.toggle("rt", rt);
        if (Math.abs(b.x - bx) + Math.abs(b.y - by) + Math.abs(b.w - bw) + Math.abs(b.h - bh) > .5) moving = true;
      }
      if (meter) { const m = Math.round(Math.max(...L.map(l => l.s)) * 100); if (m !== lastM) { lastM = m; meter.textContent = Math.max(100, m) + "%"; } }
      if (moving && visible) raf = requestAnimationFrame(frame); else { last = 0; acc = 0; }
    }
    function kick() { if (!raf && visible) raf = requestAnimationFrame(frame); }

    /* --- the intro: squeezed tight in the middle, then released from the centre out, overshooting like a band let go --- */
    if (!reduce) root.classList.add("pre");
    addEventListener("fdn:intro", () => requestAnimationFrame(() => {
      measure();
      // the loader wipes up from the bottom, so the word (at the top) is uncovered last: the release waits for it
      const ldr = $("#loader"), wait = ldr && getComputedStyle(ldr).display !== "none" ? 400 : 120;
      if (!reduce) { const t0 = performance.now() + wait; lines.forEach(row => { const mid = (row.length - 1) / 2; row.forEach((l, k) => { l.s = .16; l.hold = t0 + Math.abs(k - mid) * 46; }); }); }
      root.classList.add("go"); root.classList.remove("pre");
      kick();
    }), { once: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!root.classList.contains("pre")) measure(); });
    let rt = 0;
    addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { measure(); placed = false; kick(); }, 160); });

    /* --- phones: the colourways take turns every few seconds while the hero is on screen; the ticks, a tap or a swipe pick one --- */
    const cycle = ticks.map(b => b.dataset.c), DWELL = 4200;
    let cur = 0, timer = 0, onScreen = true;
    function show(i, from) {
      cur = (i + cycle.length) % cycle.length;
      const c = cycle[cur];
      figs.forEach(f => f.classList.toggle("on", f.dataset.c === c));
      ticks.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.c === c)));
      if (now) now.innerHTML = `<a href="${url("unrestricted", "#" + c)}"><span>${P[c].code}</span>${P[c].name}<i aria-hidden="true">→</i></a>`;
      if (ticksEl.classList.contains("run")) { ticksEl.classList.remove("run"); void ticksEl.offsetWidth; ticksEl.classList.add("run"); }
      ripple(from === "right" ? stage.clientWidth + 40 : -40, .1, 1.1);
    }
    function run() {
      clearInterval(timer);
      const go = !reduce && narrow.matches && onScreen && !document.hidden;
      ticksEl.classList.toggle("run", go);
      ticksEl.style.setProperty("--dwell", DWELL + "ms");
      if (go) timer = setInterval(() => show(cur + 1), DWELL);
    }
    if (ticksEl) {
      ticks.forEach((b, i) => b.addEventListener("click", e => { e.stopPropagation(); show(i); run(); }));
      new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; run(); }).observe(root);
      document.addEventListener("visibilitychange", run);
      narrow.addEventListener("change", run);
    }

    /* --- pointer, touch and clicks --- */
    const ring = (x, y) => {
      if (reduce) return;
      const r = document.createElement("i");
      r.className = "hx-ring"; r.setAttribute("aria-hidden", "true");
      r.style.setProperty("--x", x + "px"); r.style.setProperty("--y", y + "px");
      stage.appendChild(r);
      r.addEventListener("animationend", () => r.remove());
    };
    const at = e => { const sr = stage.getBoundingClientRect(); return [e.clientX - sr.left, e.clientY - sr.top]; };
    let idleT = performance.now(), downX = 0, downY = 0, swiped = 0;
    stage.addEventListener("pointermove", e => {
      [ptX, ptY] = at(e);
      if (e.pointerType !== "touch") { inside = true; px0 = e.clientX / innerWidth * 2 - 1; py0 = e.clientY / innerHeight * 2 - 1; }
      if (lit && e.pointerType !== "touch" && !root.classList.contains("lit")) { lx = ptX; ly = ptY; root.classList.add("lit"); }
      idleT = performance.now();
      if (canLock()) setLock(hitFig(e.clientX, e.clientY));
      kick();
    }, { passive: true });
    stage.addEventListener("pointerleave", e => { if (e.pointerType === "touch") return; inside = false; px0 = py0 = 0; root.classList.remove("lit"); setLock(null); kick(); });
    // touch: a finger on the stage pulls the word too; a sideways swipe switches the colourway (vertical scrolling is left alone)
    stage.addEventListener("pointerdown", e => { if (e.pointerType !== "touch") return; [ptX, ptY] = at(e); downX = e.clientX; downY = e.clientY; inside = true; kick(); }, { passive: true });
    stage.addEventListener("pointerup", e => {
      if (e.pointerType !== "touch") return;
      inside = false; kick();
      const dx = e.clientX - downX, dy = e.clientY - downY;
      if (narrow.matches && cycle.length && Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.3) { swiped = performance.now(); show(cur + (dx < 0 ? 1 : -1), dx < 0 ? "right" : "left"); run(); }
    }, { passive: true });
    stage.addEventListener("pointercancel", () => { inside = false; kick(); }, { passive: true });
    stage.addEventListener("click", e => {
      if (e.target.closest(".ur-pick") || performance.now() - swiped < 400) return;
      const [x, y] = at(e);
      root.classList.add("used");
      if (narrow.matches && cycle.length) { show(cur + 1); run(); ring(x, y); return; }   // phones: the next colourway
      const f = locked || hitFig(e.clientX, e.clientY);
      if (f) { location.href = url("unrestricted", "#" + f.dataset.c); return; }
      ripple(x, .16, 1.5); ring(x, y);
    });
    // laptops, left alone for a while: a slow wave runs through the word now and then
    setInterval(() => { if (!reduce && visible && !document.hidden && !narrow.matches && !inside && performance.now() - idleT > 4000) ripple(-60, .08, 1.2); }, 5600);
    addEventListener("fdn:scroll", e => { sy = e.detail; if (sy < root.offsetHeight * 1.1) kick(); });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); }).observe(root);
  })();

  /* ===== the UNRESTRICTED page: pick a colourway and a size, see its photos, order ===== */
  (function dropPage() {
    const root = $("#urp");
    if (!root) return;
    const ids = IDS.filter(id => P[id].line === "unrestricted");
    const track = $("#urpTrack"), thumbs = $("#urpThumbs"), cols = $$("[data-urp]", root), sizesEl = $("#urpSizes"), note = $("#urpStock"), go = $("#urpGo"), add = $("#urpAdd");
    const hashId = decodeURIComponent(location.hash.slice(1));
    let id = ids.includes(hashId) ? hashId : (cols.find(b => b.getAttribute("aria-checked") === "true") || cols[0]).dataset.urp, size = null;
    const markThumb = i => $$("button", thumbs).forEach((b, k) => { b.classList.toggle("on", k === i); b.setAttribute("aria-current", String(k === i)); });
    track.addEventListener("scroll", () => markThumb(Math.round(track.scrollLeft / Math.max(1, track.clientWidth))), { passive: true });
    function photos(first) {
      const p = P[id];
      track.innerHTML = p.images.map((src, i) => `<img ${imgAttrs(src, "(min-width: 1024px) 46vw, 100vw")} alt="${esc(fullName(id))}, photo ${i + 1}" width="1000" height="1250" draggable="false" decoding="async"${i || !first ? ' loading="lazy"' : ' fetchpriority="high"'}>`).join("");
      thumbs.innerHTML = p.images.map((src, i) => `<button type="button" aria-label="Show photo ${i + 1}"><img src="${small(src)}" alt="" width="60" height="75" loading="lazy"></button>`).join("");
      $$("button", thumbs).forEach((b, i) => b.addEventListener("click", () => { track.scrollTo({ left: i * track.clientWidth, behavior: reduce ? "auto" : "smooth" }); markThumb(i); }));
      track.scrollLeft = 0; markThumb(0);
    }
    function paint(first) {
      const p = P[id], pr = priced(id);
      cols.forEach(b => { const onIt = b.dataset.urp === id; b.setAttribute("aria-checked", String(onIt)); b.tabIndex = onIt ? 0 : -1; });
      $("#urpName").textContent = p.name;
      $("#urpCode").textContent = p.code;
      $("#urpPrice").innerHTML = pr ? priceHTML(id) : `<span class="tbc">New drop · Order on WhatsApp</span>`;
      root.style.setProperty("--urp-sw", p.swatch);
      renderSizes(sizesEl, id, size, sz => { size = sz; paint(); }, false);
      note.textContent = size ? stockText(id, size) : "Choose a size";
      go.hidden = pr; add.hidden = !pr;
      go.href = size ? directHref(id, size, 1) : `https://wa.me/${STORE.whatsapp}`;
      go.setAttribute("aria-disabled", String(!size));
    }
    cols.forEach(b => b.addEventListener("click", () => {
      if (b.dataset.urp === id) return;
      id = b.dataset.urp;
      if (size && stockOf(id, size) <= 0) size = null;
      history.replaceState(null, "", "#" + id);
      if (!reduce && track.animate) track.animate([{ opacity: .2, transform: "scale(.985)" }, { opacity: 1, transform: "none" }], { duration: 600, easing: "cubic-bezier(.2,.75,.1,1)" });
      photos(false); paint();
      px("ViewContent", { content_ids: [id], content_name: P[id].name });
    }));
    $(".urp-cols", root).addEventListener("keydown", e => {
      if (!/^Arrow(Left|Right|Up|Down)$/.test(e.key)) return;
      e.preventDefault();
      const i = cols.findIndex(b => b.dataset.urp === id), n = cols[(i + (/Right|Down/.test(e.key) ? 1 : -1) + cols.length) % cols.length];
      n.focus(); n.click();
    });
    go.addEventListener("click", e => {
      if (!size) { e.preventDefault(); note.textContent = "Pick a size first"; shake(go); return; }
      go.href = directOrder(id, size, 1);
    });
    add.addEventListener("click", () => { if (!size) { note.textContent = "Pick a size first"; shake(add); return; } addToCart(id, size, 1, track); });
    addEventListener("fdn:cart", () => paint());
    photos(true); paint(true);

    // the spec sheet: each line is declassified (its redaction bar slides away) as it scrolls into view
    const sheet = $(".ur-sheet");
    if (sheet && !reduce && "IntersectionObserver" in window) {
      sheet.classList.add("armed");
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("open"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -14% 0px" });
      $$(".ur-feats li", sheet).forEach(li => io.observe(li));
    }
    // the fit file: each dialog ticks its answer when it scrolls in
    const fitIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); fitIO.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
    $$(".dlg").forEach(d => fitIO.observe(d));
  })();

  /* ===== the shop page: show every pair, or just the new drop, or just the classic range ===== */
  (function shopFilter() {
    const chips = $$("[data-filter]");
    if (!chips.length) return;
    const groups = $$("[data-group]");
    function setF(f, push) {
      chips.forEach(c => c.setAttribute("aria-pressed", String(c.dataset.filter === f)));
      const swap = () => groups.forEach(g => { g.hidden = !(f === "all" || g.dataset.group === f); });
      if (document.startViewTransition && !reduce) document.startViewTransition(swap); else swap();
      if (push) history.replaceState(null, "", f === "all" ? location.pathname + location.search : `#${f}`);
      announce(f === "all" ? "Showing every pair." : `Showing ${f === "unrestricted" ? "the UNRESTRICTED drop" : "the classic range"}.`);
    }
    chips.forEach(c => c.addEventListener("click", () => setF(c.dataset.filter, true)));
    const h = location.hash.slice(1);
    if (h === "unrestricted" || h === "classic") setF(h, false);
  })();

  /* ===== canvas effects for the sale: champagne glitter drifting up behind a section, and fireworks over the New Year hero.
     Each runs only while its canvas is on screen and the tab is visible, draws at most 1.5× device pixels, and stays off for
     visitors who ask for reduced motion ===== */
  function canvasFx(cv, init, draw) {
    if (reduce || !cv || !cv.getContext) return;
    const g = cv.getContext("2d");
    if (!g) return;
    const st = { W: 0, H: 0, dpr: 1, g };
    let running = false, seen = false, last = 0;
    function size() {
      const r = cv.getBoundingClientRect();
      if (!r.width || !r.height) return;
      st.dpr = Math.min(1.5, window.devicePixelRatio || 1); st.W = r.width; st.H = r.height;
      cv.width = Math.round(st.W * st.dpr); cv.height = Math.round(st.H * st.dpr);
      init(st);
    }
    function frame(t) {
      if (!running) return;
      requestAnimationFrame(frame);
      const dt = last ? Math.min(.05, (t - last) / 1000) : 0;
      last = t;
      g.setTransform(st.dpr, 0, 0, st.dpr, 0, 0); g.clearRect(0, 0, st.W, st.H);
      draw(st, dt, t);
    }
    const run = () => { const want = seen && !document.hidden && !cv.hidden && cv.offsetParent !== null; if (want && !running) { running = true; last = 0; requestAnimationFrame(frame); } else if (!want) running = false; };
    new ResizeObserver(size).observe(cv);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(cv);
    document.addEventListener("visibilitychange", run);
    addEventListener("fdn:sale", run);
  }
  // glitter: about one speck per 16,000 px² (70 at most), rising slowly and turning, so each one catches the light now and then
  function glitter(cv) {
    const GOLD = ["#f6e6b8", "#e8c97a", "#fff7de", "#caa55a"];
    const speck = (st, y) => ({ x: Math.random() * st.W, y: y === undefined ? Math.random() * st.H : y, s: 1 + Math.random() * 2.2, v: 6 + Math.random() * 16, p: Math.random() * 6.28, w: 1 + Math.random() * 2.5, c: GOLD[Math.floor(Math.random() * 4)], a: .25 + Math.random() * .5 });
    canvasFx(cv, st => { st.list = Array.from({ length: Math.round(Math.min(70, st.W * st.H / 16000)) }, () => speck(st)); }, (st, dt) => {
      const g = st.g;
      for (const f of st.list) {
        f.y -= f.v * dt; f.p += f.w * dt; f.x += Math.sin(f.p * .5) * 6 * dt;
        if (f.y < -4) Object.assign(f, speck(st, st.H + 4));
        const turn = Math.abs(Math.cos(f.p));
        g.globalAlpha = f.a * (.35 + .65 * turn); g.fillStyle = f.c;
        g.fillRect(f.x - f.s / 2, f.y - f.s * turn / 2, f.s, Math.max(.4, f.s * turn));
      }
      g.globalAlpha = 1;
    });
  }
  // fireworks: a shell climbs, bursts into a ring of sparks that slow, fall and fade; a new one every 1.4 to 2.6 seconds,
  // three in the air at most, in champagne with now and then a white or a soft rose
  function fireworks(cv) {
    const TONES = [["#f6e6b8", "#e8c97a"], ["#ffffff", "#e8c97a"], ["#f6e6b8", "#f1b7a6"]];
    canvasFx(cv, st => { st.shells = st.shells || []; st.sparks = st.sparks || []; st.next = st.next || 600; }, (st, dt) => {
      const g = st.g;
      st.next -= dt * 1000;
      if (st.next <= 0 && st.shells.length + (st.sparks.length ? 1 : 0) < 3) {
        st.next = 1400 + Math.random() * 1200;
        const x = st.W * (.18 + Math.random() * .64), top = st.H * (.12 + Math.random() * .3);
        st.shells.push({ x, y: st.H + 10, ty: top, v: Math.max(260, (st.H + 10 - top) * 1.6), tone: TONES[Math.random() < .7 ? 0 : Math.random() < .5 ? 1 : 2] });
      }
      st.shells = st.shells.filter(s => {
        s.y -= s.v * dt;
        g.globalAlpha = .9; g.fillStyle = s.tone[0];
        g.fillRect(s.x - 1, s.y, 2, 7);
        if (s.y > s.ty) return true;
        const n = Math.round(42 + Math.random() * 22), sp = 70 + Math.random() * 60;
        for (let i = 0; i < n; i++) {
          const a = i / n * 6.2832 + Math.random() * .1, v = sp * (.55 + Math.random() * .45);
          st.sparks.push({ x: s.x, y: s.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, fade: .45 + Math.random() * .35, c: s.tone[i % 2] });
        }
        return false;
      });
      st.sparks = st.sparks.filter(p => {
        p.vx *= 1 - 1.6 * dt; p.vy = p.vy * (1 - 1.6 * dt) + 42 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.life -= p.fade * dt;
        if (p.life <= 0) return false;
        g.globalAlpha = Math.min(1, p.life * 1.4); g.fillStyle = p.c;
        g.fillRect(p.x - 1, p.y - 1, p.life > .5 ? 2.2 : 1.6, p.life > .5 ? 2.2 : 1.6);
        return true;
      });
      g.globalAlpha = 1;
    });
  }

  /* ===== fabric colour toggle (the 3D swatch listens in cloth.js) ===== */
  $$(".fab-toggle button").forEach(b => b.addEventListener("click", () => {
    $$(".fab-toggle button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    window.__fdnCloth = b.dataset.c;
    const nm = $("#fabName"); if (nm) nm.textContent = P[b.dataset.c] ? P[b.dataset.c].name : "";
    dispatchEvent(new CustomEvent("fdn:cloth", { detail: b.dataset.c }));
  }));

  /* ===== context cursor label (only over things you can drag or open) ===== */
  const cursor = $("#cursor");
  if (fine && !reduce && cursor) {
    let x = 0, y = 0, cx = 0, cy = 0, raf = 0;
    const loop = () => {
      cx += (x - cx) * .3; cy += (y - cy) * .3;
      cursor.style.translate = `${cx}px ${cy}px`;
      raf = Math.abs(x - cx) + Math.abs(y - cy) > .3 ? requestAnimationFrame(loop) : 0;
    };
    addEventListener("pointermove", e => {
      x = e.clientX; y = e.clientY;
      const t = e.target.closest && e.target.closest("[data-cursor]");
      const show = !!t && !document.documentElement.classList.contains("locked");
      if (show && cursor.textContent !== t.dataset.cursor) cursor.textContent = t.dataset.cursor;
      if (show && !cursor.classList.contains("on")) { cx = x; cy = y; }
      cursor.classList.toggle("on", show);
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    document.addEventListener("pointerleave", () => cursor.classList.remove("on"));
    addEventListener("scroll", () => cursor.classList.remove("on"), { passive: true });
  }

  /* ===== header: solid once you scroll, out of the way while you read down, back as you scroll up ===== */
  let lastY = 0, heroAt = 300;
  const heroEl = $("[data-hero]");
  const measureHero = () => { heroAt = heroEl ? heroEl.offsetTop + heroEl.offsetHeight * .6 : 300; };
  measureHero();
  new ResizeObserver(measureHero).observe(document.body);
  function onScroll(y) {
    const past = y > heroAt;
    if (past !== pastHero) { pastHero = past; pillState(); }
    hdr.classList.toggle("solid", y > 40);
    if (y > lastY + 4 && y > 300 && menu.hidden) hdr.classList.add("hide");
    else if (y < lastY - 4) hdr.classList.remove("hide");
    lastY = y;
    dispatchEvent(new CustomEvent("fdn:scroll", { detail: y }));
  }

  /* ===== story: CONFIDENTIAL → FIDENTIAL ===== */
  (function nameAnim() {
    const el = $("#nameAnim");
    if (!el) return;
    if (!("IntersectionObserver" in window)) { el.classList.add("go"); return; }
    new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) el.classList.add("go");
      else if (en.boundingClientRect.top > 0) el.classList.remove("go");   // scrolled back above it: show CONFIDENTIAL again
    }), { threshold: 1, rootMargin: "0px 0px -18% 0px" }).observe(el);
  })();

  /* ===== lenis + reveals ===== */
  let onFooter = () => {};
  if (window.Lenis && !reduce) {
    try {
      const lenis = new Lenis({ duration: 1.1, smoothWheel: true, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
      window.__lenis = lenis;
      lenis.on("scroll", e => { onScroll(e.scroll); onFooter(); });
      if (hasGsap) { gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
      else { const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
    } catch (e) { window.__lenis = null; }
  }
  if (!window.__lenis) addEventListener("scroll", () => { onScroll(scrollY); onFooter(); }, { passive: true });

  if (hasGsap && !reduce && "IntersectionObserver" in window) {
    // each block fades up once, when its top is 8% into the screen; cards in a row follow each other
    const io = new IntersectionObserver(es => {
      const ins = es.filter(e => e.isIntersecting).map(e => e.target);
      ins.forEach(el => io.unobserve(el));
      if (ins.length) gsap.to(ins, { y: 0, opacity: 1, duration: 1, ease: "expo.out", stagger: .08 });
    }, { rootMargin: "0px 0px -8% 0px" });
    $$("[data-reveal]").forEach(el => {
      // already on the first screen (a subpage's heading): no need to hide it and fade it in again
      if (el.getBoundingClientRect().top < innerHeight * .9 && !$("#loader")) return;
      gsap.set(el, { y: 40, opacity: 0 }); io.observe(el);
    });
    // the footer logo rises into place while the footer scrolls in
    const ftr = $(".ftr"), ftrLogo = $(".ftr-logo");
    if (ftr && ftrLogo) {
      let ftrIn = false;
      onFooter = () => {
        if (!ftrIn) return;
        const r = ftr.getBoundingClientRect();
        gsap.set(ftrLogo, { yPercent: 30 * (1 - Math.min(1, Math.max(0, (innerHeight - r.top) / Math.max(1, r.height)))) });
      };
      gsap.set(ftrLogo, { yPercent: 30 });
      new IntersectionObserver(([e]) => { ftrIn = e.isIntersecting; onFooter(); }).observe(ftr);
    }
  }

  /* ===== landing: a link to a pair (shop#blue-sky) opens it; a link to a section lands on it; #cart opens the bag ===== */
  function land(skip, quick) {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h === "cart") {
      history.replaceState(null, "", location.pathname + location.search);
      setTimeout(() => openCart(), skip ? 300 : quick ? 900 : 1500);
      return;
    }
    if (P[h] && pmEl && PAGE !== "unrestricted") { setTimeout(() => openProduct(h), skip ? 350 : quick ? 900 : 1500); }
    const dest = h && document.getElementById(h);
    if (dest && !dest.closest("[hidden]")) {
      // while it lands, the browser's scroll anchoring is off: on phones it could otherwise nudge the page off the section
      // as the reveals start. Without the loader, wait for the fonts first, then settle exactly on the section
      const root = document.documentElement, go = () => goTo("#" + dest.id, true);
      root.style.overflowAnchor = "none";
      if (skip) (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(go, 60));
      else setTimeout(go, quick ? 700 : 1300);
      setTimeout(() => { root.style.overflowAnchor = ""; }, (skip ? 0 : quick ? 700 : 1300) + 2200);
    }
  }

  /* ===== loader + intro (home only: the other pages open straight away) ===== */
  let introDone = false;
  function intro() {
    if (introDone) return;
    introDone = true;
    window.__fdnIntro = true;
    dispatchEvent(new Event("fdn:intro"));
    if (!hasGsap || reduce) return;
    const lines = $$("[data-intro-lines] .ln > span");
    if (lines.length) gsap.from(lines, { yPercent: 110, duration: 1.1, stagger: .07, ease: "expo.out" });
    const bits = $$("[data-intro]");
    if (bits.length) gsap.from(bits, { y: 24, opacity: 0, duration: .9, stagger: .06, delay: .15, ease: "expo.out", clearProps: "transform,opacity" });
  }
  const ld = $("#loader");
  if (!ld) { intro(); land(true, true); }
  else {
    const pct = $("#ldPct"), con = $("#ldCon");
    const t0 = performance.now();
    let seen = false;
    // the full intro plays once a day; visitors back within 24 hours get the quick version
    try { seen = Date.now() - (+localStorage.getItem("fdn_intro") || 0) < 864e5; localStorage.setItem("fdn_intro", String(Date.now())); } catch (e) {}
    // visitors from an ad, or inside the Facebook or Instagram app, get the quick intro too: they came for the offer
    const fromAd = /[?&](utm_[a-z]+|fbclid|gclid)=/i.test(location.search) || /FBAN|FBAV|FB_IAB|Instagram/i.test(navigator.userAgent);
    // arriving from another page of this site: no loader at all (the head script hid it before the first paint)
    const skip = document.documentElement.classList.contains("nold");
    const quick = seen || fromAd || skip;
    const minT = skip ? 0 : quick ? 350 : 900, maxT = skip ? 0 : quick ? 1400 : 2000;
    let heroReady = !!window.__heroReady || !$("#hx"), finished = false;
    addEventListener("fdn:heroready", () => { heroReady = true; });
    const finishLoader = () => {
      if (finished) return;
      finished = true;
      land(skip, quick);
      if (skip) { ld.style.display = "none"; intro(); return; }
      con.classList.add("strike");
      const end = () => {
        if (hasGsap && !reduce) {
          // CON folds away and FIDENTIAL slides to the centre. Transforms and clipping only, so nothing moves in layout (no layout shift)
          const half = con.offsetWidth / 2;
          gsap.timeline()
            .fromTo(con, { x: 0, clipPath: "inset(0% 0% 0% 0%)" }, { x: half, clipPath: "inset(0% 100% 0% 0%)", duration: .7, ease: "expo.inOut" })
            .to("#ldFid", { x: -half, duration: .7, ease: "expo.inOut" }, 0)
            .to(ld, { clipPath: "inset(0 0 100% 0)", duration: .85, ease: "expo.inOut", onStart: intro }, "+=.1")
            .set(ld, { display: "none" })
            .timeScale(quick ? 1.5 : 1);   // the quick intro plays the same moves faster
        } else { ld.style.display = "none"; intro(); }
      };
      setTimeout(end, quick ? 250 : 500);
    };
    (function tick() {
      const el = performance.now() - t0;
      const target = heroReady ? 100 : Math.min(92, el / 25);
      const cur = parseInt(pct.textContent, 10) || 0;
      const next = Math.min(100, Math.ceil(cur + (target - cur) * .2));
      pct.textContent = String(next).padStart(3, "0");
      if ((next >= 100 && el > minT) || el > maxT) { pct.textContent = "100"; finishLoader(); return; }
      requestAnimationFrame(tick);
    })();
  }

  renderCart();
  setView("bag");
})();

# FIDENTIAL website

Static site for https://www.fidential.shop, hosted on Vercel. There is no build step and no backend. Orders go out on WhatsApp, and reviews go through Formspree.

## Pages
| Page | File | Address | What's on it |
|---|---|---|---|
| Home | `index.html` | `/` | The UNRESTRICTED hero (an interactive "stretch test" with the three colourways, see The home hero), with the New Year Sale card beside it. Then two doors (UNRESTRICTED and the New Year Sale), the range (all six pairs), the fabric, the gallery, the fit finder, the story and how ordering works. |
| Shop | `shop.html` | `/shop` | All six pairs in one place, in two groups (UNRESTRICTED and the classic range), with filter chips, the size chart (`/shop#sizes`) and how ordering works. |
| UNRESTRICTED | `unrestricted.html` | `/unrestricted` | The drop's own page: the product (colour, photos, size and order), the New Year kit builder (during the sale), the spec sheet, the lookbook, the size chart and fit notes, and a closing section. |
| New Year Sale | `new-year.html` | `/new-year` | The offer (buy 2 UNRESTRICTED, get 1 classic pair free), the countdown and the eight sale days, the kit builder (`#kit`), how the offer works and every pair (`#sale-shop`). |
| Reviews | `reviews.html` | `/reviews` | Published reviews and the review form. |

`404.html` is the "page not found" page, with links to the shop, UNRESTRICTED and home.

## Files
The site is the whole repo: Vercel publishes it as it is. File paths in this README start from the repo folder.
- `store.js`: the shop settings every page reads: products, prices, stock, the size chart, the sale, the drop, the gallery, the WhatsApp number and the published reviews (see Editing the shop).
- `site.js`: the script for every page (cards, bag and checkout, product window, the sale, the drop page, the fit finder, the gallery, links and redirects).
- `cloth.js`: the 3D fabric on the home page. It loads Three.js only when a visitor scrolls near the fabric section.
- `site.css`: the styles for every page.
- `img/`: photos, cut-outs, the white logo, link-preview images, the square logo for search engines (`logo-512.png`) and app icons. `img/unrestricted/` holds the UNRESTRICTED photos.
- `fonts/`: the three typefaces (Archivo, Black Ops One and Geist Mono), from Google Fonts under the SIL Open Font License.
- `vendor/`: the libraries the site runs on: Three.js for the 3D fabric, GSAP for animation and Lenis for smooth scrolling.
- `favicon.ico`, `favicon.svg`, `apple-touch-icon.png`, `site.webmanifest`: browser and phone icons.
- `robots.txt`, `sitemap.xml`: these tell search engines what to index.
- `vercel.json`: hosting settings for Vercel (see Hosting). `cleanUrls` serves `shop.html` at `/shop`, and so on.

Next to this README, `.gitignore` keeps Finder's `.DS_Store` files and Vercel's local `.vercel` folder out of GitHub, and `.vscode/settings.json` points VS Code's Live Server at the repo folder.

### Header, menu and footer
They're written out in each of the five pages. A change to a link or a label there goes in all five files: search for the old text and replace every match.

### Links between pages
Links are written as file names (`shop.html`, `index.html#fabric`), so they work in Live Server on your computer. On fidential.shop and on Vercel previews, the script rewrites them to clean addresses (`/shop`, `/#fabric`) as the page loads, so visitors never see `.html`.

### Old links still work
Ads, posts and bookmarks made before the pages were split still land in the right place. The address keeps its `utm_…` tracking.
- `/#sale`, `/#christmas` and `/#new-year` open `/new-year`, and `/#pairs` and `/#kit` open its kit builder (`/new-year#kit`).
- `/christmas` (the old sale page, now deleted) is sent on to `/new-year` by a redirect in `vercel.json`.
- `/#unrestricted` opens `/unrestricted`, and `/#field-olive` (or another UNRESTRICTED colour) opens that colour there.
- `/#shop` opens `/shop`, and `/#blue-sky` (or another classic pair) opens that pair in the shop.
- `/#reviews` opens `/reviews`, and `/#floor` opens the gallery.

## Reviews (Formspree)
Reviews have their own page, `reviews.html` (`https://www.fidential.shop/reviews`), linked from the menu, the footer and the review stars on the product cards. Customers review in four steps: **Rate → Fit → Review → Send**. They pick the pair, tap a star rating, and can add their size, fit and highlights. Then they write the review and choose whether it's a **public review** or **private feedback**. A hang tag beside the form fills in live as they type, and gets stamped "Received" when the review is sent. Drafts are saved on the customer's device until they send.

### Setup
The site is connected to the Formspree form `meaalldw` (`https://formspree.io/f/meaalldw`), set as `formspree: "meaalldw",` in `store.js`. To use a different form later, replace that ID. The full endpoint URL works too.

In the Formspree dashboard:
1. In the form's **Settings → Spam protection**, make sure **reCAPTCHA is off**. The site sends reviews without leaving the page, and Formspree's reCAPTCHA doesn't support that. A hidden honeypot field (`_gotcha`) and Formspree's own spam filter still block bots.
2. Once the site is live, restrict the form to your domain (`fidential.shop`) in the form settings. Other websites then can't post to it. Local tests from Live Server stop working after that, which is expected.
3. Send a test review and check your inbox.

If the ID is ever removed, or Formspree can't be reached, the review opens in WhatsApp already written out. No review is lost.

The free plan allows 50 submissions a month and keeps them in the dashboard for 30 days. The emails stay in your inbox.

### What arrives
Each email has the pair, rating, headline, review, size, fit, highlights, name, email (if given) and order number (if given). The subject line starts with the stars, e.g. `★★★★★ Review: Black Panther, from Kavindu Perera`. Reply to the email to answer the customer when they gave an address.

### Publishing a review on the site
Public reviews include a line called `website_entry`:

```
{"product":"black-panther","rating":5,"title":"My go-to gym shorts","text":"…","name":"Kavindu P.","size":"M","fit":"True to size","date":"2026-10-31","verified":false},
```

1. Copy the line exactly as it is. Paste it inside `published: [ … ]` in `store.js`, one review per line.
2. If the order number matches a real order, change `"verified":false` to `"verified":true`. The review then shows a "Verified order" badge.
3. Publish the change (see Hosting).

When the first review is published, the reviews wall appears on the reviews page by itself. It shows the average score, the star breakdown, a fit summary, filters by pair, and the review cards, and the page's heading line shows the score. Star ratings also appear on the product cards and in the product window (each opens the reviews page on that pair, e.g. `/reviews?pair=blue-sky`), and the ratings are added to the search-engine data.

Only publish real reviews from customers who chose "Public review". You can fix typos, but keep the meaning. Leave private feedback unpublished.

**Tip:** after a delivery, send the customer `https://www.fidential.shop/reviews`. The link opens the review page. If they ordered from the same phone, the pair, size and order number are filled in for them.

## Social links
Instagram (`@fidential_official`) and Facebook appear in the footer, the menu, the UNRESTRICTED page and the thank-you screen after a review, and in the search-engine data at the top of `index.html`. To change a link, search all five pages for `instagram.com/fidential_official` or `facebook.com/profile.php` and replace every match.

## Editing the shop
Open `store.js` (every page reads it):

```js
window.FDN_STORE = {
  whatsapp: "94779313890",   // WhatsApp number: country code + number, no "+" or spaces
  sizes: { S: { waist: "28–30", length: "15" }, M: { waist: "32–34", length: "15.5" }, L: { waist: "36–38", length: "16" } },
  lines: {
    unrestricted: { name: "UNRESTRICTED", product: "Active Short" },
    classic:      { name: "Classic", product: "Gym Short" }
  },
  products: {
    "unmarked-stone": { line: "unrestricted", ..., price: 3900, stock: null },
    "field-olive":    { line: "unrestricted", ..., price: 3900, stock: null },
    "cipher-slate":   { line: "unrestricted", ..., price: 3900, stock: null },
    "black-panther":  { line: "classic", ..., price: 2900, stock: { S: 26, M: 0, L: 0 } },
    "blue-sky":       { line: "classic", ..., price: 2900, stock: { S: 7,  M: 0, L: 0 } },
    "shadow-beige":   { line: "classic", ..., trim: "#d2b8a2", badge: "New", price: 2900, stock: { S: 0, M: 19, L: 12 } }
  },
  sale: { ... },     // see The New Year Sale
  drop: { ... },     // see The UNRESTRICTED drop
  gallery: [ ... ],  // see Gallery and lookbook
  reviews: { formspree: "meaalldw", published: [ ... ] }
};
```

- **WhatsApp number**: change `whatsapp`. Also update the number written in the pages (search all five for `+94 77 931 3890` and `wa.me/94779313890`) and the `telephone` in the search-engine data at the top of `index.html`.
- **Prices**: change `price` (in LKR: 3900 for UNRESTRICTED, 2900 for the classic range). The cards, the range, the product window, the UNRESTRICTED page, the bag and the WhatsApp message all read from it. The search-engine data is plain text, so update it too: `shop.html` for the classic range, `unrestricted.html` for UNRESTRICTED. Search for the old price (`2900` or `3900`).
- **Stock**: change `stock`. Sizes at 0 show as sold out, 1 shows "Last one", and 5 or fewer show "Low stock". Customers can't add more than the stock number. `stock: null` means every size is available. If a whole pair sells out, also change its `"availability"` in the search-engine data (`shop.html` or `unrestricted.html`) to `"https://schema.org/OutOfStock"`. The fit finder lists which colours have the size it recommends, and a visitor whose saved bag holds a size that has since sold out gets a short "Bag updated" notice.
- **Photos**: each pair's `images` list holds its product photos. The first is the card picture, the second shows on hover, and the product window shows them all. Every photo shows as a 4:5 portrait, and each comes in two sizes: `name.webp` at 1000 × 1250 px and `name-sm.webp` at 600 × 750 px. Phones load the small one when it's sharp enough. Save both as WebP under 100 KB, and when a photo changes, give it a new file name, since browsers keep images for a day. Also update the photo lists in `sitemap.xml` and in the search-engine data in `shop.html`.
- **"New" label**: `badge: "New"` puts a small label on a card. Delete it when the pair is no longer new.
- **Two-tone pairs**: `trim` is the second colour (Shadow Beige's beige waistband and side panels). It splits the colour dot and adds the waistband to the fabric scene.
- **Size chart**: `sizes` is the one chart every pair uses, UNRESTRICTED and classic alike (inches: S waist 28–30 and length 15, M 32–34 and 15.5, L 36–38 and 16). The fit finder on the home page, the charts on the shop and UNRESTRICTED pages, the size buttons and the product window's size guide all read it. If a line is ever cut differently, give it its own `sizes` inside `lines` and it uses that instead. The chart is also written into the fit finder in `index.html` (for search engines and for the moment before the script runs), so after changing a measurement, search `index.html` for the old number (for example `15.5`) and update it there too.
- **Adding a pair**: add an entry to `products` (with `line`, its photos in `img/` and their `-sm` versions). The cards, range, shop, bag, product window and review form pick it up by themselves. A few places are written out by hand, so search for an existing pair (for example `cipher-slate`) and copy each one: the fabric buttons on the home page, the fabric colour in `cloth.js` (`COLORS`), the footer Shop links, the search-engine data in `shop.html` (or `unrestricted.html`) and `sitemap.xml`.

### Gallery and lookbook
- **The home page gallery** ("Made for the work"): the photos go round in the order of `gallery` in `store.js`. To add one, crop it to 4:5 (800 × 1000 px WebP is plenty), put it in `img/` (or `img/unrestricted/…`), and add a line: the file, the pair it shows and a short description. Studio shots belong in a pair's `images`, and gym and lifestyle shots in `gallery`.
- **The UNRESTRICTED lookbook** (on `/unrestricted`) is written into `unrestricted.html`: eight `<figure class="lk">` blocks inside `id="lookbook"`. To add a photo, copy one block and change the file name, the description and the caption.

## The UNRESTRICTED drop
UNRESTRICTED is the FIDENTIAL Active Short in Unmarked Stone, Field Olive and Cipher Slate. It went live on Tuesday 15 December 2026 at 6:00 PM. Every page points to it: the first menu link, the home hero ("Out now"), a door on the home page, the shop's first group and a door on the New Year Sale page.

### Price and ordering
Each colourway costs Rs. 3,900 (`price: 3900` in `store.js`). It goes in the bag like the classic range: pick a colour and size on `/unrestricted` (or tap a size on a card) and **Add to bag**, then check out with one WhatsApp message. During the New Year Sale, every two UNRESTRICTED pairs in the bag bring one classic pair free (see The New Year Sale).

The search-engine data in `unrestricted.html` lists the three colourways as products (SKUs `FDN-UR-STN`, `FDN-UR-OLV` and `FDN-UR-SLT`) with price and stock, so Google can show the price. Keep it in step with `store.js` (see Prices above).

If a colour ever needs to go back to orders by message only, set its `price` to `null`: its cards then say "New drop", it stays out of the bag and the sale, and **Order on WhatsApp** opens a message with the colour and size written in.

### The home hero
The first screen of the home page is a stretch test of the fabric:
- **The word stretches.** Each letter of UNRESTRICTED widens toward the pointer (or a finger) and springs back when it leaves. The line keeps its length, so the letters around it squeeze up to make room. A click or a tap sends a ripple through the word, and a meter in the top line reads how far it's stretched. On laptops left alone, a slow wave runs through it now and then.
- **It opens squeezed.** As the loader lifts, the word is pressed into the middle, then released from the centre out, overshoots and settles, while each letter fills in white behind a scan line.
- **Laptops:** a frame locks onto the colourway under the pointer, with a tag giving its code, colour and price (decoding in like a file), and the other two step back into the dark. A click opens that colour on `/unrestricted`. A soft light follows the pointer, and the word and the models lean with it.
- **Phones:** one colourway at a time. They take turns every few seconds; a tap, a sideways swipe or the ticks switch, and each switch sends a wave through the word. The colour's name under the photo links to it.
- **The word never covers a face.** The centre model stands in front of the word and the two side models behind it (each model is moved on its own; moving them as one group would put all three behind the word). On phones the head starts just under the top line.
- Everything moves with transforms only, so nothing else on the page shifts, and the animation stops when nothing is moving. For visitors who ask their device for reduced motion, the word stays still and the frame jumps rather than glides.

The code is `homeHero` in `site.js`, the styles are under "HOME: the first screen" in `site.css`, and the price in the hero's status line comes from `store.js`.

### Photos
`img/unrestricted/stone|olive|slate|duo/`:
- Product photos: named by colour and pose (`field-olive-front.webp`), each with its `-sm` version (see Photos above).
- Cut-outs for the home hero: the models cut out from the studio backdrop, `…-cut-800.webp` and `…-cut-1600.webp`, set as `cut` on each colour in `store.js`. They stop at the shin, so no socks show.
- Lifestyle shots (`duo/`): the gallery, the home door and the closing section. Black isn't an UNRESTRICTED colour, so the black tanks in these shots are styling only.

**Meta Pixel:** UNRESTRICTED pairs go through the bag, so they send **AddToCart** and **InitiateCheckout** like the classic range.

## The New Year Sale
The sale is set in `store.js`:

```js
sale: {
  name: "New Year", starts: "2026-12-31T00:00:00+05:30", ends: "2027-01-08T00:00:00+05:30", dates: "31 Dec – 7 Jan",
  offer: { buy: 2, of: "unrestricted", get: 1, free: "classic" }
},
```

It runs for eight days, from Thursday 31 December at 12:00 AM until the end of Thursday 7 January, Sri Lanka time, with New Year's Eve on the first day. `ends` is midnight at the start of 8 January.

**The offer:** for every 2 UNRESTRICTED pairs in the bag, 1 classic pair (Black Panther, Blue Sky or Shadow Beige) is free. It repeats: 4 UNRESTRICTED bring 2 free classic pairs, 6 bring 3, and so on. The bag works it out by itself, so there's no code to type. Every price stays as it is, and the free pair comes off the total. For example:

| In the bag | Regular | With the offer |
| --- | --- | --- |
| 2 UNRESTRICTED + 1 classic | Rs. 10,700 | Rs. 7,800 (the classic is free) |
| 4 UNRESTRICTED + 2 classic | Rs. 21,400 | Rs. 15,600 (both classics free) |
| 2 UNRESTRICTED + 2 classic | Rs. 13,600 | Rs. 10,700 (one classic free) |
| 3 UNRESTRICTED + 1 classic | Rs. 14,600 | Rs. 11,700 (the third UNRESTRICTED waits for a fourth) |
| 1 UNRESTRICTED + 1 classic | Rs. 6,800 | Rs. 6,800 (one more UNRESTRICTED makes the classic free) |

In `offer`, `buy` and `get` set the numbers, `of` is the line customers buy and `free` is the line that comes free (the line names are the keys of `lines` in `store.js`). If the classic pairs ever have different prices, the cheapest one goes free first. The code is `priceOf` in `site.js`, which the bag, the WhatsApp message, the kit builder and the sample order on the home page all use.

### How customers get it
- **The kit builder** (on `/new-year#kit`, and on `/unrestricted#kit`): two UNRESTRICTED slots and a free classic slot, each with its colours and sizes. "Your size" sets all three at once, and if a classic colour doesn't have that size, it switches to one that does and says so (Black Panther and Blue Sky have only S, Shadow Beige M and L). It shows the kit's worth (Rs. 10,700), what it costs (Rs. 7,800) and the saving. **Add the kit to bag** puts all three pairs in the bag and opens it. Before the sale it offers **Send this kit on WhatsApp** instead, which sends the kit to the shop so the customer can order it once the sale opens.
- **The bag:** a pair made free says "Free" with its price struck through, and a "New Year Sale · 1 classic free" line shows the saving above the total. When the bag has earned a free pair but doesn't hold one, it shows "Pick your free classic pair" with the classic pairs and their sizes in stock: one tap adds it. With one UNRESTRICTED (or classic pairs and no UNRESTRICTED) it says how many more UNRESTRICTED make a classic free, with buttons to add them.
- **Anywhere else:** a pair can be added from a card, the product window or `/unrestricted` as usual; the bag still counts the offer.

### The WhatsApp message
Each line says what that pair costs, so the order is clear in the chat:

```
1. UNRESTRICTED Unmarked Stone (UR/STN) — Size M × 1 — LKR 3,900
2. UNRESTRICTED Field Olive (UR/OLV) — Size M × 1 — LKR 3,900
3. Shadow Beige (Black/Beige) — Size M × 1 — FREE

Items: 3
Subtotal: LKR 10,700
New Year Sale (Buy 2 UNRESTRICTED, get 1 classic free): −LKR 2,900
*Total: LKR 7,800*
```

A line that is partly free reads `LKR 2,900 + 1 FREE`. If the customer earned a free pair but didn't pick one, the message adds "Free classic pair still to choose: 1 (please help me pick)", so you can settle it in the chat.

### Where it shows
- **Its own page**, `/new-year`: a split-flap board that flips 2026 to 2027, "Buy 2. Get 1 free.", the countdown, a ticket with the two UNRESTRICTED pairs and the free classic, the eight sale days in one row (New Year's Eve and New Year's Day marked, the days gone crossed off), the kit builder, how it works in three steps, and every pair with its offer tag.
- **Everywhere else, in champagne gold:** a "New Year Sale" link in the menu, the card beside the home hero ("Buy 2 · Get 1 free" and the time left), a door on the home page, the chip on the shop page, a tag on every pair ("Buy 2 · Get 1 free" on UNRESTRICTED, "Free with 2 UNRESTRICTED" on the classic pairs; shorter on the home range), a line under the price on `/unrestricted` and in the product window, a kit section on `/unrestricted`, a band on the reviews page, the bag, and a "Happy New Year from the FIDENTIAL team" line in the footer.
- **The New Year look:** midnight blue, champagne gold and a little firework light. Fireworks burst behind the top of the New Year page, and gold glitter drifts up there, on the home card and on the reviews band. They're drawn by `fireworks()` and `glitter()` in `site.js`, only while on screen and while the tab is open, and stay off (like the flipping year) for visitors who ask their device for reduced motion. The colours are `--sale`, `--sale-soft` and `--night` in `site.css`.

### It switches on its own, by Sri Lanka time
- **Before `starts`:** a teaser, with the dates, a countdown to the start, "Get it first on WhatsApp", "Add to calendar" and the kit builder (to save a kit on WhatsApp). Prices stay as they are and nothing is free yet; the cards carry a "New Year Sale · 31 Dec" tag, and the bag notes that the offer starts on the 31st and comes off by itself.
- **From `starts` until `ends`:** the sale is live, as above.
- **After `ends`:** the menu link, the home card and door, the shop's sale chip, the tags, the kit sections, the reviews band and the footer line disappear, and the bag stops giving free pairs. The New Year page says the sale has ended and points to the shop.

To check each state before it happens, open a local or Vercel preview address with `?sale=teaser`, `?sale=live` or `?sale=off` on the end (for example `http://127.0.0.1:5500/new-year.html?sale=live`). This doesn't work on fidential.shop itself, so customers can't switch the sale on early.

How each page shows the right state: `store.js` loads in the `<head>`, and a short script beside it marks the page with the current state (`<html data-sale="teaser">`) before anything is drawn. `site.css` then shows only that state's parts. Each part names its states in `data-when` (for example `data-when="teaser live"`), so nothing appears late or jumps. A page left open moves on by itself at midnight. If you add something that belongs to one state, give it `data-when` and leave out `hidden`.

The figures in the pages (the kit's worth and price, the saving, the bag, the message) follow `store.js` by themselves. If you change the offer, the dates or the name, also change the places written by hand: the titles, descriptions and keywords at the top of `new-year.html` and `index.html`, the `og:description` of `unrestricted.html`, the headings and dates in `new-year.html` (the script rewrites the calendar and the dates as each page opens, but keep the files in step for search engines and link previews), and the preview pictures `img/og-newyear.jpg` and `img/og-home.jpg` (both show the offer).

The search-engine data in `shop.html` and `unrestricted.html` keeps the regular prices: the offer gives a pair free rather than lowering a price, so there is nothing to change there before or after the sale.

### After the sale (from 8 January)
The site handles the switch by itself. Tidy up when convenient:
1. **Descriptions:** in the `<head>` of `index.html`, take the New Year Sale wording out of the description, the keywords ("New Year sale Sri Lanka", "buy 2 get 1 free gym shorts", in the `<meta name="keywords">` line and in the search-engine data), the `og:description` and the `og:image:alt` lines; in `unrestricted.html`, out of the `og:description` line; in `shop.html`, out of the `og:image:alt` line.
2. **Link preview:** `img/og-home.jpg` (used by the home page and the shop) has a New Year card on the right. Point `og:image` in `index.html` and `shop.html` at `img/og-unrestricted-live.jpg`, the same picture without it.
3. **The New Year page:** keep it for a while (old ads and posts still land there, and it points them to the shop). When it's no longer needed, delete its `<url>` block from `sitemap.xml`. Later you can delete `new-year.html`, `img/og-newyear.jpg` and its links in the five pages.
4. Publish, then refresh the previews in Facebook's Sharing Debugger.

The sale code itself can stay. It does nothing after `ends`. The next "buy some, get some free" sale only needs new values in `sale` in `store.js` and the hand-written places above. The bag no longer does percentage discounts (the Christmas Sale's 20% off); that code is in the GitHub history, in the commits before the New Year Sale, if a percentage sale comes back.

## Running Meta ads (Facebook and Instagram)
- **Where to send people:**
  - The drop: `https://www.fidential.shop/unrestricted`, or one colour with `#unmarked-stone`, `#field-olive` or `#cipher-slate` on the end.
  - The sale: `https://www.fidential.shop/new-year` (`#kit` jumps to the kit builder, `#sale-shop` to the pairs). `https://www.fidential.shop/unrestricted#kit` opens the kit on the drop's page.
  - Everything: `https://www.fidential.shop/shop`, or one classic pair with `#black-panther`, `#blue-sky` or `#shadow-beige` on the end (opens that pair).
  - The home page leads with the drop and shows the sale beside it.
  - Ads made earlier with `/#sale` or `/#black-panther` still work (see Old links still work).
- **URL parameters:** in the ad's *Tracking → URL parameters*, add `utm_source=meta&utm_medium=paid&utm_campaign=unrestricted` (change the campaign name per campaign). The site remembers it for 7 days and adds it to the end of the WhatsApp order ("Sent from the FIDENTIAL website (ref: meta · unrestricted)"), so you can count which orders came from which ad. Visitors from a plain Facebook or Instagram link show as "ref: facebook · instagram".
- **Speed:** visitors from an ad, and anyone inside the Facebook or Instagram app, get the short intro, and every page connects to Meta's servers early so the pixel counts landing page views even from people who leave quickly.
- **Pixel events** (dataset "FIDENTIAL Website"): PageView, ViewContent (a product window opens), AddToCart, InitiateCheckout (the bag's order is sent to WhatsApp, with its value in LKR), Lead ("Get it first on WhatsApp" before a sale) and Contact ("Chat on WhatsApp" in the footer, or an order for a pair with no price). Every pair now checks out through the bag, so optimise sales campaigns, for the drop or the sale, for InitiateCheckout.
- **Domain verification:** if Events Manager asks you to verify `fidential.shop`, use the DNS TXT option (GoDaddy → DNS → Add New Record, type TXT), the same way as Google Search Console.

## How checkout works
The bag runs in three steps:
1. **Bag**: change quantities or remove items, then "Check out".
2. **Details**: optional name, phone, city, address and note, plus an order summary. "Send order on WhatsApp" opens `https://wa.me/<number>?text=…` with the order number, items, sizes, quantities, total and any details already written. If the bag changes after an order was sent, the next one gets a new order number.
3. **Sent**: confirms the order is waiting in WhatsApp, with options to open it again, copy the order text, edit the order or start a new one.

"Buy now" on a product adds it and jumps straight to step 2. The customer taps send in WhatsApp. Delivery charges and payment are confirmed in the chat. The bag is shared by all the pages.

## Search engines (SEO)
Already in place:
- **Each page has its own** title, description, canonical address and link preview:
  - Home and shop: `img/og-home.jpg` (the drop, with a New Year Sale card on the right: "Buy 2 · Get 1 free").
  - UNRESTRICTED: `img/og-unrestricted-live.jpg`.
  - New Year Sale: `img/og-newyear.jpg` ("Buy 2. Get 1 free.", the dates, and a ticket with two UNRESTRICTED pairs and the free classic: Rs. 7,800 instead of Rs. 10,700).
  - Reviews: `img/og.jpg`.
- **Words people search for:** the titles, descriptions, headings and photo descriptions use the words customers type: gym shorts, active shorts, workout and training shorts, Sri Lanka, buy online, and on the sale page New Year sale and buy 2 get 1 free. Each page also has a `<meta name="keywords">` line listing them (Google doesn't rank on that line by itself, so keep the words in the visible text too). If the shorts are made for men, adding "men's" ("men's gym shorts") to the home and shop titles would match many more searches; it's left out because the site doesn't say so yet.
- **Search-engine data (schema.org):** the brand as an online store serving Sri Lanka, its Instagram, Facebook and WhatsApp, and the website on the home page. Each other page has its breadcrumbs. The shop page lists the classic pairs and the UNRESTRICTED page its three colourways, with price and stock. They keep the regular prices during the New Year Sale, since the offer gives a pair free rather than lowering a price. Review stars are added once reviews are published.
- **`sitemap.xml`** lists the five pages with their photos. **`robots.txt`**, favicons and app icons are in place too.

After publishing:
1. **Google Search Console** (https://search.google.com/search-console): resubmit `https://www.fidential.shop/sitemap.xml` under **Sitemaps**. (First time: add `fidential.shop` as a **Domain** property, and add the TXT record Google gives you in GoDaddy under **DNS → DNS Records → Add New Record**, type TXT, name `@`.)
2. **Link previews:** paste each page into Facebook's Sharing Debugger (https://developers.facebook.com/tools/debug/) and click **Scrape Again**: `https://www.fidential.shop/`, `/shop`, `/unrestricted` and `/new-year`. Facebook, Instagram and WhatsApp then show the new previews.
3. **Socials:** put `fidential.shop` (or `fidential.shop/unrestricted` while the drop is new) in the Instagram and Facebook bios.
4. **Optional, Google Merchant Center:** free product listings in Google Shopping. It asks for delivery and return details.
5. When a page changes a lot, update its `<lastmod>` in `sitemap.xml`.

## Moving between pages
- The bag and the ad reference carry across all the pages.
- Moving between pages is a short cross-fade in browsers that support it (Chrome, Edge, Safari 18.2+). The intro loader plays only on the home page, and a visitor coming from another page of the site skips it.
- Previewing a sale state (`?sale=live` and so on) carries over when you follow a link between pages.

## Speed
- Fonts and libraries are served from the site itself (`fonts/`, `vendor/`), so the first screen needs no other servers. Browsers keep them for a year. That's safe because each file name includes its version: to update a library, add the new version under its own name and change the reference in the pages.
- Product photos come in two sizes, so phones download the smaller one when it's sharp enough. Photos further down the page load as they come near.
- The 3D fabric (and Three.js) loads only when a visitor scrolls near it.
- The full intro plays once a day. Visitors back within 24 hours get the quick version.
- Nothing on the pages jumps while they load (layout shift 0 on every page, in each sale state, on a phone and a laptop): images have their sizes set, the sale's offer and calendar are written into the New Year page, the sale state is set before the first frame, and the room for the cards and sizes is kept while the script draws them.
- Scrolling holds 60 frames a second on every page, even on a phone slowed down four times. The fireworks, the glitter and the hero's idle wave run only while they're on screen.

Lighthouse on a local copy without compression (Vercel compresses, so the live site does a little better), 29 December 2026, mobile: Performance 88 (home), 90 (shop), 87 (UNRESTRICTED) and 90 (New Year Sale); reviews scored 94–95 on 18 December. Accessibility, Best Practices and SEO were 100 on every page tested. On the home page, the hero's intro animation is what holds Performance below 90 on phones. Google's PageSpeed Insights varies a few points between runs.

## Hosting (GitHub → Vercel, domain at GoDaddy)
The code is in the GitHub repository `ionikcollectives/Fidential`. Vercel publishes it at **https://www.fidential.shop**, and the domain is registered at GoDaddy.

- `vercel.json` turns on clean addresses (`/shop` for `shop.html`) and adds basic security headers. It lets browsers keep images for a day, and the fonts and libraries for a year. After you replace a photo, a returning visitor can see the old one for up to a day.
- Vercel serves `404.html` for any address that doesn't exist, and sets up HTTPS by itself.
- Vercel's free Hobby plan is for non-commercial use only. Selling products counts as commercial, so the project needs the Pro plan.

### First-time setup
1. In Vercel, choose **Add New → Project** and import the `Fidential` repository. Connect your GitHub account if asked.
2. Leave **Root Directory** as it is (the repo itself) and **Framework Preset** on **Other**, with no build command.
3. Click **Deploy**, then add the domain (see Domain settings).

### Publish an update
Make the change, then in GitHub Desktop write a short summary, click **Commit to main**, then **Push origin**. Vercel publishes it in about a minute.

Vercel keeps earlier versions. To undo an update, open the project's **Deployments** tab, find the previous version and choose **Instant Rollback** from its menu.

You can also publish without GitHub, from a terminal opened in the repo folder: run `npx vercel login` once, then `npx vercel --prod` for each update.

### Domain settings
In Vercel, the project's **Settings → Domains** page should show:
- `www.fidential.shop`: connected to Production.
- `fidential.shop`: redirects to `www.fidential.shop`.

The `www` address is the main one, and it's how Vercel is set up now. The canonical tags, sitemap, `robots.txt`, link previews and search-engine data all use it. If you ever swap the two in Vercel, also replace `https://www.fidential.shop` with `https://fidential.shop` in those files, and update the address check in `site.js` (search for `fidential`), so search engines aren't pointed at an address that redirects.

In GoDaddy, the domain's **DNS → DNS Records** need these two records:

| Type | Name | Value |
|---|---|---|
| A | `@` | The A value on Vercel's Domains page (usually `76.76.21.21`) |
| CNAME | `www` | The CNAME value on Vercel's Domains page (looks like `d1d4fc829fe7bc7c.vercel-dns-017.com`) |

Delete any other A or AAAA records named `@`. Leave the NS, SOA, MX, TXT and `_domainconnect` records alone. GoDaddy's **Connect Domain** button is for its own site builder, so don't use it.

### Preview on your computer
Serve the folder instead of double-clicking a page. Browsers block 3D textures on `file://` pages, so the fabric falls back to a flat image.
- VS Code: click "Go Live" (Live Server), then open `index.html`. `.vscode/settings.json` already points it at the repo folder. The pages link to each other as `shop.html` and so on, so every link works there.
- Terminal, in the repo folder: run `npx serve`, then open the address it prints.

Everything the site needs is in the folder, so the preview works offline too, apart from sending reviews and opening WhatsApp.

### Keep the folder on this Mac
The repo is on the Desktop, which iCloud syncs. When the Mac runs low on space, macOS moves files to iCloud, and Live Server or a deploy fails if a file isn't on the Mac. In Finder, right-click the `Fidential` folder (Desktop → IONIK Collectives → Websites) and choose **Keep Downloaded**.

Built by IONIK — ionikcollectives.com

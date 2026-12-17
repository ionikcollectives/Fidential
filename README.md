# FIDENTIAL website

Static site for https://www.fidential.shop, hosted on Vercel. There is no build step and no backend. Orders go out on WhatsApp, and reviews go through Formspree.

## Pages
| Page | File | Address | What's on it |
|---|---|---|---|
| Home | `index.html` | `/` | The UNRESTRICTED hero (the three colourways, "Out now"), with the Christmas Sale card beside it. Then two doors (UNRESTRICTED and the Christmas Sale), the range (all six pairs), the fabric, the gallery, the fit finder, the story and how ordering works. |
| Shop | `shop.html` | `/shop` | All six pairs in one place, in two groups (UNRESTRICTED and the classic range), with filter chips, the size charts (`/shop#sizes`) and how ordering works. |
| UNRESTRICTED | `unrestricted.html` | `/unrestricted` | The drop's own page: the product (colour, photos, size and order), the spec sheet, the lookbook, the size chart and fit notes, and a closing section. |
| Christmas Sale | `christmas.html` | `/christmas` | The offer, the sale days and countdown, "Build your pair", the three sale pairs and how the offer works. |
| Reviews | `reviews.html` | `/reviews` | Published reviews and the review form. |

`404.html` is the "page not found" page, with links to the shop, UNRESTRICTED and home.

## Files
The site is the whole repo: Vercel publishes it as it is. File paths in this README start from the repo folder.
- `store.js`: the shop settings every page reads: products, prices, stock, size charts, the sale, the drop, the gallery, the WhatsApp number and the published reviews (see Editing the shop).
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
- `/#sale`, `/#christmas` and `/#pairs` open `/christmas`.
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
  lines: {
    unrestricted: { name: "UNRESTRICTED", product: "Active Short", sizes: { S: {…}, M: {…}, L: {…} } },
    classic:      { name: "Classic", product: "Gym Short", sizes: { S: {…}, M: {…}, L: {…} } }
  },
  products: {
    "unmarked-stone": { line: "unrestricted", ..., price: null, stock: null },
    "field-olive":    { line: "unrestricted", ..., price: null, stock: null },
    "cipher-slate":   { line: "unrestricted", ..., price: null, stock: null },
    "black-panther":  { line: "classic", ..., price: 2900, stock: { S: 26, M: 0, L: 0 } },
    "blue-sky":       { line: "classic", ..., price: 2900, stock: { S: 7,  M: 0, L: 0 } },
    "shadow-beige":   { line: "classic", ..., trim: "#d2b8a2", badge: "New", price: 2900, stock: { S: 0, M: 19, L: 12 } }
  },
  sale: { ... },     // see The Christmas Sale
  drop: { ... },     // see The UNRESTRICTED drop
  gallery: [ ... ],  // see Gallery and lookbook
  reviews: { formspree: "meaalldw", published: [ ... ] }
};
```

- **WhatsApp number**: change `whatsapp`. Also update the number written in the pages (search all five for `+94 77 931 3890` and `wa.me/94779313890`) and the `telephone` in the search-engine data at the top of `index.html`.
- **Prices**: change `price`. The cards, the range, the product window, the bag and the WhatsApp message all read from it. The search-engine data in `shop.html` is plain text, so search it for `2900` and update each pair's `"price"` too (during a sale the regular price sits inside each `priceSpecification`, next to the sale price).
- **Stock**: change `stock`. Sizes at 0 show as sold out, 1 shows "Last one", and 5 or fewer show "Low stock". Customers can't add more than the stock number. `stock: null` means every size is available. If a whole pair sells out, also change its `"availability"` in the search-engine data in `shop.html` to `"https://schema.org/OutOfStock"`. The fit finder lists which colours have the size it recommends, and a visitor whose saved bag holds a size that has since sold out gets a short "Bag updated" notice.
- **Photos**: each pair's `images` list holds its product photos. The first is the card picture, the second shows on hover, and the product window shows them all. Every photo shows as a 4:5 portrait, and each comes in two sizes: `name.webp` at 1000 × 1250 px and `name-sm.webp` at 600 × 750 px. Phones load the small one when it's sharp enough. Save both as WebP under 100 KB, and when a photo changes, give it a new file name, since browsers keep images for a day. Also update the photo lists in `sitemap.xml` and in the search-engine data in `shop.html`.
- **"New" label**: `badge: "New"` puts a small label on a card. Delete it when the pair is no longer new.
- **Two-tone pairs**: `trim` is the second colour (Shadow Beige's beige waistband and side panels). It splits the colour dot and adds the waistband to the fabric scene.
- **Size charts**: `lines` holds a chart for each line. UNRESTRICTED and the classic range are cut a little differently, so they have their own measurements. The charts on the shop page and the UNRESTRICTED page, and the fit finder on the home page, all redraw from `lines`. The numbers are also written into those pages for search engines and for the moment before the script runs, so after changing a measurement, search the pages for the old number (for example `15.5`) and update it there too.
- **Adding a pair**: add an entry to `products` (with `line`, its photos in `img/` and their `-sm` versions). The cards, range, shop, bag, product window and review form pick it up by themselves. A few places are written out by hand, so search for an existing pair (for example `cipher-slate`) and copy each one: the fabric buttons on the home page, the fabric colour in `cloth.js` (`COLORS`), the footer Shop links, the search-engine data in `shop.html` and `sitemap.xml`.

### Gallery and lookbook
- **The home page gallery** ("Made for the work"): the photos go round in the order of `gallery` in `store.js`. To add one, crop it to 4:5 (800 × 1000 px WebP is plenty), put it in `img/` (or `img/unrestricted/…`), and add a line: the file, the pair it shows and a short description. Studio shots belong in a pair's `images`, and gym and lifestyle shots in `gallery`.
- **The UNRESTRICTED lookbook** (on `/unrestricted`) is written into `unrestricted.html`: eight `<figure class="lk">` blocks inside `id="lookbook"`. To add a photo, copy one block and change the file name, the description and the caption.

## The UNRESTRICTED drop
UNRESTRICTED is the FIDENTIAL Active Short in Unmarked Stone, Field Olive and Cipher Slate. It went live on Tuesday 15 December 2026 at 6:00 PM. Every page points to it: the first menu link, the home hero ("Out now"), a door on the home page, the shop's first group and a link from the Christmas page.

### Ordering while there's no price
The three colourways have `price: null`. Until a price is set:
- The cards say "New drop" where the price would be.
- On `/unrestricted` the customer picks a colour and size, and **Order on WhatsApp** opens a message with both written in, for example: "Hi FIDENTIAL, I'd like to order the UNRESTRICTED Active Short in Field Olive (UR/OLV), size M". Tapping a size on a shop card opens the product window with that size picked and the same WhatsApp button.
- These pairs don't go in the bag, and they aren't part of the Christmas offer.

### Adding the prices
1. In `store.js`, set each colour's `price` (for example `price: 3200`). To track stock, replace `stock: null` with counts (for example `stock: { S: 10, M: 12, L: 8 }`).
2. The site then switches by itself. The price shows on the cards, the range and the UNRESTRICTED page, **Add to bag** replaces the WhatsApp button, and the pair checks out through the bag like the classic range. It stays out of the Christmas offer, which covers only the pairs listed in `sale.only`.
3. Update two lines written by hand:
   - In `shop.html`, the intro says an UNRESTRICTED pair "is ordered straight on WhatsApp". Change it to match, for example: "Tap a size to add a pair to your bag."
   - In `unrestricted.html`, the line under the order button says "We reply to confirm the price and delivery". Change it to "We reply to confirm delivery and payment."
4. Add the colourways to the search-engine data, so Google can show their price. In `shop.html`, inside the `<script type="application/ld+json" id="ld">` block, copy one classic `"Product"` entry for each colour and change it:

   ```json
   {
     "@type": "Product",
     "@id": "https://www.fidential.shop/unrestricted#field-olive",
     "name": "FIDENTIAL UNRESTRICTED Active Short, Field Olive",
     "description": "The UNRESTRICTED Active Short in a deep field olive. Premium Scuba fabric, a stretch elastic waistband and a quality drawstring cord. Sizes S, M and L.",
     "sku": "FDN-UR-OLV",
     "brand": { "@type": "Brand", "name": "FIDENTIAL" },
     "color": "Olive",
     "material": "Scuba fabric",
     "category": "Gym shorts",
     "image": ["https://www.fidential.shop/img/unrestricted/olive/field-olive-front.webp"],
     "url": "https://www.fidential.shop/unrestricted#field-olive",
     "offers": {
       "@type": "Offer",
       "url": "https://www.fidential.shop/unrestricted#field-olive",
       "priceCurrency": "LKR",
       "price": "3200",
       "availability": "https://schema.org/InStock",
       "itemCondition": "https://schema.org/NewCondition",
       "seller": { "@id": "https://www.fidential.shop/#org" }
     }
   },
   ```

   Use the same pattern for Unmarked Stone (`unmarked-stone`, `UR/STN`) and Cipher Slate (`cipher-slate`, `UR/SLT`). Don't add a `priceSpecification` or `priceValidUntil` to these: they belong only to sale prices.
5. Publish, then refresh the link previews (see Search engines).

### Photos
`img/unrestricted/stone|olive|slate|duo/`:
- Product photos: named by colour and pose (`field-olive-front.webp`), each with its `-sm` version (see Photos above).
- Cut-outs for the home hero: the models cut out from the studio backdrop, `…-cut-800.webp` and `…-cut-1600.webp`, set as `cut` on each colour in `store.js`. They stop at the shin, so no socks show.
- Lifestyle shots (`duo/`): the gallery, the home door and the closing section. Black isn't an UNRESTRICTED colour, so the black tanks in these shots are styling only.

**Meta Pixel:** each UNRESTRICTED WhatsApp order sends a **Contact** event named after the colour and size (for example "UNRESTRICTED order: Field Olive M").

## The Christmas Sale
The sale is set in `store.js`:

```js
sale: {
  name: "Christmas", starts: "2026-12-11T00:00:00+05:30", ends: "2026-12-26T00:00:00+05:30", dates: "11–25 December", one: 2499, two: 3999,
  only: ["black-panther", "blue-sky", "shadow-beige"]
},
```

It runs from Friday 11 December, 00:00, until the end of Friday 25 December (Christmas Day), Sri Lanka time. `ends` is midnight at the start of 26 December. `only` lists the pairs in the offer: the classic range. One short costs `one` (Rs. 2,499). Each pair of shorts, in any colours and sizes, costs `two` (Rs. 3,999), and an odd one out costs `one`, so three shorts are Rs. 6,498 and four are Rs. 7,998.

### Where it shows
- **Its own page**, `/christmas`: the offer, a calendar of the 15 sale days (Christmas Day in gold, the days gone crossed off), the countdown, "Build your pair" (adds two shorts at once), the three sale pairs, and how the offer works.
- **Everywhere else, in gold:** a "Christmas Sale" link in the menu, the card beside the home hero ("Any 2 for Rs. 3,999" and the time left), a door on the home page, a line over the shop's classic group, the sale price on the classic cards, the bag (which works out the discount and lists it in the WhatsApp message), and a "Merry Christmas from the FIDENTIAL team" line in the footer.
- **The Christmas look:** evergreen, gold and a little berry red, with fairy lights, snow and a gold ribbon on the Christmas page. Snow, lights and sparkles stay off for visitors who ask their device for reduced motion. The colours are `--gold`, `--pine` and `--berry` in `site.css`.

### It switches on its own, by Sri Lanka time
- **Before `starts`:** a teaser, with the dates, a countdown to the start and "Get it first on WhatsApp". Prices stay at LKR 2,900.
- **From `starts` until `ends`:** the sale is live, as above.
- **After `ends`:** the menu link, the home card and door, the shop's sale line and the footer line disappear, and prices go back to LKR 2,900. The Christmas page says the sale has ended and points to the shop and to UNRESTRICTED. The search-engine prices switch back too.

To check each state before it happens, open a local or Vercel preview address with `?sale=teaser`, `?sale=live` or `?sale=off` on the end (for example `http://127.0.0.1:5500/christmas.html?sale=off`). This doesn't work on fidential.shop itself, so customers can't switch the sale on early.

If you change the dates or the name, also change the places written by hand: the title and description at the top of `christmas.html` and `index.html`, `11–25 December` and `15 days` in the pages, the `priceValidUntil` date (the last sale day) in `shop.html`, and the preview pictures `img/og-christmas.jpg` and `img/og-home.jpg` (its gold strip names the offer).

### After the sale (from 26 December)
The site handles the switch by itself. Tidy up when convenient:
1. **Descriptions:** in the `<head>` of `index.html` and `shop.html`, take the Christmas Sale wording out of the description and the `og:title` and `og:description` lines.
2. **Link preview:** `img/og-home.jpg` (used by the home page and the shop) has a gold Christmas strip along the bottom. Point `og:image` in `index.html` and `shop.html` at `img/og-unrestricted-live.jpg`, the same picture without the strip.
3. **Search-engine data:** in `shop.html`, change each classic pair's `"price": "2499"` to `"price": "2900"`, and delete its `"priceValidUntil"` and `"priceSpecification"` lines.
4. **The Christmas page:** keep it for a while (old ads and posts still land there and are sent on to the shop). When it's no longer needed, delete its `<url>` block from `sitemap.xml`. Later you can delete `christmas.html` and its links in the five pages.
5. Publish, then refresh the previews in Facebook's Sharing Debugger.

The sale code itself can stay. It does nothing after `ends`, and the next sale only needs new values in `sale` in `store.js` and the hand-written places above.

## Running Meta ads (Facebook and Instagram)
- **Where to send people:**
  - The drop: `https://www.fidential.shop/unrestricted`, or one colour with `#unmarked-stone`, `#field-olive` or `#cipher-slate` on the end.
  - The sale: `https://www.fidential.shop/christmas` (`#pairs` jumps to the offers).
  - Everything: `https://www.fidential.shop/shop`, or one classic pair with `#black-panther`, `#blue-sky` or `#shadow-beige` on the end (opens that pair).
  - The home page leads with the drop and shows the sale beside it.
  - Ads made earlier with `/#sale` or `/#black-panther` still work (see Old links still work).
- **URL parameters:** in the ad's *Tracking → URL parameters*, add `utm_source=meta&utm_medium=paid&utm_campaign=unrestricted` (change the campaign name per campaign). The site remembers it for 7 days and adds it to the end of the WhatsApp order ("Sent from the FIDENTIAL website (ref: meta · unrestricted)"), so you can count which orders came from which ad. Visitors from a plain Facebook or Instagram link show as "ref: facebook · instagram".
- **Speed:** visitors from an ad, and anyone inside the Facebook or Instagram app, get the short intro, and every page connects to Meta's servers early so the pixel counts landing page views even from people who leave quickly.
- **Pixel events** (dataset "FIDENTIAL Website"): PageView, ViewContent (a product window opens), AddToCart, InitiateCheckout (the bag's order is sent to WhatsApp, with its value in LKR), Lead ("Get it first on WhatsApp" before a sale) and Contact (an UNRESTRICTED WhatsApp order, or "Chat on WhatsApp" in the footer). For a sales campaign on the classic range, optimise for InitiateCheckout. While UNRESTRICTED has no price, its orders are Contact events, so optimise a drop campaign for Contact or for landing page views.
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
  - Home and shop: `img/og-home.jpg` (the drop, with the Christmas offer along the bottom).
  - UNRESTRICTED: `img/og-unrestricted-live.jpg`.
  - Christmas Sale: `img/og-christmas.jpg`.
  - Reviews: `img/og.jpg`.
- **Search-engine data (schema.org):** the brand, its Instagram, Facebook and WhatsApp, and the website on the home page. Each other page has its breadcrumbs, and the shop page lists the classic pairs with price and stock. During the sale, the shop page lists the sale price with the regular price struck through, as Google asks. Review stars are added once reviews are published. The UNRESTRICTED colourways join once they have a price (see Adding the prices).
- **`sitemap.xml`** lists the five pages with their photos. **`robots.txt`**, favicons and app icons are in place too.

After publishing:
1. **Google Search Console** (https://search.google.com/search-console): resubmit `https://www.fidential.shop/sitemap.xml` under **Sitemaps**. (First time: add `fidential.shop` as a **Domain** property, and add the TXT record Google gives you in GoDaddy under **DNS → DNS Records → Add New Record**, type TXT, name `@`.)
2. **Link previews:** paste each page into Facebook's Sharing Debugger (https://developers.facebook.com/tools/debug/) and click **Scrape Again**: `https://www.fidential.shop/`, `/shop`, `/unrestricted` and `/christmas`. Facebook, Instagram and WhatsApp then show the new previews.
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
- Nothing on the pages jumps while they load: images have their sizes set, and the sale's ticker and calendar are written into the Christmas page.

Lighthouse on a local copy, 17 December 2026, mobile: Performance 90 (home), 96 (shop), 92 (UNRESTRICTED) and 96 (Christmas Sale). Accessibility, Best Practices and SEO were 100 on all four. On the home page, the hero's intro animation is what holds Performance at 90. Google's PageSpeed Insights varies a few points between runs.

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

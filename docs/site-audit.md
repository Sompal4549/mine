# Shri Swami Jewellers · Website audit

Local snapshot f3c24c0 · 24 Dec 2026. All 23 sitemap routes returned HTTP 200. Each had one H1 and a matching canonical path. Chrome checks covered 390 × 844 and 1440 × 900. All 107 image files in public and src were below 100,000 bytes. Largest file 99,772 bytes. Rendering a small file at a larger width can still cause blur.

Reviewed the 17-file change against c923d44, source code, rendered links, image dimensions and default page states. No forms submitted, external media played or live deployment tested. No exhaustive interaction, real-device or legal review. Screenshots are reduced layout previews. Red development indicators and the positions of fixed widgets in full-page captures may differ in production. Main height excludes header and footer. Small text counts include nested elements. P0 blocks release or risks misleading customers. P1 is a functional or usability issue. P2 is design or maintenance work. Verify requires owner confirmation.

[Open the visual review](./site-audit.html)

## P0 · Build — 12 TypeScript errors

Six new errors in src/app/services/page.tsx 331–343. JSON icon strings overwrite five Lucide components. Spread the data first and map icons explicitly. Six earlier errors remain in enquiry/route.ts 105,119 (nullable email), rate-limit.ts 128 (Promise), submissions.ts 11,121,164 (missing @prisma/client and row types). Require a clean type check and production build before release.

## P0 · Contact — Contact form cannot satisfy API validation

ContactView.tsx starts with an empty email, renders no email input and sends undefined. api/contact/route.ts requires a valid email. Align the form and API contract and verify saving in a test environment. The header enquiry modal uses a separate route.

## P0 · Pricing — An estimate is labelled IBJA wholesale

api/metal-rates/route.ts 245–278 multiplies XPT spot by 1.05, calls it Pt999 (IBJA Wholesale) and derives Pt950. Display the estimate, source and premium clearly in rates and calculators. The implementation is the evidence here. No benchmark prices were independently checked.

## P1 · Favicon — Browser icon request returns 500

GET /favicon.ico reports a conflicting public file and page. public/favicon.ico and src/app/favicon.ico both exist. layout.tsx also links the URL. Keep one Next metadata icon, remove redundant markup and verify HTTP 200 with an icon content type.

## P1 · Contact — Selected customer photo is discarded

ContactView sends imagePreview but api/contact/route.ts only reads five text fields. Implement validated attachment handling or disable this upload. Contact accepts 5 MB, enquiry accepts 1 MB. Tell users the correct limit.

## P1 · Forms — Redis branch returns a Promise to synchronous callers

src/lib/rate-limit.ts 121–133 and both POST handlers. If Redis is enabled, rate.success is read before the result resolves. Await the check in both handlers and test each storage mode.

## P1 · Calculator — Manual and fallback prices can be mistaken for live values

CalculatorsView.tsx 159–161, 196–223, 272–279, 390–420. On failure the app silently retains 12535, 115 or 3200. LIVE checks availability of a fetched rate while the displayed number can be manually edited. Track source and timestamp separately and protect edits from late responses.

## P1 · Gallery — Three video cards share the same placeholder

src/data/gallery.json 250,258,266 and common/VideoModal.tsx 48 use the same YouTube ID dQw4w9WgXcQ. Replace with approved workshop footage or hide the tab. No videos were played.

## P1 · Footer — Two deep links have no target

/services/jewellery-repair#doorstep and /services/custom-jewellery-design#rare-designs lack matching IDs. Add IDs to the corresponding sections or change navigation.json. The page loads but the requested section is not reached.

## P1 · Images — Small originals are enlarged across the site

The 100 KB limit is met. FAQ, testimonials and care share a 352×194 image displayed at 1433px wide. Twelve of sixteen gallery originals are 143–173px wide. Use larger genuine originals and responsive crops. Keep real product photos distinct from illustrative images.

## P1 · Accessibility — Several controls need keyboard or label support

Gallery cards use clickable divs. BeforeAfterSlider has no keyboard range control. FAQ toggles lack aria-expanded. Contact fields rely on placeholders. EnquiryModal lacks dialog semantics and focus trapping. Test keyboard navigation and focus return.

## P1 · Testing — One failing unit test

validation.test.ts 16 expects script contents to be removed. sanitizeString strips the tags but retains their text. Resolve the intended plain-text behaviour. 51/52 passed. Lint only reports unused now and MAX_FIELD_LENGTH.

## Verify · Business details — Verify the public contact and location data

site.json shows somfrontenddeveloper@gmail.com. The map and contact data use 123 Heritage Market with a Connaught Place / Karol Bagh description. Confirm the pin, address, mailbox, opening times and each published number before launch.

## Verify · Trust — Confirm evidence for customer-facing claims

Check testimonial approvals, item counts, service coverage and same-day availability against business records. Confirm which photos show real work. This review did not establish that any individual claim was false.

## P2 · Navigation — Fixed controls compete with content

Two desktop controls on the left and three on the right flank multiple sections. Mobile contact bar appears over the About founder image at the initial viewport. Header and footer duplicate several contact options. Reduce persistent actions and test at intermediate widths.

## P2 · Footer — All three link groups start open on mobile

Footer.tsx uses open on every details element. The link list is especially long on short policy and FAQ pages. Collapse secondary groups on small screens while keeping contact details visible.

## P2 · Visual system — Two different design styles remain

The new home and About layouts use open space and large image panels. Guides, calculators, rates and policy pages retain dense cream cards, gold borders and pill buttons. Standardise spacing, CTA shapes, contrast and body type before adding more decoration.

## P2 · SEO — Sitemap dates are regenerated

src/app/sitemap.ts assigns new Date() to every page on generation. Use actual content modification dates or omit lastModified.

## Route review

### /

Hero and categories load. Category and signature sections overlap in purpose. Distinguish browsing by product from browsing by occasion. Keep generated pieces as inspiration.

Mobile main height 5019px · Desktop main height 3896px · Mobile text elements below 12px 1

### /about

The village sketch now has a light background. The original 228px founder photo is small and partly covered by the bottom action bar at the first mobile viewport. Move the portrait higher.

Mobile main height 3671px · Desktop main height 2446px · Mobile text elements below 12px 0

### /services

Fix missing advantage icons first. The necklace hero is shared with Gallery and Contact. Give services a workshop-led hero and shorten repeated sections.

Mobile main height 6046px · Desktop main height 3548px · Mobile text elements below 12px 4

### /services/custom-jewellery-design

The 328px necklace photo fills a 544px slot. The same hero appears on three services. Show a real sketch-to-finished-piece pair and restore the rare-designs anchor.

Mobile main height 5291px · Desktop main height 3449px · Mobile text elements below 12px 0

### /services/jewellery-repair

Repair comparison uses 179px and 186px sources. The clipped layer has fixed minimum widths that can misalign the comparison. Use identical image bounds. Two sections repeat the repair-process heading.

Mobile main height 4592px · Desktop main height 2994px · Mobile text elements below 12px 0

### /services/jewellery-customization

The customisation page shares the custom-design hero. A new design and alterations to an existing piece need clearer visual separation. Show an actual resizing or redesign example.

Mobile main height 4255px · Desktop main height 2732px · Mobile text elements below 12px 0

### /services/jewellery-making

The making page repeats the same hero and reuses a torch repair visual. Use a making-specific sequence. Put the process before repeated gallery content.

Mobile main height 5559px · Desktop main height 3536px · Mobile text elements below 12px 0

### /gallery

Small originals, 13 category buttons, a single-column mobile grid and many sub-12px labels slow browsing. Filter changes only update state, so copying the URL after switching categories can share the wrong selection.

Mobile main height 6361px · Desktop main height 2137px · Mobile text elements below 12px 101

### /contact

Fix email and image submission first. Keep labels visible after typing. Verify store details and map destination. Desktop uses a generic necklace banner instead of a location-specific introduction.

Mobile main height 3486px · Desktop main height 2050px · Mobile text elements below 12px 15

### /collections

The 758px polki image fills a 1433px hero. Text crosses the detailed jewellery area. Use a wider crop and stronger text backing. The mobile page is long. Filter state resets on reload.

Mobile main height 7496px · Desktop main height 4041px · Mobile text elements below 12px 6

### /testimonials

Replace the 352px hero. Service labels and years use 11px text. Improve tag contrast, use a consistent heading order and provide an accessible rating label.

Mobile main height 1990px · Desktop main height 1119px · Mobile text elements below 12px 10

### /faqs

Replace the 352px hero. Add a persistent search label and expose expanded state on each answer. Check category selection and empty results with a keyboard.

Mobile main height 1674px · Desktop main height 1347px · Mobile text elements below 12px 1

### /jewellery-care

Replace the 352px hero. Repeated bordered advice blocks are difficult to scan. Add clear material-based headings and practical care illustrations.

Mobile main height 1806px · Desktop main height 1332px · Mobile text elements below 12px 0

### /jewellery-guide

Three-column rows contain two gold articles and one diamond article. Empty space and the More Guides Coming block make the page look unfinished. Use a content-sized grid.

Mobile main height 1862px · Desktop main height 1387px · Mobile text elements below 12px 0

### /jewellery-guide/gold-purity-guide

The comparison table scrolls within its container on mobile. Add a scroll hint or responsive rows. Move the section index above long content on phones.

Mobile main height 4803px · Desktop main height 2880px · Mobile text elements below 12px 2

### /jewellery-guide/gold-hallmark-guide

The guide is text-heavy. Add a verified, annotated hallmark example and make the verification steps easy to locate. The shared section index follows the article on mobile.

Mobile main height 4209px · Desktop main height 2648px · Mobile text elements below 12px 2

### /jewellery-guide/diamond-guide

Long article with no visual examples of the 4Cs. Use a labelled comparison and a mobile section index. Keep the certificate guidance near its example.

Mobile main height 5353px · Desktop main height 3352px · Mobile text elements below 12px 2

### /trust-centre

Longest mobile main content in this review. Break long cards into distinct topics and add return-to-index links. Improve tiny jump-link labels.

Mobile main height 8341px · Desktop main height 3829px · Mobile text elements below 12px 5

### /calculators

Clarify fallback, manual and live values. Keep rate source beside totals and show sync failure. Align small rate labels and input spacing with the new header.

Mobile main height 1919px · Desktop main height 1039px · Mobile text elements below 12px 7

### /live-metal-rates

Clarify platinum provenance. Too many small metadata labels and near-identical rate cards. Put source, date and unavailable states beside each value. External data availability was not independently verified.

Mobile main height 4243px · Desktop main height 1788px · Mobile text elements below 12px 31

### /terms

Generic card grid and no visible revision date. Give terms a scannable reading order and direct links to relevant policies. Content review only, no legal assessment.

Mobile main height 1689px · Desktop main height 1020px · Mobile text elements below 12px 1

### /privacy

Add revision information and align the explanation of customer-uploaded photos with the actual form behaviour. Make the contact route easy to find.

Mobile main height 1402px · Desktop main height 885px · Mobile text elements below 12px 1

### /refund-policy

Make refund, exchange and repair conditions easier to compare. Add a visible revision date and a direct path to the relevant support channel.

Mobile main height 1634px · Desktop main height 928px · Mobile text elements below 12px 1


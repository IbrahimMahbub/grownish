# Grownish website: v6 (grownish.net)

v6 is a copy of v5 with the user's own copy edits (6 Dec 2026) plus the client's "Website Content" doc. Preview: launch config `grownish-site-v6`, port 8770. v5 is untouched in `../site-v5/`.

## v6 changes (6 Dec 2026)
- **User edits:** page titles say "Grownish" (not "Grownish Coaching"); hero eyebrow removed; home About pills are new slogans; Adhila is "Registered Nurse · Trainee Health & Wellness Coach"; Erica credit is "in collaboration with"; general CTA is "Ready to take the next step?"; walk & talk button and form option removed; newsletter line "be the first to know about the next event"; footer credit links to https://ibrahimmahbub.com/.
- **Client copy, used word for word:** Leadership short (home card) and long (services: two paragraphs + Destination session, Destination mapping, Planning the Odyssey); Health & Wellness heading "(Including Walk & Talk Sessions)" and "energized"; Viola's story; About story, beliefs and bridge line; Adhila's closing CTA "Ready to start small and feel better?" now sits on her page.
- **Our wording, still needs client approval:** services Leadership heading "Find your destination. Keep moving towards it."; Viola's short intro on home ("find their direction and keep moving towards it").
- Client text kept as written even where grammar is loose: "a list instead it is", "relationships become stronger", "customer obsessed". Only fixed: duplicated "Sri Lanka,Sri Lanka".

---

# Grownish website: v3 (grownish.net)

v3 is a copy of v2 (3 Dec 2026), left untouched in `../site-v2/`. Preview: launch config `grownish-site-v3`, port 8767.

## v3 changes (3 Dec 2026)
- **About content from the client** ("Abouts us - grownish concept"). Home About section shortened to the intro + the four beliefs as pills + a "Learn more about us" button.
- New **about.html**: page hero, story, "What we believe" (4 cards), the "bridge" line, and the "Ready to take the next step?" CTA. Small copy edits only (punctuation and grammar, e.g. "becomes stronger").
- Nav "About" on inner pages now goes to about.html (on the home page it still scrolls to the section). Footer Explore has "About us". about.html added to sitemap.xml.

---

## v2 notes

Revision of the phase 1 site, built 2 Dec 2026 from the review notes. The first version is untouched in `../site/`.
Plain HTML, CSS and vanilla JS, plus two small PHP scripts. No build step: upload the folder as it is.

```
about.html            about page: story, beliefs, CTA
index.html            home: hero → what we do (3 cards) → about → coaches → featured event → CTA → contact → mailing list
services.html         all three services in detail (#leadership, #wellness, #workshops)
viola-elenius.html    coach page: story, at a glance, LinkedIn
adhila-azmi.html      coach page: story, at a glance, LinkedIn
events.html           upcoming + past events (cards move to "Past" by themselves)
privacy.html          privacy policy
404.html              not-found page
contact.php           contact form → emails grownish.hq@gmail.com
subscribe.php         mailing-list sign-ups → data/subscribers.csv
data/.htaccess        blocks web access to the mailing-list data
assets/icons/sprite.svg   all icons (single-line style), used as <use href="assets/icons/sprite.svg#i-name">
assets/css/styles.css     tokens on :root, then components
assets/js/main.js         header, menus, events state, floating CTA, form validation + sending
```

Run it locally: from the project root, `python -m http.server 8766 --directory site-v2`, then open http://localhost:8766.
The PHP scripts only run on the real hosting (no PHP on this machine).

## What changed from v1
- **Header:** full width, sticky at the top, still shrinks on scroll.
- **Hero:** illustration removed, everything centred.
- **Dividers:** waves replaced by straight edges with a thin line.
- **Services:** details moved off the home page to `services.html`; illustrations replaced by one large icon per service.
- **Coaches:** centred cards with a monogram (until photos arrive), "Learn more" opens each coach's own page. LinkedIn links are only on the coach pages now.
- **Icons:** the LinkedIn icon was redrawn as a single-line icon to match the rest of the set.
- **Events:** "View all events" button → `events.html` with upcoming and past events.
- **Contact:** grownish.hq@gmail.com shown; the form sends to that address.
- **Mailing list:** moved to the end of every page (before the footer) and now really collects emails (see below). No third-party service.
- **Footer:** business ID removed; "Website built by Ibrahim" credit added.
- **Placeholders:** all yellow `[CLIENT: …]` markers removed. Text **we wrote** (not supplied by the client) is shown with a **strikethrough** instead (removed in revision 2).
- **Accessibility (WCAG 2.2 AA):** primary colour darkened to `#A3452F` (5.6:1 on linen, 5.0:1 on sand; the old terracotta failed on sand), muted text darkened, input borders now 3:1+, visible focus ring everywhere (cream on dark backgrounds), 44–48 px touch targets, visible labels on every field, inline error messages linked with `aria-describedby`, status messages announced to screen readers, breadcrumb + `aria-current` on inner pages, "opens in a new tab" announced, reduced-motion and Windows high-contrast support. An automated check of every page found no contrast failures and no skipped heading levels.

## Revision 2 (2 Dec 2026)
- Strikethrough on drafted copy removed: all text now shows normally (the `.draft` class and CSS are gone). The copy we wrote still needs the client's OK before go-live: hero subline; Events & Workshops description and items; Leadership "How we can work together" items; Health & Wellness heading and medical disclaimer; About section; coach titles and short intros; event description, past-event recap and Erica credit line; mailing-list blurb; reply-time promise; privacy date, hosting provider, booking tool and retention period.
- Two separate Vision Board & Vibes events, each with its own card and Luma link: Tue 8 Dec 2026 (luma.com/jlz2367n) and Wed 9 Dec 2026 (luma.com/jg2xjog5). Both on the home page and on events.html.
- Nav: "What we do" dropdown removed; it now links to the What we do section of the home page (`#services`). Order: What we do, About, Coaches, Events, Contact (desktop and mobile).
- Footer credit is now one link, `</built-by-Ibrahim>` (plain text link, like Privacy policy), to https://ibrahimmahbub.com/.

## Contact form (contact.php)
Sends each message to `grownish.hq@gmail.com`; "Reply" in Gmail answers the visitor directly.
**One setup step on the hosting:** in cPanel → Email Accounts, create the mailbox `no-reply@grownish.net` (the sender address), and check that SPF and DKIM are valid in cPanel → Email Deliverability. Without that, Gmail may put the messages in spam. Then send a test message from the live site.

## Mailing list (subscribe.php), no newsletter service
How it works: the form saves each address in `data/subscribers.csv` (email, date, source, consent), skips duplicates, blocks bots (hidden honeypot field + a per-hour limit), and emails `grownish.hq@gmail.com` a short note for each new subscriber. The `data/` folder can't be opened from the web.

Better still: move the data outside `public_html`. Create `/home/<cpanel-user>/grownish-data/` and set `DATA_DIR` in `subscribe.php` to that path.

**Sending a bulk email**
1. cPanel → File Manager → download `subscribers.csv`.
2. Small list (under ~100): send from Gmail with all addresses in **BCC** (never To/CC). Gmail allows about 500 recipients a day.
3. Bigger list, or for nicer emails with automatic unsubscribe links: import the CSV into a free tier of MailerLite or Brevo when you're ready. The CSV format works with all of them, so nothing is lost by starting simple.
4. Every email must say how to unsubscribe (e.g. "Reply 'unsubscribe' to stop these emails"). Remove those addresses from the CSV by hand.

## Events
- Each event card has `data-event-end="2026-12-09T20:00:00+02:00"`. After that time it shows its "past" text and, on `events.html`, moves to "Past events". To force a state add `data-state-override="past"` (or `"upcoming"`).
- To add an event: copy an `<article class="event-card">` block into `#upcoming-list` on `events.html` (and add it to the `.events-list` in the Events section of `index.html` if you want it on the home page).

## Booking links
`assets/js/main.js` → `CONFIG.bookingUrl` / `CONFIG.coachBooking`. While empty, all "Book" buttons go to the contact form.

## Go-live checklist
- [ ] Client has approved the copy we drafted (list under Revision 2)
- [ ] Remove `<meta name="robots" content="noindex, nofollow">` from every page
- [ ] `no-reply@grownish.net` exists; test the contact form and a mailing-list sign-up on the live site (check Gmail spam too)
- [ ] `data/subscribers.csv` is **not** reachable at https://grownish.net/data/subscribers.csv (should give 403)
- [ ] Booking URL(s) set in `main.js`
- [ ] Coach photos: replace the `VE` / `AA` monograms with `<img>` (the `.monogram` box already crops photos to its shape)
- [ ] Upload to `public_html/`; check `http://` → `https://`, `www.` → bare domain, `/does-not-exist` → 404
- [ ] Update `<lastmod>` in `sitemap.xml`; submit it in Google Search Console

## Design rules (keep these when editing)
- Colours only from the `:root` tokens. No blue, no `#fff`, no dark theme. Keep every text pair at 4.5:1 or better.
- Rounded everywhere: radius 12 / 24 / 36 / pill.
- Hover changes background, shadow or lift only, never the text colour.
- Icons: one stroke weight (1.75), round caps; add new ones to `sprite.svg` in the same Lucide line style.
- Logo and favicon are as in v1 (not final; don't regenerate).

## v4 (3 Dec 2026): waves and motion
- Section breaks are waves: each section rises into the one above it (`main > .section::before`, its own colour), with a different shape for each break, chosen by position (`nth-of-type`). Shapes and the CSS block are generated by `tools/v4_waves_css.py`.
- Home hero: `<canvas class="hero-dna">`, drawn by `main.js` (two backbone strands in terracotta and olive, no rungs). It grows in on load, then turns slowly. It pauses off-screen and shows one still frame when reduced motion is on.
- Load: the header drops in and the hero lines rise in one after another. Cards appear one after another as you scroll.
- Background decorations (`.deco-blob`, `.deco-ring`, `.deco-dots`, `.deco-sprout`) are placed by `tools/v4_decos.py`. On phones only the blobs show. Everything stops when reduced motion is on.

## v5 (3 Dec 2026): hero DNA tweaks
- The DNA strands are thicker (about 2–4.6 px, depending on depth) and more see-through, so the hero text reads clearly over them.
- The strands now follow an S-curve (cubic Bezier) from the bottom-left to the top-right, passing through the middle of the hero. Everything else is the same as v4.
- Later on 3 Dec: the top end of the DNA now rises steeply off the top of the hero, so it slips under the nav bar instead of running along the top-right. The bottom-left start was lifted a little so it's not hidden behind the first wave.
- Later on 3 Dec: the DNA path is now a gentle sweep plus a soft S-bend around the middle of the hero (main.js, `bend`). The bottom-left start is tucked below the hero edge, behind the first wave, and the top end goes under the nav.
- Later on 3 Dec: the DNA is now symmetric about the hero centre. The top end leaves right under the middle of the header's "Book a free intro call" button (measured live, so it follows the button on resize). The bottom end mirrors it at the same distance left of centre, measured where the first wave visibly starts. On phones, where that button is hidden, the top end sits at 82% of the width.

## v7 changes (6 Dec 2026): colour only

No layout or design-element changes. All colour lives in the `/* >>> v7-colour >>> */` block near the end of `assets/css/styles.css`, plus section classes in the HTML:

- Navbar: main red `#A3452F` with linen links, a linen "Book" button and the light logo (`logo-light.svg`).
- `section--gold` (vibrant sunflower yellow `#F6C945`, changed from the first brown-yellow `#E8C892` at the user's request): What we do (home), Leadership (services). The home About card and every "Stay in the loop" band use the same gold.
- `section--sage` (light green `#D4DDB2`): Our coaches (home), What we believe (about), Workshops (services), My story (coach pages).
- Event cards are light green `#DCE4BD` with a gold date panel.
- `section--red`: every "Ready to take the next step?" band (linen text and buttons).
- `section--mint` (light greenish `#E2E9CC`): Contact (home), Past events (events page).
- Slightly stronger hero glow and card shadows.

### v7 revision 2 (6 Dec 2026)
- Light greens made more vibrant: sage `#C8DA8E`, mint `#DCEAB0`.
- About Grownish card (home) is main dark green `#3F5A2A` with linen text; the About section behind it is light green.
- Our coaches (home) is now a red section; the coach cards stay linen with their own buttons.
- Events section (home) and Upcoming events (events page) are light green; event cards are deep green `#3F5A2A` with yellow date panels and yellow "Book" buttons.

### v7 revision 3 (6 Dec 2026): balanced colour rhythm
Rule: alternate a coloured block with a calm linen block, put dark elements (green cards) on light backgrounds, and keep red to the navbar plus one CTA band per page.
- Home: hero linen → What we do yellow → About linen with dark-green card → Coaches light green → Events linen with dark-green cards → CTA red → Contact light green → Newsletter yellow → footer forest.
- Events page: Upcoming light green (dark-green cards), Past linen.
- The faint echo wave just under a red band is toned down (it read as a muddy stripe).

### v7 revision 4 (6 Dec 2026): palette from the client's reference mock-up
- Yellow replaced by apricot orange `#F4AE78` (What we do, Leadership on services, Stay in the loop, event date panels and event Book buttons). Muted text on orange is cocoa, labels deep brown `#6B2E14`.
- Greens follow the reference sage: light green `#C3D39C`, light greenish `#DDE6C6`.
- Coach cards follow the reference pair: Viola brown `#8B4420`, Adhila sage `#BDCDA2`, on a linen section.
- Events section is light peach `#FBE1CC` (reference background glow); event cards stay dark green.
- Home order: hero linen → What we do orange → About light green (dark-green card) → Coaches linen → Events peach → CTA red → Contact light green → Newsletter orange → footer.
- Hero glow is now peach-orange.

### v7 revision 5 (6 Dec 2026)
- Main dark colour is now the Viola-card brown `#8B4420` everywhere: navbar, CTA band, About card, event cards (hover shade `#6E3418`). The footer stays dark green (user's choice).
- Apricot orange replaced by a warm golden yellow `#F3CB7E` (What we do, Leadership, Stay in the loop, event dates and event Book buttons).
- Coach card for Adhila stays sage; light greens and peach unchanged.

### v7 revision 6 (6 Dec 2026)
- Dark green `#3F5A2A` is back on the About card and event cards; brown `#8B4420` stays on the navbar, CTA band and Viola's card; the footer is dark green.
- Yellow is clearer and less golden: `#F8DA6B`.

# The Wealth Creaters website

The website of The Wealth Creaters (wealthcreaters.com), in Telugu and English. It is built with React, TypeScript, and Tailwind CSS, and published as a plain static site: no database and no server code, so any web host works.

- **Taking the site live, launch day, essays:** sections 1 to 6.
- **Working on the code:** sections 7 to 9.

---

## 1. Put it online

1. Build the site (Node.js 22.18 or newer):

   ```bash
   npm ci
   npm run build
   ```

2. Upload the **contents** of `dist/site/` to the web root, keeping the folders as they are. Do not upload anything else.
3. Serve the site over HTTPS.
4. Set the host to answer unknown addresses with `/404.html`. Many static hosts do this on their own.
5. If the host lets you set caching, use `Cache-Control: no-cache` for `.html` files and for `config.js`, `posts.js`, `app.js`, and `app.css`. Their names never change, so browsers must check for a new version. Pictures can be cached for longer.
6. Open these addresses and check that each loads:
   - `/` (home; before the launch moment it shows the countdown)
   - `/blog/` (essays)
   - `/blog/compose.html` (composer)
   - `/#stage` (launch-event mode, section 3)

The site needs a web server. Opening the files directly from a folder does not work; use `npm run preview` to see the built site on your own computer.

The pages load three font families from Google Fonts, and nothing else from outside. There are no cookies and no analytics. The browser remembers a few things on the person's own device only: the chosen language, that the launch film has been seen, and (in the composer) the author name last used.

## 2. Settings: `assets/config.js`

All settings are in one plain file, `public/assets/config.js`. The build copies it to `dist/site/assets/config.js`.

**It can be edited directly on the host, with no rebuild.** Make the same change in `public/assets/config.js`, or the next upload will undo it.

| Setting                               | What it does                                                                                                                                                                                                                                                                                             |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `previewMode`                         | `true` is for review: it shows the Preview ribbon and the dotted "Sample" tags, **and lets anyone skip the launch countdown**. `false` is live: no ribbon, no tags, and the countdown cannot be skipped. Do the checklist in section 6, then set it to `false` **before the public can reach the site**. |
| `links.youtube`, `links.whatsapp`     | Every Subscribe and WhatsApp button on every page uses these. While empty, a button shows a short "link not added yet" notice.                                                                                                                                                                           |
| `contact.phone`, `.email`, `.address` | Shown in the footer. Empty values are left out.                                                                                                                                                                                                                                                          |
| `formEndpoint`                        | Where the event-interest form sends its data (section 5).                                                                                                                                                                                                                                                |
| `launch.at`                           | The launch moment, India time. **It is set to midnight at the start of Sunday 27 December 2026. Change the hour and minute to the real launch time.**                                                                                                                                                    |
| `launch.gate`                         | `true`: before `launch.at`, visitors see a countdown instead of the site. `false`: no countdown.                                                                                                                                                                                                         |
| `launch.style`                        | Opening of the launch film: `"lamp"`, `"bell"`, or `"sunrise"`.                                                                                                                                                                                                                                          |
| `launch.sound`                        | Soft chimes when a person taps to start the film.                                                                                                                                                                                                                                                        |
| `launch.showUntil`                    | First-time visitors see the film up to the end of this day, India time.                                                                                                                                                                                                                                  |
| `siteUrl`                             | The public address. The composer writes it into the sharing details of each essay page. If the address changes, also change `SITE_DOMAIN` in `src/constants/site.ts`, which the build uses.                                                                                                              |

## 3. Launch day

**The film.** The four rising bars inside the TWC shield stand for the four services. The film brings up each bar with its service name, gathers the bars into the mark, sends the arrow up, closes the shield, then shows the name and the four services before lifting to reveal the site. It runs about twelve to fourteen seconds from the tap and can always be skipped. A visitor who does not tap waits about four seconds before it starts on its own.

**Three openings** (choose one in `launch.style`):

- **lamp**: four lamps are lit, one for each service. Closest to a traditional inauguration.
- **bell**: an opening bell rings four times, as at a stock-exchange listing.
- **sunrise**: the sun rises behind the bars. No tap needed.

**What visitors see**

- Before `launch.at` (if `launch.gate` is `true` and `previewMode` is `false`): the name, the date, a live countdown, and a Telugu/English switch. Essay addresses lead back to the countdown. When it reaches zero the film starts on its own.
- After `launch.at`: the film plays once, on a person's first visit, until `launch.showUntil`. Returning visitors go straight to the site. Anyone can replay it from the footer link or at `/#launch`.
- Visitors whose device is set to reduce motion are not shown the film automatically; for them the countdown simply opens the site.

**At the launch event (projector or big screen)**

1. Open `https://wealthcreaters.com/#stage` and put the browser in full screen (F11).
2. The screen waits. Nothing starts by itself.
3. The chief guest taps the gold button, or presses **Enter** or **Space**. The film plays with sound and then the site appears.
4. Before starting, keys **1**, **2**, **3** switch between lamp, bell, and sunrise. **Esc** skips.

`/#stage` works at any time, including before the public countdown ends, so you can rehearse. Rehearsals do not use up a device's "first visit".

**Timing the tap.** If the guest taps before `launch.at`, the stage screen shows the home page, but a reload, the essays, and everyone else still get the countdown until `launch.at`. Set `launch.at` to the planned moment of the tap, or a minute earlier, so the public countdown and the stage finish together.

**The countdown depends on each visitor's own device clock.** It is a curtain, not a lock: the files are public as soon as they are uploaded. If the site must not be reachable at all before the event, upload it only at launch time.

## 4. Essays

Essays are written in Telugu. Each page also carries an English translation; the reader switches with the language buttons in the header. If no translation is supplied, the English view says it is on its way and shows the Telugu text.

**To publish an essay (no rebuild needed)**

1. Open `/blog/compose.html` on the live site.
2. Paste the Telugu title and essay, and the English title and translation. Leave a blank line between paragraphs. Start a line with `##` for a sub-heading and with `>` for a pull-quote.
3. Press **Create the files**. Download the two files it makes: the essay page (for example `gold-and-chits.html`) and the updated `posts.js`.
4. Upload both into the `blog/` folder on the host, replacing the old `posts.js`.

The essay now appears on the Essays page, and the three newest essays appear on the home page. Publishing again with the same page name replaces that essay, which is how a translation is added later.

**Then keep the essay with the code.** The build writes `posts.js` from the essays in `src/content/essays/`, so an essay that is only on the host would drop off the list at the next full upload. Add it with:

```bash
npm run essay:add -- ~/Downloads/gold-and-chits.html
```

The next build then includes its page, its place in the list, and its address in `sitemap.xml`.

**To remove an essay:** delete its `.json` file from `src/content/essays/`, rebuild, upload, and delete its `.html` file from the host. To do it on the host alone, delete the `.html` file and the essay's block in `blog/posts.js`.

**The sample essay.** `why-we-give-no-tips` is a sample. Either approve it as TWC's own opening piece by deleting the line `"sample": true` from `src/content/essays/why-we-give-no-tips.json` (and the comma before it, if it is the last line), then rebuilding, or remove it as described above.

## 5. Event-interest form

The form checks the name, a 10-digit Indian mobile number, the city, and the consent box. It sends data only when `formEndpoint` is set. It then sends one JSON POST:

```json
{
  "name": "...",
  "phone": "9XXXXXXXXX",
  "city": "Hyderabad",
  "interest": "Stock markets",
  "language": "te",
  "consent": true,
  "source": "wealthcreaters.com"
}
```

Any service that accepts a JSON POST from a browser on another domain (CORS) and answers with a 2xx status works: Formspree, Basin, a small serverless function, or your CRM's webhook. The form reports success only when the server answers OK. People are giving a phone number with consent for event messages only; store and use it accordingly.

## 6. Checklist before setting `previewMode: false`

Turning preview off hides every "Sample" tag, so whatever is still a sample will read as fact.

- [ ] `links.youtube` and `links.whatsapp` are filled in and open the right channels.
- [ ] `contact` details are filled in.
- [ ] `launch.at` is the real launch time; `launch.style` is chosen.
- [ ] Show titles and the weekly schedule (`src/content/home/shows.ts`) are confirmed or edited. They are working titles.
- [ ] The city list (`src/content/home/events.ts`) is confirmed or edited.
- [ ] The eight promises in "Our word" (`src/content/home/pledge.ts`) are approved by the founders.
- [ ] Promise 8 and the "How do you make money?" answer say TWC will publish its sources of income on the site before the first show. Either add that information, or edit both.
- [ ] Two claims are true: "every show is free on YouTube" and "no money taken for jobs".
- [ ] The sample essay is approved or removed.
- [ ] `formEndpoint` is set, or the team accepts that the form does not send yet.
- [ ] A Telugu editor has read the Telugu text once, including the new "page not found" and "page could not be shown" messages in `src/content/messagePages.ts`.
- [ ] The home page, an essay, and the launch film have been checked on a phone.

---

## 7. Work on the code

```bash
npm ci               # install
npm run dev          # development server at http://localhost:5173
npm run build        # build into dist/site
npm run preview      # serve the built site at http://localhost:4173
npm run check        # formatting, lint, types, unit tests, build
```

| Folder                                                      | What is in it                                                                                             |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `public/`                                                   | Files copied as they are: `assets/config.js`, pictures, `robots.txt`                                      |
| `src/pages/`, `src/layouts/`, `src/routes/`                 | One component per page, the shared frame around them, and addresses with their titles and descriptions    |
| `src/components/`                                           | `common`, `layout`, `icons`, and one folder per area: `home`, `essays`, `composer`, `launch`              |
| `src/content/`                                              | **All the words**, apart from the code. Each text is a pair: `{ te: "…", en: "…" }`                       |
| `src/hooks/`                                                | State and browser behavior used by components                                                             |
| `src/services/`                                             | Logic without React: launch film, essays, composer output, form, language, storage                        |
| `src/utils/`, `src/constants/`, `src/types/`, `src/config/` | Small pure functions, fixed values, types, and the reading of `config.js`                                 |
| `src/boot/startup.ts`                                       | A short script placed in the page head. It sets the language and the countdown before anything is painted |
| `src/styles/index.css`                                      | Tailwind theme (colors, fonts, breakpoints), base styles, and film animations                             |
| `scripts/`                                                  | Prerendering, `essay:add`, and the comparisons with the original site                                     |
| `tests/`                                                    | Unit tests                                                                                                |
| `initial-app/`                                              | The original HTML/CSS/JavaScript site, unchanged, for reference. Nothing in the new site uses it          |

**Changing the words.** Edit the files in `src/content/` (home page: one file per section in `src/content/home/`), always both languages, then rebuild.

**Things to know before changing the code**

- **Every page is written as HTML at build time**, then React takes over in the browser. The first render must match that HTML, so read anything only the browser knows (settings, date, storage) through `useClientValue`.
- **Both languages are in the page**, and CSS shows one of them. Use `<Bilingual>` for text, and `useLanguage()` only where a single string is needed, such as a label.
- **`app.js` and `app.css` keep their names on purpose.** Essay pages made by the composer point to them and must survive a rebuild.
- **To add a page:** add its address in `src/constants/routes.ts`, its component in `src/routes/AppRoutes.tsx`, its title and description in `src/routes/pageMeta.ts`, and its entry in `STATIC_PAGES` in `src/services/pageWriter.tsx`.

## 8. Comparing with the original

Two scripts open the original site and the built site in Chrome and compare them. They need Google Chrome (or `CHROME_PATH`) and the `initial-app/` folder.

```bash
npm run test:visual          # pixel by pixel: pages, languages, screen sizes, film scenes
npm run test:interactions    # the same clicks, keys, and form entries on both sites
```

Add words to run only some checks, for example `npm run test:visual -- home-te`. Differences are saved in `visual-report/`. Once the design or the words change on purpose, these comparisons will report it; at that point delete both scripts, `scripts/lib/harness.ts`, and `initial-app/`.

**Intended differences from the original**

- On the countdown and the film, the language switch marks the language in use. The original always marked Telugu.
- There is a "page not found" page and a message if a page fails to load.
- Essay pages name their own address as the canonical one for search engines.

## 9. Known limits

- **One address for both languages.** The switch happens in the browser. Search engines will mainly index the Telugu text. Separate English addresses are a later improvement.
- **Hero picture.** `public/assets/hero-elephant.jpg` was enlarged from a 1600-pixel banner and is slightly soft on large screens. Replace it with a crop of the original artwork (same shape, about 1456 × 530 or larger) under the same name.
- **Sharing picture.** `public/assets/og-image.jpg` is what WhatsApp and social apps show when a link is shared. Replace it under the same name if a better one exists.
- **The composer makes files; it does not upload them.** Someone with access to the host must upload the two files.

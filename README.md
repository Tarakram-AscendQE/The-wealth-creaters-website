# The Wealth Creaters website

The website of The Wealth Creaters (thewealthcreaters.org), in Telugu and English. It is built with React, TypeScript, and Tailwind CSS, and every page is written as plain HTML when it is built. A small Node.js server, `frontend/server.js`, serves the result on GoDaddy Node.js Hosting. There is no database.

- `frontend/` is the website.
- `backend/` is empty, for later.
- The top folder holds what GoDaddy reads: `package.json`, `package-lock.json`, and `.npmrc`. Run every command in this file from there, including `npm install` for a new package: GoDaddy installs only what the top `package.json` lists.

- **Taking the site live, launch day, essays:** sections 1 to 6.
- **Working on the code:** sections 7 to 9.

---

## 1. Put it online

### GoDaddy Node.js Hosting

GoDaddy takes the code from this GitHub repository. On every deploy it installs the packages in `dependencies`, runs `npm run build`, then runs `npm start`, which serves `frontend/dist/site` on the port GoDaddy gives in `PORT`.

**Set it up once**

1. In GoDaddy Node.js Hosting, create an app and connect it to this repository, branch `main`.
2. If it asks, enter the build command `npm run build`, the start command `npm start`, and Node.js 22.22 or newer. No environment variables are needed.
3. Deploy, and open the address GoDaddy gives the app. Check that each of these loads:
   - `/` (home; before the launch moment it shows the countdown)
   - `/start-here/`, `/subjects/`, `/shows/`, `/our-word/`, `/events/` (the pages in the menu)
   - `/blog/` (essays)
   - `/blog/compose.html` (composer)
   - `/#stage` (launch-event mode, section 3)
   - a made-up address such as `/nope` (the "page not found" page)
4. Do the checklist in section 6.
5. Connect the domain `thewealthcreaters.org`, publish, and check that it opens over `https://`.

**Change something later.** Commit the change to `main`; GoDaddy then deploys the new version. If the dashboard asks you to publish it, do so. Small changes, such as the settings in section 2, can be made on the GitHub website: open the file, press the pencil, and commit. Files cannot be edited on GoDaddy itself: every deploy builds the site again from the repository.

**Keep these as they are,** because GoDaddy depends on them: `main`, `scripts.build`, and `scripts.start` in the top `package.json`; `package-lock.json` and `.npmrc` beside it; and the build's packages (`vite`, `@vitejs/plugin-react`, `tailwindcss`, `@tailwindcss/vite`) in its `dependencies`, since GoDaddy does not install `devDependencies`. The full rules are in GoDaddy's [deploy contract](https://github.com/godaddy/nodejs-hosting-agent-skill/blob/main/skills/godaddy-nodejs-hosting/contract.md).

**If a deploy fails,** run what GoDaddy runs in a fresh copy of the repository, and read the first error:

```bash
npm ci --omit=dev && npm run build && npm start
```

### Any other host

A host that runs Node.js works the same way. For a host that only serves files, run `npm ci` and `npm run build`, then upload the **contents** of `frontend/dist/site/` to the web root. Set it to answer unknown addresses with `/404.html`, and to send `Cache-Control: no-cache` for `.html` files, `config.js`, `posts.js`, `app.js`, and `app.css`, whose names never change. If the host keeps `.js` and `.css` files longer than that, visitors still get the current ones: every page loads them at an address that changes when the file does. That address is made by the build, so on such a host a settings change needs a build and a deploy, not just a new `config.js`.

### What visitors' browsers load

The pages load three font families from Google Fonts, and nothing else from outside. There are no cookies and no analytics. The browser remembers a few things on the person's own device only: the chosen language, that the launch film has been seen, and (in the composer) the author name last used.

## 2. Settings: `assets/config.js`

All settings are in one plain file, `frontend/public/assets/config.js`. Change it, commit to `main`, and the change goes live with the next deploy (section 1). On launch day, make changes early enough for the deploy to finish.

| Setting                               | What it does                                                                                                                                                                                                                                                                                             |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `previewMode`                         | `true` is for review: it shows the Preview ribbon and the dotted "Sample" tags, **and lets anyone skip the launch countdown**. `false` is live: no ribbon, no tags, and the countdown cannot be skipped. Do the checklist in section 6, then set it to `false` **before the public can reach the site**. |
| `links.youtube`, `links.whatsapp`     | Every Subscribe and WhatsApp button on every page uses these. While empty, a button shows a short "link not added yet" notice.                                                                                                                                                                           |
| `contact.phone`, `.email`, `.address` | Shown in the footer. Empty values are left out.                                                                                                                                                                                                                                                          |
| `formEndpoint`                        | Where the event-interest form sends its data (section 5).                                                                                                                                                                                                                                                |
| `launch.at`                           | The launch moment, India time. **It is set to 1:00 pm on Sunday 27 December 2026.** The time runs from `00:00` to `23:59`, so 1:00 pm is `13:00`.                                                                                                                                                        |
| `launch.gate`                         | `true`: before `launch.at`, visitors see a countdown instead of the site. `false`: no countdown.                                                                                                                                                                                                         |
| `launch.style`                        | Opening of the launch film: `"lamp"`, `"bell"`, or `"sunrise"`.                                                                                                                                                                                                                                          |
| `launch.sound`                        | Soft chimes when a person taps to start the film.                                                                                                                                                                                                                                                        |
| `launch.showUntil`                    | First-time visitors see the film up to the end of this day, India time.                                                                                                                                                                                                                                  |
| `siteUrl`                             | The public address. The composer writes it into the sharing details of each essay page. If the address changes, also change `SITE_DOMAIN` in `frontend/src/constants/site.ts`, which the build uses.                                                                                                     |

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

1. Open `https://thewealthcreaters.org/#stage` and put the browser in full screen (F11).
2. The screen waits. Nothing starts by itself.
3. The chief guest taps the gold button, or presses **Enter** or **Space**. The film plays with sound and then the site appears.
4. Before starting, keys **1**, **2**, **3** switch between lamp, bell, and sunrise. **Esc** skips.

`/#stage` works at any time, including before the public countdown ends, so you can rehearse. Rehearsals do not use up a device's "first visit".

**Timing the tap.** If the guest taps before `launch.at`, the stage screen shows the home page, but a reload, the essays, and everyone else still get the countdown until `launch.at`. Set `launch.at` to the planned moment of the tap, or a minute earlier, so the public countdown and the stage finish together.

**The countdown depends on each visitor's own device clock.** It is a curtain, not a lock: the site is public as soon as it is deployed. If the site must not be reachable at all before the event, deploy it only at launch time.

## 4. Essays

Essays are written in Telugu. Each page also carries an English translation; the reader switches with the language buttons in the header. If no translation is supplied, the English view says it is on its way and shows the Telugu text.

**To publish an essay**

1. Open `/blog/compose.html` on the site.
2. Paste the Telugu title and essay, and the English title and translation, and choose the subject. Leave a blank line between paragraphs. Start a line with `##` for a sub-heading and with `>` for a pull-quote.
3. Press **Create the files** and download the essay page, for example `gold-and-chits.html`.
4. In a copy of this repository, add the essay, then commit and push to `main`:

   ```bash
   npm run essay:add -- ~/Downloads/gold-and-chits.html
   ```

The deploy writes the essay's page, adds it to the Essays page and to `sitemap.xml`, and shows the three newest essays on the home page. Adding an essay with the same page name replaces it, which is how a translation is added later.

The composer also makes an updated `posts.js` and says to upload both files into the `blog` folder. That is for hosts that only serve files; on GoDaddy, use step 4 instead.

**The subject filter.** The Essays page has a button for each subject that has at least one essay: stock markets, personal finance, real estate, careers. A button appears by itself with the first essay on that subject. Each choice has its own address, for example `/blog/?subject=real-estate`. To move an essay to another subject, change `"subject"` in its `.json` file; the names are in `frontend/src/constants/subjects.ts`.

**To remove an essay:** delete its `.json` file from `frontend/src/content/essays/`, commit, and push.

**The sample essay.** `why-we-give-no-tips` is a sample. Either approve it as TWC's own opening piece by deleting the line `"sample": true` from `frontend/src/content/essays/why-we-give-no-tips.json` (and the comma before it, if it is the last line), or remove it as described above.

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
  "source": "thewealthcreaters.org"
}
```

Any service that accepts a JSON POST from a browser on another domain (CORS) and answers with a 2xx status works: Formspree, Basin, a small serverless function, or your CRM's webhook. The form reports success only when the server answers OK. People are giving a phone number with consent for event messages only; store and use it accordingly.

## 6. Checklist before setting `previewMode: false`

Turning preview off hides every "Sample" tag, so whatever is still a sample will read as fact.

- [ ] `links.youtube` and `links.whatsapp` are filled in and open the right channels.
- [ ] `contact` details are filled in.
- [ ] `launch.at` is the real launch time; `launch.style` is chosen.
- [ ] Show titles and the weekly schedule (`frontend/src/content/shows/shows.ts`) are confirmed or edited. They are working titles. The example questions under each show, in the same file, fit the show.
- [ ] The city list (`frontend/src/content/events/events.ts`) is confirmed or edited.
- [ ] The eight promises in "Our word" (`frontend/src/content/pledge/pledge.ts`) are approved by the founders, including the line under each one on how a visitor can check it.
- [ ] The text written for the separate pages is approved: `frontend/src/content/start/`, `subjects/`, `shows/`, `pledge/`, `events/`, and `pageLinks.ts`. It explains the topics the site already named (RERA, insurance, loans and others); have someone who knows each subject read it.
- [ ] Promise 8 and the "How do you make money?" answer say TWC will publish its sources of income on the site before the first show. Either add that information, or edit both.
- [ ] Two claims are true: "every show is free on YouTube" and "no money taken for jobs".
- [ ] The sample essay is approved or removed.
- [ ] `formEndpoint` is set, or the team accepts that the form does not send yet.
- [ ] A Telugu editor has read the Telugu text once, including the new "page not found" and "page could not be shown" messages in `frontend/src/content/messagePages.ts`.
- [ ] The home page, an essay, and the launch film have been checked on a phone.

---

## 7. Work on the code

You need Node.js 22.22 or newer.

```bash
npm ci               # install
npm run dev          # development server at http://localhost:5173
npm run build        # build into frontend/dist/site
npm start            # serve the built site as GoDaddy does, at http://localhost:3000
npm run check        # formatting, lint, types, unit tests, build
```

| Folder                                                                                          | What is in it                                                                                                                                          |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `frontend/public/`                                                                              | Files copied as they are: `assets/config.js`, pictures, `robots.txt`                                                                                   |
| `frontend/src/pages/`, `frontend/src/layouts/`, `frontend/src/routes/`                          | One component per page, the shared frame around them, and addresses with their titles and descriptions                                                 |
| `frontend/src/components/`                                                                      | `common`, `layout`, `icons`, and one folder per page or area: `home`, `start`, `subjects`, `shows`, `essays`, `pledge`, `events`, `composer`, `launch` |
| `frontend/src/content/`                                                                         | **All the words**, apart from the code. Each text is a pair: `{ te: "…", en: "…" }`                                                                    |
| `frontend/src/hooks/`                                                                           | State and browser behavior used by components                                                                                                          |
| `frontend/src/services/`                                                                        | Logic without React: launch film, essays, composer output, form, language, storage                                                                     |
| `frontend/src/utils/`, `frontend/src/constants/`, `frontend/src/types/`, `frontend/src/config/` | Small pure functions, fixed values, types, and the reading of `config.js`                                                                              |
| `frontend/src/boot/startup.ts`                                                                  | A short script placed in the page head. It sets the language and the countdown before anything is painted                                              |
| `frontend/src/styles/index.css`                                                                 | Tailwind theme (colors, fonts, breakpoints), base styles, and film animations                                                                          |
| `frontend/server.js`, `frontend/server/`                                                        | The Node.js server used on GoDaddy                                                                                                                     |
| `frontend/scripts/`                                                                             | Prerendering and `essay:add`                                                                                                                           |
| `frontend/tests/`                                                                               | Unit tests                                                                                                                                             |

**Changing the words.** Edit the files in `frontend/src/content/`, always both languages. There is a folder for each page, with one file per section. The menu's labels are in `site.ts`; the links from page to page are in `pageLinks.ts`.

**Things to know before changing the code**

- **Every page is written as HTML at build time**, then React takes over in the browser. The first render must match that HTML, so read anything only the browser knows (settings, date, storage) through `useClientValue`.
- **Both languages are in the page**, and CSS shows one of them. Use `<Bilingual>` for text, and `useLanguage()` only where a single string is needed, such as a label.
- **The app's script and style are named after their content,** for example `app-DuXHs4c2.js`, so that a returning visitor never runs an old one. `app.js` and `app.css` are also written, with names that never change: essay pages made by the composer point to them and must survive a rebuild.
- **To add a page:** add its address to `ROUTES` in `frontend/src/constants/routes.ts` (and to `SECTION_PAGES` there, if the countdown and launch film should cover it as they cover the home page), its component in `frontend/src/routes/AppRoutes.tsx`, and its title and description to `PUBLIC_PAGES` in `frontend/src/routes/pageMeta.ts`, which also puts it in the sitemap. For the menu, add it to `NAVIGATION` in `frontend/src/content/site.ts`.
- **Old links keep working.** The start, subjects, shows, promises, scam check, calculator, and events sections used to be on the home page. `MOVED_SECTIONS` in `frontend/src/constants/routes.ts` sends their old addresses, such as `/#scam-check`, to the right page.

## 8. Differences from the original site

This site replaced a hand-written HTML, CSS, and JavaScript site. It keeps the same design, words, addresses, and behavior, except:

- Each option in the menu has a page of its own, with more on it. The original showed them all as sections of the home page. On phones and tablets a Menu button in the bottom bar opens the same menu.
- On the countdown and the film, the language switch marks the language in use. The original always marked Telugu.
- There is a "page not found" page and a message if a page fails to load.
- Essay pages name their own address as the canonical one for search engines.

## 9. Known limits

- **One address for both languages.** The switch happens in the browser. Search engines will mainly index the Telugu text. Separate English addresses are a later improvement.
- **Hero picture.** `frontend/public/assets/hero-elephant.jpg` was enlarged from a 1600-pixel banner and is slightly soft on large screens. Replace it with a crop of the original artwork (same shape, about 1456 × 530 or larger) under the same name.
- **Sharing picture.** `frontend/public/assets/og-image.jpg` is what WhatsApp and social apps show when a link is shared. Replace it under the same name if a better one exists.
- **The composer makes files; it does not upload them.** Someone who works with this repository must add the essay (section 4).
